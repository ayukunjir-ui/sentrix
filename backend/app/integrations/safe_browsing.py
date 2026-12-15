
"""Google Safe Browsing API v5 integration."""

from urllib.parse import urlsplit, urlunsplit

import httpx

from .. import config


API_URL = "https://safebrowsing.googleapis.com/v5/urls:search"
TIMEOUT = 15.0

THREAT_LABELS = {
    "SOCIAL_ENGINEERING": "Phishing / Social Engineering",
    "MALWARE": "Malware",
    "UNWANTED_SOFTWARE": "Unwanted Software",
    "POTENTIALLY_HARMFUL_APPLICATION": "Potentially Harmful Application",
}


class SafeBrowsingError(Exception):
    """Google Safe Browsing integration error."""


def normalize_url(raw_url: str) -> str:
    """Validate and normalize a URL without visiting it."""

    value = raw_url.strip()

    if not value:
        raise ValueError("Please enter a URL.")

    if "://" not in value:
        value = "https://" + value

    try:
        parsed = urlsplit(value)
        hostname = parsed.hostname
    except ValueError:
        raise ValueError("Invalid URL format.")

    if parsed.scheme.lower() not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS URLs are supported.")

    if not hostname or "." not in hostname:
        raise ValueError("Please enter a valid public website URL.")

    if parsed.username or parsed.password:
        raise ValueError("URLs containing embedded credentials are not accepted.")

    if len(value) > 2048:
        raise ValueError("URL is too long.")

    return urlunsplit((
        parsed.scheme.lower(),
        parsed.netloc,
        parsed.path or "/",
        parsed.query,
        "",
    ))


async def check_url(raw_url: str) -> dict:
    """Check a URL against Google's known threat lists."""

    api_key = config.GOOGLE_SAFE_BROWSING_API_KEY

    if not api_key or api_key.startswith("your-"):
        raise SafeBrowsingError(
            "Google Safe Browsing API key is not configured."
        )

    url = normalize_url(raw_url)

    params = [
        ("key", api_key),
        ("urls", url),
        ("alt", "json"),
    ]

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            response = await client.get(API_URL, params=params)

        if response.status_code == 400:
            raise SafeBrowsingError(
                f"Google rejected the request: {response.text[:500]}"
            )

        if response.status_code in (401, 403):
            raise SafeBrowsingError(
                "Google rejected the API key. Check API enablement and key restrictions."
            )

        if response.status_code == 429:
            raise SafeBrowsingError(
                "Google Safe Browsing quota or rate limit reached."
            )

        if response.status_code >= 500:
            raise SafeBrowsingError(
                "Google Safe Browsing is temporarily unavailable."
            )

        response.raise_for_status()

        try:
            data = response.json()
        except ValueError:
            raise SafeBrowsingError(
                "Google returned a non-JSON response. Check the API version and alt=json."
            )

    except SafeBrowsingError:
        raise

    except httpx.TimeoutException:
        raise SafeBrowsingError(
            "Google Safe Browsing request timed out."
        )

    except httpx.RequestError:
        raise SafeBrowsingError(
            "Could not connect to Google Safe Browsing."
        )

    except httpx.HTTPStatusError as exc:
        raise SafeBrowsingError(
            f"Google API HTTP error: {exc.response.status_code}"
        )

    threats = data.get("threats", []) or []

    threat_types = sorted({
        threat_type
        for threat in threats
        for threat_type in threat.get("threatTypes", [])
    })

    findings = [
        THREAT_LABELS.get(
            threat_type,
            threat_type.replace("_", " ").title()
        )
        for threat_type in threat_types
    ]

    unsafe = bool(threats)

    return {
        "checked_url": url,
        "is_unsafe": unsafe,
        "status": "known_threat" if unsafe else "no_known_threats",
        "verdict": (
            "Known threat detected"
            if unsafe
            else "No known threats found"
        ),
        "threat_types": threat_types,
        "findings": findings,
        "matches": threats,
        "source": "Google Safe Browsing",
        "source_url": (
            "https://transparencyreport.google.com/safe-browsing/search"
        ),
        "disclaimer": (
            "No known threats found does not guarantee that a website is safe."
        ),
    }
