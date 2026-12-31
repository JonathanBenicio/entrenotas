"""Local capabilities and bounded, in-memory music analysis jobs."""
import asyncio
import os
from uuid import uuid4
from typing import Literal
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from urllib.request import urlopen
import json

app = FastAPI(docs_url=None, redoc_url=None)
from identify import router as identification
app.include_router(identification)
engine = os.getenv("ENGINE")
from engines import router as engines, installed
app.include_router(engines)
from tutor import router as teacher
if not engine:
    app.include_router(teacher)

@app.get("/api/health")
async def health():
    return {"ok": True, "role": engine or "api", "ready": not engine or installed()}

def ready(name):
    address = "llm:11434/api/tags" if name == "llm" else f"{name}:8000/api/health"
    try:
        with urlopen("http://" + address, timeout=1) as response:
            data = json.load(response)
        if name == "llm":
            return bool(data.get("models"))
        return data.get("role") == name and data.get("ready") is True
    except (OSError, ValueError):
        return False

@app.get("/api/capabilities")
async def capabilities():
    names = ["audio", "omr", "llm"]
    results = await asyncio.gather(*(asyncio.to_thread(ready, n) for n in names))
    return {"features": dict(zip(names, results)), "jobs": ["note-histogram"]}

class Histogram(BaseModel):
    kind: Literal["note-histogram"]
    notes: list[int] = Field(min_length=1, max_length=100000)

jobs = {}
tasks = {}
slots = asyncio.Semaphore(2)

async def process(key, notes):
    job = jobs[key]
    async with slots:
        job["status"] = "running"
        bins = [0]*12
        for i in range(0, len(notes), 1000):
            await asyncio.sleep(0)
            for note in notes[i:i+1000]:
                bins[note % 12] += 1
            job["progress"] = min(100, (i+1000)*100//len(notes))
        job.update(status="done", result=bins)

@app.post("/api/jobs", status_code=202)
async def submit(payload: Histogram):
    if any(n < 0 or n > 127 for n in payload.notes):
        raise HTTPException(422, "Altura MIDI inválida")
    if len(tasks) >= 8:
        raise HTTPException(429, "Fila cheia")
    while len(jobs) >= 64:
        del jobs[next(k for k in jobs if k not in tasks)]
    key = uuid4().hex
    jobs[key] = {"id":key, "status":"queued","progress":0}
    task = tasks[key] = asyncio.create_task(process(key, payload.notes))
    def finish(done):
        tasks.pop(key, None)
        if not done.cancelled() and done.exception():
            jobs[key]["status"] = "failed"
    task.add_done_callback(finish)
    return jobs[key]

@app.get("/api/jobs/{key}")
async def lookup(key: str):
    if key not in jobs:
        raise HTTPException(404, "Tarefa desconhecida")
    return jobs[key]

@app.delete("/api/jobs/{key}")
async def cancel(key: str):
    job = await lookup(key)
    if job["status"] in ("queued","running"):
        tasks[key].cancel()
        job["status"] = "cancelled"
    return job
