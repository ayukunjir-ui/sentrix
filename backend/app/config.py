
"""Loads backend settings and API credentials."""
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


# Threat intelligence providers
VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY", "").strip()
URLHAUS_AUTH_KEY = os.getenv("URLHAUS_AUTH_KEY", "").strip()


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


def supabase_configured() -> bool:
    return (
        SUPABASE_URL.startswith("https://")
        and _is_set(SUPABASE_SERVICE_ROLE_KEY)
    )
