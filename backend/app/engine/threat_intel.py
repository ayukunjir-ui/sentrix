"""Turns standardised threat-intelligence results into Sentrix findings.

This is where raw detections become judgement: severity, confidence and
recency. Sentrix never says "safe". A clean result only means that no
security vendor has flagged the URL so far.
"""
import time

from ..analyzers.scoring import finding

STALE_AFTER_DAYS = 30  # older scans are less trustworthy


def _age_days(unix_time) -> int | None:
    if not unix_time:
        return None
    return max(0, int((time.time() - unix_time) // 86400))


def _scan_age_text(age: int | None) -> str:
    if age is None:
        return "Scan date unknown."
    if age == 0:
        return "Last scanned today."
    return f"Last scanned {age} day{'s' if age != 1 else ''} ago."


def _tag(item: dict, source: str, confidence: str) -> dict:
    """Record where a finding came from and how much we trust it."""
    item["source"] = source
    item["confidence"] = confidence
    return item


def virustotal_findings(vt: dict) -> list[dict]:
    status = vt.get("status")

    # Inconclusive outcomes: never treated as safe, never treated as unsafe.
    if status == "not_found":
        return [_tag(finding(
            "info", "VirusTotal has no record of this URL",
            "This result is inconclusive. New or rarely visited sites are often unknown "
            "to VirusTotal, so it says nothing about whether the site is safe or unsafe.",
            points=0), "virustotal", "none")]
    if status != "ok":
        reason = vt.get("reason", "No answer was received.")
        return [_tag(finding(
            "info", "VirusTotal check unavailable",
            f"{reason} This result is inconclusive.",
            points=0), "virustotal", "none")]

    malicious = vt["malicious"]
    suspicious = vt["suspicious"]
    total = vt["engines_total"]
    age = _age_days(vt.get("last_analysis_date"))
    stale = age is None or age > STALE_AFTER_DAYS
    detail = (f"{malicious} malicious and {suspicious} suspicious reports from "
              f"{total} security engines. {_scan_age_text(age)}")

    if malicious >= 3:
        item = finding(
            "high", "Multiple security vendors flag this URL as malicious",
            detail + " Several independent engines agreeing is a strong warning.",
            "Do not open this link or enter any information.", points=60)
        return [_tag(item, "virustotal", "moderate" if stale else "high")]

    if malicious >= 1:
        item = finding(
            "medium", "A security vendor flags this URL as malicious",
            detail + " One or two flags can be false alarms, but treat the link with caution.",
            "Avoid entering passwords or personal details until you can confirm the site is legitimate.",
            points=20)
        return [_tag(item, "virustotal", "low")]

    if suspicious >= 1:
        item = finding(
            "low", "A security vendor marks this URL as suspicious",
            detail, points=8)
        return [_tag(item, "virustotal", "low")]

    if total >= 50 and not stale:
        confidence = "high"
    elif total >= 20:
        confidence = "moderate"
    else:
        confidence = "low"
    item = finding(
        "info", "No security vendor flagged this URL",
        detail + " This is not a guarantee of safety, because new threats may not be detected yet.",
        points=0)
    return [_tag(item, "virustotal", confidence)]