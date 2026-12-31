"""Optional lookups. Only the fingerprint and duration leave the local server."""
import asyncio
import json
import os
import subprocess
import time
from urllib.parse import urlencode
from urllib.request import Request as HttpRequest, urlopen

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

router = APIRouter()
lock = asyncio.Lock()
last = 0


class Search(BaseModel):
    query: str = Field(min_length=2, max_length=128)


def lookup(url, fields, post=False):
    body = urlencode(fields)
    request = HttpRequest(url if post else url + "?" + body,
                          data=body.encode() if post else None,
                          headers={"User-Agent": "EntreNotas/3.2 (https://github.com/JonathanBenicio/entrenotas)"})
    try:
        with urlopen(request, timeout=10) as response:
            return json.load(response)
    except (ValueError, OSError):
        raise HTTPException(502, "Consulta indisponível")


def item(record):
    artists = record.get("artists") or record.get("artist-credit") or []
    return {"title": record.get("title", ""), "artist": ", ".join(a.get("name", "") for a in artists)}


@router.post("/api/search")
async def search(payload: Search):
    global last
    async with lock:
        if time.monotonic() - last < 1:
            raise HTTPException(429, "Aguarde um segundo")
        last = time.monotonic()
    data = await asyncio.to_thread(lookup, "https://musicbrainz.org/ws/2/recording/",
                                    {"query": payload.query, "limit": 8, "fmt": "json"})
    return [item(r) for r in data.get("recordings", [])]


def fingerprint(data):
    try:
        return subprocess.run(["ffmpeg", "-v", "error", "-protocol_whitelist", "pipe",
                               "-i", "pipe:0", "-t", "120", "-vn", "-f", "chromaprint",
                               "-fp_format", "base64", "pipe:1"],
                              input=data, capture_output=True, check=True, timeout=35).stdout.decode().strip()
    except (OSError, subprocess.SubprocessError):
        raise HTTPException(422, "Falha ao calcular a impressão digital")


@router.post("/api/identify")
async def identify(request: Request, duration: int):
    token = os.getenv("ACOUSTID_KEY")
    if not token:
        raise HTTPException(503, "Configure ACOUSTID_KEY no servidor")
    data = bytearray()
    async for chunk in request.stream():
        if len(data)+len(chunk) > 32*1024*1024:
            raise HTTPException(413, "Arquivo maior que 32 MB")
        data.extend(chunk)
    code = await asyncio.to_thread(fingerprint, bytes(data))
    result = await asyncio.to_thread(lookup, "https://api.acoustid.org/v2/lookup",
                                     {"client": token, "meta":"recordings", "duration":duration,
                                      "fingerprint":code}, True)
    if result.get("status") != "ok":
        raise HTTPException(502, "AcoustID indisponível")
    return [item(r) for hit in result["results"] for r in hit.get("recordings",[]) if r.get("title")][:8]
