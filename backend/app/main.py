import time
from collections import defaultdict, deque
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .analyzers.website import analyze_website
from .security import UnsafeTarget

app = FastAPI(title="Sentrix")
STATIC_DIR = Path(__file__).resolve().parent.parent / "static"

# Tiny in-memory rate limiter: 10 checks per minute per visitor.
RATE_LIMIT, WINDOW_SECONDS = 10, 60
_hits: dict[str, deque] = defaultdict(deque)


def check_rate_limit(request: Request) -> None:
    forwarded = request.headers.get("x-forwarded-for", "")
    who = forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")
    now = time.monotonic()
    q = _hits[who]
    while q and now - q[0] > WINDOW_SECONDS:
        q.popleft()
    if len(q) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Too many checks. Wait a minute and try again.")
    q.append(now)


class UrlRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2048)


@app.post("/api/analyze/website")
async def website_endpoint(body: UrlRequest, request: Request):
    check_rate_limit(request)
    try:
        return await analyze_website(body.url)
    except UnsafeTarget as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/")
def index():
    return FileResponse(STATIC_DIR / "index.html")


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
