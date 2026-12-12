
import asyncio

from app.engine.assessment import assess_website


async def main():
    url = "https://example.com"

    print("SENTRIX FULL ASSESSMENT TEST")
    print("=" * 40)

    try:
        result = await assess_website(url)

        print("\nAssessment completed!")
        print("Target:", result.get("target"))
        print("Risk level:", result.get("risk_level"))
        print("Score:", result.get("score"))

        print("\nThreat intelligence sources:")
        for source in result.get("intel_sources", []):
            print(
                source.get("source"),
                "->",
                source.get("status"),
            )

        print("\nFindings:")
        for item in result.get("findings", []):
            print(
                "-",
                item.get("title", "Untitled finding"),
            )

        print("\nSUCCESS: Full assessment pipeline executed.")

    except Exception as error:
        print("\nASSESSMENT FAILED")
        print(type(error).__name__, str(error))


asyncio.run(main())
