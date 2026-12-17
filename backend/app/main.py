
import re
import time
from collections import defaultdict, deque
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .engine.assessment import assess_website
from .integrations import hibp, safe_browsing
from .security import UnsafeTarget


app = FastAPI(title="Sentrix")

# CORS configuration: allow the deployed frontend and local development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://sentrix-frontend-k8pv.onrender.com",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"

RATE_LIMIT, WINDOW_SECONDS = 10, 60
_hits: dict[str, deque] = defaultdict(deque)

EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def check_rate_limit(request: Request) -> None:
    forwarded = request.headers.get("x-forwarded-for", "")
    who = forwarded.split(",")[0].strip() or (
        request.client.host if request.client else "unknown"
    )

    now = time.monotonic()
    q = _hits[who]

    while q and now - q[0] > WINDOW_SECONDS:
        q.popleft()

    if len(q) >= RATE_LIMIT:
        raise HTTPException(
            status_code=429,
            detail="Too many checks. Wait a minute and try again."
        )

    q.append(now)


class UrlRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2048)


class EmailRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)


@app.post("/api/analyze/website")
async def website_endpoint(body: UrlRequest, request: Request):
    check_rate_limit(request)

    try:
        return await assess_website(body.url)
    except UnsafeTarget as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/analyze/phishing")
async def phishing_endpoint(body: UrlRequest, request: Request):
    check_rate_limit(request)

    try:
        return await safe_browsing.check_url(body.url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except safe_browsing.SafeBrowsingError as e:
        raise HTTPException(status_code=503, detail=str(e))


@app.post("/api/analyze/email-breach")
async def email_breach_endpoint(body: EmailRequest, request: Request):
    check_rate_limit(request)

    email = body.email.strip()

    if not EMAIL_PATTERN.match(email):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address."
        )

    result = await hibp.check_email(email)
    status = result["status"]

    if status == "demo_blocked":
        raise HTTPException(status_code=400, detail=result["reason"])

    if status == "rate_limited":
        raise HTTPException(status_code=429, detail=result["reason"])

    if status == "unavailable":
        raise HTTPException(status_code=503, detail=result["reason"])

    return {
        "found": status == "found",
        "breaches": result.get("breaches", []),
        "source": "Have I Been Pwned",
        "source_url": "https://haveibeenpwned.com/",
        "demo_mode": hibp.is_demo_mode(),
    }


@app.get("/")
def index():
    return FileResponse(STATIC_DIR / "index.html")


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
