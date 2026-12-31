"""Optional tutoring. Credentials never enter the response or request logs."""
import asyncio
import json
import os
import time
from typing import Literal
from urllib.request import Request, build_opener, HTTPRedirectHandler, ProxyHandler
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter()
last = 0.0

class Lesson(BaseModel):
    provider: Literal["ollama", "openrouter"]
    context: str = Field(min_length=1, max_length=1600)

class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def configured():
    provider = os.getenv("AI_PROVIDER", "rules")
    if provider == "openrouter" and os.getenv("OPENROUTER_API_KEY"):
        return provider
    return "ollama" if provider == "ollama" else "rules"

def generate(payload):
    remote = payload.provider == "openrouter"
    headers = {"Content-Type": "application/json"}
    if remote:
        headers["Authorization"] = "Bearer " + os.environ["OPENROUTER_API_KEY"]
        url = "https://openrouter.ai/api/v1/chat/completions"
        options = {"model": "openrouter/free", "max_tokens": 300}
    else:
        url = "http://llm:11434/api/chat"
        options = {"model": os.getenv("OLLAMA_MODEL", "qwen2.5:0.5b"), "options": {"num_predict": 300}}
    options.update(stream=False, messages=[{"role":"user","content":payload.context}])
    request = Request(url, data=json.dumps(options).encode(), headers=headers)
    opener = build_opener(Direct()) if remote else build_opener(ProxyHandler({}), Direct())
    with opener.open(request, timeout=45) as response:
        result = json.loads(response.read(65536))
    answer = (result["choices"][0] if remote else result)["message"]["content"]
    if not isinstance(answer, str) or not answer.strip():
        raise ValueError()
    return answer[:4000]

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
        answer = await asyncio.to_thread(generate, payload)
        secret = os.getenv("OPENROUTER_API_KEY")
        if secret and secret in answer:
            raise ValueError()
        return {"answer": answer}
    except (OSError, ValueError, LookupError, TypeError):
        raise HTTPException(502, "Provedor indisponível") from None
