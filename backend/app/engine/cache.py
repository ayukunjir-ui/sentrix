
"""Persistent shared cache for SENTRIX threat-intelligence results."""

import hashlib
import hmac
from datetime import datetime, timedelta, timezone

import httpx

from ..config import SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, supabase_configured


# Starting cache durations. These are SENTRIX design choices,
# not provider-mandated expiry periods.
CACHE_TTL = {
    "virustotal": timedelta(hours=6),
    "urlhaus": timedelta(minutes=15),
}

TIMEOUT_SECONDS = 8.0


def _headers() -> dict:
    return {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
        "Content-Type": "application/json",
    }


def _lookup_key(url: str) -> str:
    """Create a keyed hash so raw URLs are not stored as cache identifiers."""
    secret = SUPABASE_SERVICE_ROLE_KEY.encode("utf-8")

    return hmac.new(
        secret,
        url.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


async def get_cached_result(provider: str, url: str) -> dict | None:
    """Return a valid cached result, or None if no usable entry exists."""

    if provider not in CACHE_TTL or not supabase_configured():
        return None

    now = datetime.now(timezone.utc)
    endpoint = f"{SUPABASE_URL}/rest/v1/threat_intel_cache"

    params = {
        "select": "result,fetched_at,expires_at",
        "provider": f"eq.{provider}",
        "lookup_key": f"eq.{_lookup_key(url)}",
        "expires_at": f"gt.{now.isoformat()}",
        "limit": "1",
    }

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
            response = await client.get(
                endpoint,
                headers=_headers(),
                params=params,
            )

        response.raise_for_status()
        rows = response.json()

        if not rows:
            return None

        cached = rows[0]
        result = cached["result"].copy()

        result["_cache"] = {
            "cached": True,
            "fetched_at": cached["fetched_at"],
            "expires_at": cached["expires_at"],
        }

        return result

    except (httpx.HTTPError, ValueError, KeyError, TypeError):
        # Cache failures must never prevent a normal website assessment.
        return None


async def store_cached_result(
    provider: str,
    url: str,
    result: dict,
) -> bool:
    """Store a successful provider result using an upsert."""

    if provider not in CACHE_TTL or not supabase_configured():
        return False

    now = datetime.now(timezone.utc)
    expires = now + CACHE_TTL[provider]

    # Never store temporary failures or rate-limit responses.
    valid_statuses = {
        "virustotal": {"ok", "not_found"},
        "urlhaus": {"listed", "not_listed"},
    }

    if result.get("status") not in valid_statuses[provider]:
        return False

    clean_result = {
        key: value
        for key, value in result.items()
        if key != "_cache"
    }

    payload = {
        "provider": provider,
        "lookup_key": _lookup_key(url),
        "result": clean_result,
        "fetched_at": now.isoformat(),
        "expires_at": expires.isoformat(),
    }

    endpoint = f"{SUPABASE_URL}/rest/v1/threat_intel_cache"

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
            response = await client.post(
                endpoint,
                headers={
                    **_headers(),
                    "Prefer": "resolution=merge-duplicates,return=minimal",
                },
                params={"on_conflict": "provider,lookup_key"},
                json=payload,
            )

        response.raise_for_status()
        return True

    except httpx.HTTPError:
        # A failed cache write should not break the assessment.
        return False
