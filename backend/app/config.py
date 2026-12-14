"""Loads backend settings and API credentials."""
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


# Threat intelligence providers
VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY", "").strip()
URLHAUS_AUTH_KEY = os.getenv("URLHAUS_AUTH_KEY", "").strip()

# Have I Been Pwned (email breach lookups).
# HIBP's documented test key is 32 zeros. It only works for HIBP's own test
# addresses, so Sentrix treats it as "demo mode".
HIBP_API_KEY = os.getenv("HIBP_API_KEY", "").strip()
HIBP_TEST_KEY = "0" * 32


# Supabase backend credentials
SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_SERVICE_ROLE_KEY = os.getenv(
    "SUPABASE_SERVICE_ROLE_KEY", ""
).strip()


def _is_set(value: str) -> bool:
    return bool(value) and not value.startswith("your-")


def virustotal_configured() -> bool:
    return _is_set(VIRUSTOTAL_API_KEY)


def urlhaus_configured() -> bool:
    return _is_set(URLHAUS_AUTH_KEY)


def hibp_configured() -> bool:
    return _is_set(HIBP_API_KEY)


def hibp_demo_mode() -> bool:
    """True when the free test key is in use (only test addresses can be checked)."""
    return HIBP_API_KEY == HIBP_TEST_KEY


def supabase_configured() -> bool:
    return (
        SUPABASE_URL.startswith("https://")
        and _is_set(SUPABASE_SERVICE_ROLE_KEY)
    )