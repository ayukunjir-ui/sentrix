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


def virustotal_configured() -> bool:
    """True if a VirusTotal key has been set."""
    return bool(VIRUSTOTAL_API_KEY) and VIRUSTOTAL_API_KEY != "your-key-here"