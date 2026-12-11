"""Loads settings (like API keys) from the .env file.

Secrets are read here, on the backend only. They are never sent to the
browser and never written in code.
"""
import os
from pathlib import Path

from dotenv import load_dotenv

# The .env file sits in the backend folder, one level above this app/ folder.
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY", "").strip()
URLHAUS_AUTH_KEY = os.getenv("URLHAUS_AUTH_KEY", "").strip()


def _is_set(value: str) -> bool:
    """True if a real value was provided, not empty and not the template text."""
    return bool(value) and not value.startswith("your-")


def virustotal_configured() -> bool:
    return _is_set(VIRUSTOTAL_API_KEY)


def urlhaus_configured() -> bool:
    return _is_set(URLHAUS_AUTH_KEY)