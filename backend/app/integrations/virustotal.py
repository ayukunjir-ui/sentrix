
"""VirusTotal integration with persistent SENTRIX caching."""

import base64

import httpx

from ..config import VIRUSTOTAL_API_KEY, virustotal_configured
from ..engine.cache import get_cached_result, store_cached_result

API_BASE = "https://www.virustotal.com/api/v3"
TIMEOUT_SECONDS = 10.0


def _result(status: str, **extra) -> dict:
    return {"source": "virustotal", "status": status, **extra}


def _url_id(url: str) -> str:
    """VirusTotal URL identifier: URL-safe base64 without padding."""
    return base64.urlsafe_b64encode(url.encode()).decode().strip("=")


async def check_url(url: str) -> dict:
    if not virustotal_configured():
        return _result(
            "unavailable",
            reason="No VirusTotal API key is configured.",
        )

    # 1. Check shared persistent cache first.
    cached = await get_cached_result("virustotal", url)

    if cached is not None:
        return cached

    # 2. Cache miss: request a fresh VirusTotal report.
    headers = {
        "x-apikey": VIRUSTOTAL_API_KEY,
        "accept": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
            response = await client.get(
                f"{API_BASE}/urls/{_url_id(url)}",
                headers=headers,
            )

    except httpx.TimeoutException:
        return _result(
            "unavailable",
            reason="VirusTotal did not respond in time.",
        )

    except httpx.RequestError:
        return _result(
            "unavailable",
            reason="Could not connect to VirusTotal.",
        )

    if response.status_code == 404:
        result = _result(
            "not_found",
            reason="VirusTotal has no record of this URL yet.",
        )

    elif response.status_code == 429:
        return _result(
            "rate_limited",
            reason="VirusTotal request limit reached. Try again later.",
        )

    elif response.status_code in (401, 403):
        return _result(
            "unavailable",
            reason="VirusTotal rejected the API key.",
        )

    elif response.status_code != 200:
        return _result(
            "unavailable",
            reason=f"VirusTotal returned an error (HTTP {response.status_code}).",
        )

    else:
        try:
            attributes = response.json().get("data", {}).get("attributes", {})
        except ValueError:
            return _result(
                "unavailable",
                reason="VirusTotal sent an unreadable response.",
            )

        stats = attributes.get("last_analysis_stats") or {}

        malicious = int(stats.get("malicious", 0))
        suspicious = int(stats.get("suspicious", 0))
        harmless = int(stats.get("harmless", 0))
        undetected = int(stats.get("undetected", 0))

        result = _result(
            "ok",
            malicious=malicious,
            suspicious=suspicious,
            undetected=undetected,
            engines_total=malicious + suspicious + harmless + undetected,
            last_analysis_date=attributes.get("last_analysis_date"),
        )

    # 3. Save valid results for future users.
    await store_cached_result("virustotal", url, result)

    return result
