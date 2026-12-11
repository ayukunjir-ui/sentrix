"""VirusTotal integration (URL threat intelligence).

Returns a STANDARDISED result so the rest of Sentrix never needs to
understand VirusTotal's raw response format.

status values:
  "ok"            VirusTotal has a report for this URL
  "not_found"     VirusTotal has never seen this URL (inconclusive)
  "rate_limited"  free-plan limit reached (inconclusive)
  "unavailable"   no key, timeout or server problem (inconclusive)
"""
import base64
import time

import httpx

from ..config import VIRUSTOTAL_API_KEY, virustotal_configured

API_BASE = "https://www.virustotal.com/api/v3"
TIMEOUT_SECONDS = 10.0
CACHE_SECONDS = 3600  # remember answers for 1 hour (saves free-plan requests)

# url -> (time saved, result). Lives in memory and resets when the server restarts.
_cache: dict[str, tuple[float, dict]] = {}


def _result(status: str, **extra) -> dict:
    return {"source": "virustotal", "status": status, **extra}


def _url_id(url: str) -> str:
    """VirusTotal identifies a URL by its base64 text without '=' padding."""
    return base64.urlsafe_b64encode(url.encode()).decode().strip("=")


async def check_url(url: str) -> dict:
    if not virustotal_configured():
        return _result("unavailable", reason="No VirusTotal API key is configured.")

    now = time.monotonic()
    cached = _cache.get(url)
    if cached and now - cached[0] < CACHE_SECONDS:
        return cached[1]

    headers = {"x-apikey": VIRUSTOTAL_API_KEY, "accept": "application/json"}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
            response = await client.get(f"{API_BASE}/urls/{_url_id(url)}", headers=headers)
    except httpx.TimeoutException:
        return _result("unavailable", reason="VirusTotal did not respond in time.")
    except httpx.RequestError:
        return _result("unavailable", reason="Could not connect to VirusTotal.")

    if response.status_code == 404:
        result = _result("not_found", reason="VirusTotal has no record of this URL yet.")
        _cache[url] = (now, result)
        return result
    if response.status_code == 429:
        return _result("rate_limited", reason="VirusTotal request limit reached. Try again in a minute.")
    if response.status_code in (401, 403):
        return _result("unavailable", reason="VirusTotal rejected the API key.")
    if response.status_code != 200:
        return _result("unavailable", reason=f"VirusTotal returned an error (HTTP {response.status_code}).")

    try:
        attributes = response.json().get("data", {}).get("attributes", {})
    except ValueError:
        return _result("unavailable", reason="VirusTotal sent an unreadable response.")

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
        last_analysis_date=attributes.get("last_analysis_date"),  # Unix time, used later for recency
    )
    _cache[url] = (now, result)
    return result