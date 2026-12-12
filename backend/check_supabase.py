
import asyncio
import httpx

from app.config import (
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY,
    supabase_configured,
)


async def main():
    if not supabase_configured():
        print("FAILED: Supabase configuration is incomplete.")
        return

    headers = {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
    }

    url = f"{SUPABASE_URL}/rest/v1/threat_intel_cache"

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(
                url,
                headers=headers,
                params={"select": "id", "limit": "1"},
            )

        if response.status_code == 200:
            print("SUCCESS: Supabase connection established!")
            print("SUCCESS: threat_intel_cache table is accessible.")
        else:
            print("FAILED: Supabase returned HTTP", response.status_code)
            print("Response:", response.text[:500])

    except httpx.HTTPError as error:
        print("CONNECTION ERROR:", type(error).__name__)


asyncio.run(main())
