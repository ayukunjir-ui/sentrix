"""Compares results from different sources and notes what they say together."""
from ..analyzers.scoring import finding

# Statuses that mean the source actually gave an answer about this URL.
ANSWERED = {"ok", "not_found", "listed", "not_listed"}


def correlation_findings(vt: dict, uh: dict) -> list[dict]:
    out = []

    vt_flagged = vt.get("status") == "ok" and (vt["malicious"] + vt["suspicious"]) > 0
    uh_listed = uh.get("status") == "listed"

    # Two independent sources agreeing is stronger evidence than either alone.
    # points=0 because each source already added its own points (no double counting).
    if vt_flagged and uh_listed:
        item = finding(
            "high", "Two independent sources agree this URL is dangerous",
            "VirusTotal's security engines and URLhaus's malware database both flag this URL. "
            "Agreement between independent sources makes a false alarm much less likely.",
            "Do not open this link or enter any information.", points=0)
        item["source"] = "sentrix-engine"
        item["confidence"] = "high"
        out.append(item)

    # Be honest when we have no outside intelligence at all.
    if vt.get("status") not in ANSWERED and uh.get("status") not in ANSWERED:
        item = finding(
            "info", "No threat-intelligence source could be checked",
            "Sentrix could not get an answer from VirusTotal or URLhaus, so this result "
            "is based on Sentrix's own checks only.", points=0)
        item["source"] = "sentrix-engine"
        item["confidence"] = "none"
        out.append(item)

    return out