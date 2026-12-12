
import asyncio
import uuid

from app.engine.cache import (
    get_cached_result,
    store_cached_result,
)


async def main():
    test_url = f"https://cache-test-{uuid.uuid4().hex}.invalid"

    dummy_result = {
        "source": "virustotal",
        "status": "ok",
        "malicious": 0,
        "suspicious": 0,
        "engines_total": 70,
    }

    print("Testing cache write...")

    saved = await store_cached_result(
        "virustotal",
        test_url,
        dummy_result,
    )

    if not saved:
        print("FAILED: Could not write to cache.")
        return

    print("SUCCESS: Cache write completed.")

    print("Testing cache retrieval...")

    retrieved = await get_cached_result(
        "virustotal",
        test_url,
    )

    if retrieved is None:
        print("FAILED: Could not retrieve cached result.")
        return

    if retrieved.get("malicious") != 0:
        print("FAILED: Retrieved data does not match.")
        return

    if not retrieved.get("_cache", {}).get("cached"):
        print("FAILED: Cache metadata is missing.")
        return

    print("SUCCESS: Cached result retrieved correctly!")
    print("SUCCESS: Persistent cache is operational!")


asyncio.run(main())
