"""Turns standardised URLhaus results into Sentrix findings.

URLhaus only tracks URLs that distribute malware. Being listed is a strong
signal. Not being listed is weak evidence, because phishing and other threats
are outside its scope, so Sentrix never treats it as proof of safety.
"""
from datetime import datetime, timezone

from ..analyzers.scoring import finding


def _tag(item: dict, source: str, confidence: str) -> dict:
    """Record where a finding came from and how much we trust it."""
    item["source"] = source
    item["confidence"] = confidence
    return item


def _age_days(date_added: str | None) -> int | None:
    """URLhaus dates look like '2026-12-01 10:00:00 UTC'."""
    if not date_added:
        return None
    try:
        added = datetime.strptime(date_added, "%Y-%m-%d %H:%M:%S UTC").replace(tzinfo=timezone.utc)
    except ValueError:
        return None
    return max(0, (datetime.now(timezone.utc) - added).days)


def _added_text(age: int | None) -> str:
    if age is None:
        return "Date added is unknown."
    if age == 0:
        return "Added to URLhaus today."
    return f"Added to URLhaus {age} day{'s' if age != 1 else ''} ago."


def urlhaus_findings(uh: dict) -> list[dict]:
    status = uh.get("status")

    if status == "not_listed":
        return [_tag(finding(
            "info", "URLhaus has not listed this URL",
            "URLhaus only tracks URLs that distribute malware, so this does not rule out "
            "phishing or other risks.",
            points=0), "urlhaus", "low")]

    # Inconclusive outcomes: never treated as safe, never treated as unsafe.
    if status != "listed":
        reason = uh.get("reason", "No answer was received.")
        return [_tag(finding(
            "info", "URLhaus check unavailable",
            f"{reason} This result is inconclusive.",
            points=0), "urlhaus", "none")]

    threat = (uh.get("threat") or "malware distribution").replace("_", " ")
    tags = ", ".join((uh.get("tags") or [])[:5])
    detail = f"URLhaus classifies it as {threat}. {_added_text(_age_days(uh.get('date_added')))}"
    if tags:
        detail += f" Tags: {tags}."

    url_status = uh.get("url_status")
    if url_status == "online":
        item = finding(
            "high", "URLhaus lists this URL as actively distributing malware",
            detail + " It is currently reported as online.",
            "Do not open this link or download anything from it.", points=60)
        return [_tag(item, "urlhaus", "high")]

    if url_status == "offline":
        item = finding(
            "medium", "URLhaus lists this URL as a past malware source",
            detail + " It is currently reported as offline, so the risk may be lower, "
                     "but it was used to spread malware.",
            "Do not open this link.", points=25)
        return [_tag(item, "urlhaus", "moderate")]

    item = finding(
        "medium", "URLhaus lists this URL as a malware source",
        detail + " Its current status is unknown.",
        "Do not open this link.", points=25)
    return [_tag(item, "urlhaus", "moderate")]