
"""URLhaus integration with persistent SENTRIX caching."""

import httpx

from ..config import URLHAUS_AUTH_KEY, urlhaus_configured
from ..engine.cache import get_cached_result, store_cached_result

API_URL = "https://urlhaus-api.abuse.ch/v1/url/"
TIMEOUT_SECONDS = 10.0


def _result(status: str, **extra) -> dict:
    return {"source": "urlhaus", "status": status, **extra}


async def check_url(url: str) -> dict:
    if not urlhaus_configured():
        return _result(
            "unavailable",
            reason="No URLhaus Auth-Key is configured.",
        )

    # 1. Check the shared persistent cache.
    cached = await get_cached_result("urlhaus", url)

    if cached is not None:
        return cached

    # 2. Request a fresh URLhaus result.
    headers = {"Auth-Key": URLHAUS_AUTH_KEY}

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
            response = await client.post(
                API_URL,
                data={"url": url},
                headers=headers,
            )

    except httpx.TimeoutException:
        return _result(
            "unavailable",
            reason="URLhaus did not respond in time.",
        )

    except httpx.RequestError:
        return _result(
            "unavailable",
            reason="Could not connect to URLhaus.",
        )

    if response.status_code == 429:
        return _result(
            "rate_limited",
            reason="URLhaus request limit reached. Try again later.",
        )

    if response.status_code in (401, 403):
        return _result(
            "unavailable",
            reason="URLhaus rejected the Auth-Key.",
        )

    if response.status_code != 200:
        return _result(
            "unavailable",
            reason=f"URLhaus returned an error (HTTP {response.status_code}).",
        )

    try:
        data = response.json()
    except ValueError:
        return _result(
            "unavailable",
            reason="URLhaus sent an unreadable response.",
        )

    query_status = data.get("query_status")

    if query_status == "no_results":
        result = _result(
            "not_listed",
            reason="URLhaus has no entry for this URL.",
        )

    elif query_status == "ok":
        result = _result(
            "listed",
            url_status=data.get("url_status") or "unknown",
            threat=data.get("threat"),
            tags=data.get("tags") or [],
            date_added=data.get("date_added"),
            reference=data.get("urlhaus_reference"),
            blacklists=data.get("blacklists") or {},
        )

    elif query_status in ("unknown_auth_key", "auth_required"):
        return _result(
            "unavailable",
            reason="URLhaus rejected the Auth-Key.",
        )

    else:
        return _result(
            "unavailable",
            reason=f"URLhaus could not process this URL ({query_status}).",
        )

    # 3. Store valid results for future scans.
    await store_cached_result("urlhaus", url, result)

    return result
