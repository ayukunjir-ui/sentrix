
"""Loads backend settings and API credentials."""
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

# Threat intelligence providers
VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY", "").strip()
URLHAUS_AUTH_KEY = os.getenv("URLHAUS_AUTH_KEY", "").strip()
GOOGLE_SAFE_BROWSING_API_KEY = os.getenv(
    "GOOGLE_SAFE_BROWSING_API_KEY", ""
).strip()

# Have I Been Pwned
HIBP_API_KEY = os.getenv("HIBP_API_KEY", "").strip()
HIBP_TEST_KEY = "0" * 32

# Supabase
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


def safe_browsing_configured() -> bool:
    return _is_set(GOOGLE_SAFE_BROWSING_API_KEY)


def hibp_configured() -> bool:
    return _is_set(HIBP_API_KEY)


def hibp_demo_mode() -> bool:
    return HIBP_API_KEY == HIBP_TEST_KEY


def supabase_configured() -> bool:
    return (
        SUPABASE_URL.startswith("https://")
        and _is_set(SUPABASE_SERVICE_ROLE_KEY)
    )
