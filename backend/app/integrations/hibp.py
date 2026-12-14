"""Have I Been Pwned integration: which known data breaches include an email address.

Privacy rules for this file:
- The email is sent to HIBP over HTTPS, from the backend only. The API key
  never reaches the browser.
- The email is never cached, never logged and never put in an error message.
- Wherever this data is shown, Have I Been Pwned must be credited as the
  source (its data licence requires it).

status values:
  "found"         the address appears in one or more public breaches
  "not_found"     HIBP has no public breach for it (this does NOT prove it was
                  never exposed; HIBP hides sensitive and opted-out records)
  "demo_blocked"  demo mode only checks HIBP's own test addresses
  "rate_limited"  HIBP's request limit was reached
  "unavailable"   no key, rejected key, timeout or server problem
"""
from urllib.parse import quote

import httpx

from ..config import HIBP_API_KEY, hibp_configured, hibp_demo_mode

API_BASE = "https://haveibeenpwned.com/api/v3"
USER_AGENT = "Sentrix-university-project/0.1"  # HIBP requires an identifying user agent
TIMEOUT_SECONDS = 10.0
TEST_DOMAIN = "hibp-integration-tests.com"

# Only these fields are passed on to the browser.
# (HIBP's long HTML "Description" is left out on purpose.)
KEEP_FIELDS = ("Name", "Title", "Domain", "BreachDate", "PwnCount", "DataClasses", "IsVerified")


def _result(status: str, **extra) -> dict:
    return {"source": "haveibeenpwned", "status": status, **extra}


def is_demo_mode() -> bool:
    return hibp_demo_mode()


async def check_email(email: str) -> dict:
    if not hibp_configured():
        return _result("unavailable", reason="Email breach checking is not set up on this server yet.")

    address = email.strip().lower()

    if hibp_demo_mode() and not address.endswith("@" + TEST_DOMAIN):
        return _result(
            "demo_blocked",
            reason=(
                "Demo mode: only Have I Been Pwned's test addresses can be checked right now, "
                f"for example account-exists@{TEST_DOMAIN}."
            ),
        )

    url = f"{API_BASE}/breachedaccount/{quote(address, safe='')}"
    headers = {"hibp-api-key": HIBP_API_KEY, "user-agent": USER_AGENT}
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
            response = await client.get(url, params={"truncateResponse": "false"}, headers=headers)
    except httpx.TimeoutException:
        return _result("unavailable", reason="Have I Been Pwned did not respond in time.")
    except httpx.RequestError:
        return _result("unavailable", reason="Could not connect to Have I Been Pwned.")

    code = response.status_code
    if code == 404:
        return _result("not_found", breaches=[])
    if code == 429:
        return _result("rate_limited", reason="Too many email checks right now. Please wait a minute and try again.")
    if code in (401, 403):
        return _result("unavailable", reason="Have I Been Pwned rejected the server's API key.")
    if code != 200:
        return _result("unavailable", reason=f"Have I Been Pwned returned an error (HTTP {code}).")

    try:
        data = response.json()
    except ValueError:
        return _result("unavailable", reason="Have I Been Pwned sent an unreadable response.")
    if not isinstance(data, list):
        return _result("unavailable", reason="Have I Been Pwned sent an unexpected response.")

    breaches = [
        {key: item[key] for key in KEEP_FIELDS if key in item}
        for item in data
        if isinstance(item, dict)
    ]
    return _result("found" if breaches else "not_found", breaches=breaches)