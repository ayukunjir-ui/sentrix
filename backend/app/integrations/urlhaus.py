"""URLhaus (abuse.ch) integration: a database of known malware-distribution URLs.

Returns a STANDARDISED result so the rest of Sentrix never needs to
understand URLhaus's raw response format.

status values:
  "listed"        URLhaus lists this URL as a malware URL
  "not_listed"    URLhaus has no entry for this URL (this does NOT prove it is safe)
  "rate_limited"  too many requests (inconclusive)
  "unavailable"   no key, timeout or server problem (inconclusive)
"""
import time

import httpx

from ..config import URLHAUS_AUTH_KEY, urlhaus_configured

API_URL = "https://urlhaus-api.abuse.ch/v1/url/"
TIMEOUT_SECONDS = 10.0
CACHE_SECONDS = 3600  # remember answers for 1 hour

# url -> (time saved, result). Lives in memory and resets when the server restarts.
_cache: dict[str, tuple[float, dict]] = {}


def _result(status: str, **extra) -> dict:
    return {"source": "urlhaus", "status": status, **extra}


async def check_url(url: str) -> dict:
    if not urlhaus_configured():
        return _result("unavailable", reason="No URLhaus Auth-Key is configured.")

    now = time.monotonic()
    cached = _cache.get(url)
    if cached and now - cached[0] < CACHE_SECONDS:
        return cached[1]

    headers = {"Auth-Key": URLHAUS_AUTH_KEY}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
            response = await client.post(API_URL, data={"url": url}, headers=headers)
    except httpx.TimeoutException:
        return _result("unavailable", reason="URLhaus did not respond in time.")
    except httpx.RequestError:
        return _result("unavailable", reason="Could not connect to URLhaus.")

    if response.status_code == 429:
        return _result("rate_limited", reason="URLhaus request limit reached. Try again in a minute.")
    if response.status_code in (401, 403):
        return _result("unavailable", reason="URLhaus rejected the Auth-Key.")
    if response.status_code != 200:
        return _result("unavailable", reason=f"URLhaus returned an error (HTTP {response.status_code}).")

    try:
        data = response.json()
    except ValueError:
        return _result("unavailable", reason="URLhaus sent an unreadable response.")

    query_status = data.get("query_status")

    if query_status == "no_results":
        result = _result("not_listed", reason="URLhaus has no entry for this URL.")
        _cache[url] = (now, result)
        return result

    if query_status == "ok":
        result = _result(
            "listed",
            url_status=data.get("url_status") or "unknown",  # "online", "offline" or "unknown"
            threat=data.get("threat"),
            tags=data.get("tags") or [],
            date_added=data.get("date_added"),
            reference=data.get("urlhaus_reference"),
            blacklists=data.get("blacklists") or {},
        )
        _cache[url] = (now, result)
        return result

    if query_status in ("unknown_auth_key", "auth_required"):
        return _result("unavailable", reason="URLhaus rejected the Auth-Key.")
    return _result("unavailable", reason=f"URLhaus could not process this URL ({query_status}).")