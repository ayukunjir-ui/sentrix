"""One scoring engine shared by every analyzer (website, email, domain).

Each check produces findings. The score is the sum of their points, capped at
100. Sentrix never says "safe": the lowest level is "Few risk signals found".
"""
from datetime import datetime, timezone

POINTS = {"high": 30, "medium": 15, "low": 5, "info": 0}

DISCLAIMER = (
    "This result is based on a limited set of automated checks. "
    "It cannot prove that a site or email is safe."
)


def finding(severity: str, title: str, why: str, fix: str | None = None,
            points: int | None = None) -> dict:
    return {
        "severity": severity,
        "title": title,
        "why": why,
        "fix": fix,
        "points": POINTS[severity] if points is None else points,
    }


def risk_level(score: int) -> str:
    if score >= 60:
        return "High risk"
    if score >= 25:
        return "Moderate risk"
    return "Few risk signals found"


def build_result(target: str, findings: list[dict], **extra) -> dict:
    score = min(100, sum(f["points"] for f in findings))
    order = {"high": 0, "medium": 1, "low": 2, "info": 3}
    findings = sorted(findings, key=lambda f: order[f["severity"]])
    return {
        "target": target,
        "risk_score": score,
        "risk_level": risk_level(score),
        "findings": findings,
        "checked_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "disclaimer": DISCLAIMER,
        **extra,
    }
