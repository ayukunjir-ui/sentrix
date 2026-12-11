"""Combines Sentrix's own checks with external threat intelligence."""
import asyncio

from ..analyzers.scoring import build_result
from ..analyzers.website import analyze_website
from ..integrations import urlhaus, virustotal
from .correlation import correlation_findings
from .threat_intel import virustotal_findings
from .urlhaus_intel import urlhaus_findings


async def assess_website(raw_url: str) -> dict:
    # Our own checks run first. They also validate the URL and raise UnsafeTarget
    # for private or internal addresses, so those are never sent to an outside service.
    local = await analyze_website(raw_url)
    url = local["target"]

    # Ask both threat-intelligence sources at the same time to save waiting time.
    vt, uh = await asyncio.gather(virustotal.check_url(url), urlhaus.check_url(url))

    findings = (
        local["findings"]
        + virustotal_findings(vt)
        + urlhaus_findings(uh)
        + correlation_findings(vt, uh)
    )
    return build_result(
        url,
        findings,
        final_url=local.get("final_url"),
        redirect_chain=local.get("redirect_chain", [url]),
        intel_sources=[
            {"source": "virustotal", "status": vt["status"]},
            {"source": "urlhaus", "status": uh["status"]},
        ],
    )