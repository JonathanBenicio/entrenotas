"""Optional tutoring. Credentials never enter the response or request logs."""
import asyncio
from urllib.error import HTTPError
import json
import os
import time
from typing import Literal
from urllib.request import Request, build_opener, HTTPRedirectHandler, ProxyHandler
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter()
last = 0.0

def secret():
    return os.getenv("OPENROUTER_API_KEY", "").strip() or os.getenv("openrouterkey", "").strip()


class Lesson(BaseModel):
    model: Literal["openrouter/free", "google/gemma-4-26b-a4b-it:free", "nvidia/nemotron-3.5-super-vl:free"] = "openrouter/free"
    provider: Literal["ollama", "openrouter"]
    context: str = Field(min_length=1, max_length=1600)

class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def configured():
    provider = os.getenv("AI_PROVIDER", "rules")
    if provider == "openrouter" and secret():
        return provider
    return "ollama" if provider == "ollama" else "rules"

def generate(payload):
    remote = payload.provider == "openrouter"
    headers = {"Content-Type": "application/json"}
    if remote:
        headers["Authorization"] = "Bearer " + secret()
        url = "https://openrouter.ai/api/v1/chat/completions"
        options = {"model": payload.model, "max_tokens": 1536, "reasoning": {"enabled": False}}
    else:
        url = "http://llm:11434/api/chat"
        options = {"model": os.getenv("OLLAMA_MODEL", "qwen2.5:0.5b"), "options": {"num_predict": 300}}
    options.update(stream=False, messages=[{"role":"user","content":payload.context}])
    request = Request(url, data=json.dumps(options).encode(), headers=headers)
    opener = build_opener(Direct()) if remote else build_opener(ProxyHandler({}), Direct())
    with opener.open(request, timeout=45) as response:
        result = json.loads(response.read(65536))
    choices = result.get("choices") if remote else [result]
    if not choices:
        raise HTTPException(502, "incomplete")
    choice = choices[0]
    answer = (choice.get("message") or {}).get("content")
    if remote and choice.get("finish_reason") in ("content_filter", "error"):
        raise ValueError()
    if not isinstance(answer, str) or not answer.strip() or choice.get("finish_reason") == "length":
        raise HTTPException(502, "incomplete")
    model = result.get("model") or options["model"]
    if not isinstance(model, str) or (remote and (secret() in answer or secret() in model)):
        raise ValueError()
    return {"answer": answer, "model": model[:128]}

@router.get("/api/tutor")
async def provider():
    return {"provider": configured()}

@router.post("/api/tutor")
async def tutor(payload: Lesson):
    global last
    if configured() != payload.provider:
        raise HTTPException(503, "Professor por regras ativo")
    if time.monotonic() - last < 2:
        raise HTTPException(429, "Aguarde antes de tentar novamente")
    last = time.monotonic()
    try:
        return await asyncio.to_thread(generate, payload)
    except HTTPError as error:
        status = error.code if error.code in (401, 402, 403, 404, 429) else 502
        raise HTTPException(status, "Provedor indisponível") from None
    except TimeoutError:
        raise HTTPException(504, "Tempo esgotado") from None
    except (OSError, ValueError, LookupError, TypeError, AttributeError):
        raise HTTPException(502, "Provedor indisponível") from None
