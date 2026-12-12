
import asyncio
import uuid

from app.integrations import virustotal, urlhaus


async def test_provider(name, check_function, url):
    print(f"\n--- Testing {name} ---")

    print("First request: checking provider...")
    first = await check_function(url)

    print("First status:", first.get("status"))
    print("First request used cache:", first.get("_cache", {}).get("cached", False))

    print("Second request: checking cache...")
    second = await check_function(url)

    print("Second status:", second.get("status"))
    cached = second.get("_cache", {}).get("cached", False)
    print("Second request used cache:", cached)

    if cached:
        print(f"SUCCESS: {name} persistent cache works!")
    else:
        print(f"NOT VERIFIED: {name} result was not retrieved from cache.")

    return cached


async def main():
    # A unique URL prevents accidentally reusing an older test entry.
    url = f"https://example.com/sentrix-cache-test-{uuid.uuid4().hex}"

    print("SENTRIX THREAT INTELLIGENCE CACHE TEST")
    print("Using a unique example.com test URL.")

    vt_ok, uh_ok = await asyncio.gather(
        test_provider("VirusTotal", virustotal.check_url, url),
        test_provider("URLhaus", urlhaus.check_url, url),
    )

    print("\n--- FINAL RESULT ---")
    print("VirusTotal:", "PASS" if vt_ok else "NOT VERIFIED")
    print("URLhaus:", "PASS" if uh_ok else "NOT VERIFIED")

    if vt_ok and uh_ok:
        print("\nSUCCESS: Both persistent caches are working!")
    else:
        print("\nSome checks need investigation.")


asyncio.run(main())
