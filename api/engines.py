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
limit = asyncio.Semaphore(1)

def installed():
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

def process_file(data):
    with tempfile.TemporaryDirectory() as directory:
        return separate(Path(directory), data)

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
