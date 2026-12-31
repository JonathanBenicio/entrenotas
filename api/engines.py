"""Process a bounded input in a private working directory on a local profile."""
import asyncio
import importlib.util
import io
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

from fastapi import APIRouter, HTTPException, Request, Response

router = APIRouter()
role = os.getenv("ENGINE")
audiveris = os.getenv("AUDIVERIS", "/opt/audiveris/bin/Audiveris")
limit = asyncio.Semaphore(1)

def installed():
    if role == "omr":
        return os.access(audiveris, os.X_OK)
    return role == "audio" and importlib.util.find_spec("demucs") is not None

def separate(folder, data):
    wav = folder / "input.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-protocol_whitelist", "pipe",
                    "-i", "pipe:0", "-t", "601", "-vn", "-ar", "44100", "-ac", "2", str(wav)],
                    input=data, check=True, timeout=60)
    if wav.stat().st_size > 600 * 44100 * 4 + 1024:
        raise ValueError("duration")
    subprocess.run([sys.executable, "-m", "demucs.separate", "-n", "htdemucs",
                    "--device", "cpu", "--shifts", "0", str(wav)],
                   cwd=folder, check=True, timeout=1800)
    tracks = folder / "separated" / "htdemucs" / "input"
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        for name in ("vocals", "bass", "drums", "other"):
            source = tracks / (name + ".wav")
            if source.exists():
                compressed = subprocess.run(["ffmpeg","-v","error","-i",str(source),
                    "-b:a","128k","-f","mp3","pipe:1"], check=True, capture_output=True, timeout=90)
                archive.writestr(name + ".mp3", compressed.stdout)
        if not archive.namelist():
            raise ValueError("tracks")
    return output.getvalue()

def recognize(folder, data):
    signatures = {b"%PDF-": "pdf", b"\x89PNG\r\n\x1a\n": "png", b"\xff\xd8\xff": "jpg"}
    kind = next((ext for magic, ext in signatures.items() if data.startswith(magic)), None)
    if not kind:
        raise ValueError("format")
    source = folder / ("scan." + kind)
    source.write_bytes(data)
    target = folder / "result"
    subprocess.run([audiveris, "-batch", "-export", "-output", str(target), "--", str(source)],
                   cwd=folder, check=True, timeout=600, stdout=subprocess.DEVNULL,
                   env={**os.environ, "HOME": str(folder), "JAVA_TOOL_OPTIONS":
                       os.environ.get("JAVA_TOOL_OPTIONS", "") + " -Duser.home=" + str(folder)})
    files = list(target.rglob("*.mxl"))
    if len(files) != 1 or files[0].stat().st_size > 8 * 1024**2:
        raise ValueError("result")
    return files[0].read_bytes()

def process_file(data):
    with tempfile.TemporaryDirectory() as directory:
        fn = recognize if role == "omr" else separate
        return fn(Path(directory), data)

@router.post("/api/omr/process")
@router.post("/api/audio/process")
async def convert(request: Request):
    if not installed() or request.url.path != f"/api/{role}/process":
        raise HTTPException(503, "Perfil indisponível")
    if limit.locked():
        raise HTTPException(429, "Processador ocupado")
    async with limit:
        data = bytearray()
        async for chunk in request.stream():
            if len(data) + len(chunk) > 32 * 1024**2:
                raise HTTPException(413, "Arquivo acima de 32 MB")
            data.extend(chunk)
        try:
            output = await asyncio.to_thread(process_file, bytes(data))
        except (OSError, ValueError, subprocess.SubprocessError):
            raise HTTPException(422, "Conversão indisponível")
        return Response(output, media_type="application/zip",headers={"Cache-Control":"no-store"})
