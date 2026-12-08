"""Website Trust Analyzer: passive checks only (one GET per hop, no scanning)."""
import asyncio
import ipaddress
import socket
import ssl
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse

import httpx

from ..security import UnsafeTarget, normalize_url, resolve_public_ips
from .scoring import build_result, finding

MAX_REDIRECTS = 5
USER_AGENT = "SentrixBot/0.1 (passive security checker)"
REDIRECT_CODES = {301, 302, 303, 307, 308}


# ---------- Check 1: what the URL itself looks like ----------
def check_url_shape(url: str) -> list[dict]:
    parsed = urlparse(url)
    host = parsed.hostname or ""
    out = []
    try:
        ipaddress.ip_address(host)
        is_ip = True
    except ValueError:
        is_ip = False

    if is_ip:
        out.append(finding(
            "medium", "Address is an IP number, not a name",
            "Legitimate services almost always use a domain name. Raw IP addresses are common in phishing links.",
            "Only continue if you were given this exact address by someone you trust."))
    if "@" in parsed.netloc:
        out.append(finding(
            "high", "URL contains an @ symbol",
            "Everything before the @ is ignored by the browser, so the real destination is hidden after it.",
            "Don't open this link."))
    if "xn--" in host:
        out.append(finding(
            "medium", "Domain uses look-alike characters",
            "Internationalised (xn--) domains can imitate well-known brands with similar-looking letters.",
            "Type the real site's address yourself instead of following this link."))
    if not is_ip and host.count(".") >= 4:
        out.append(finding(
            "low", "Unusually many subdomains",
            "Long chains of subdomains can be used to make a fake address look like a trusted one."))
    if len(url) > 150:
        out.append(finding(
            "low", "Very long URL",
            "Very long links can hide the real destination or carry tracking and redirect data."))
    return out


# ---------- Check 2: follow redirects safely ----------
async def follow_redirects(url: str):
    """Follow up to MAX_REDIRECTS hops, re-checking every hop with the SSRF guard."""
    chain = [url]
    current = url
    async with httpx.AsyncClient(
        follow_redirects=False, timeout=8.0, headers={"User-Agent": USER_AGENT}
    ) as client:
        for _ in range(MAX_REDIRECTS + 1):
            await asyncio.to_thread(resolve_public_ips, urlparse(current).hostname)
            async with client.stream("GET", current) as resp:  # body is never downloaded
                headers = {k.lower(): v for k, v in resp.headers.items()}
                status = resp.status_code
            if status in REDIRECT_CODES and "location" in headers:
                current = normalize_url(urljoin(current, headers["location"]))
                chain.append(current)
                continue
            return current, status, headers, chain, False
    return current, None, {}, chain, True


def check_redirects(first_url: str, final_url: str, too_many: bool) -> list[dict]:
    out = []
    if too_many:
        out.append(finding(
            "medium", "Too many redirects",
            f"The link bounced through more than {MAX_REDIRECTS} addresses, which is common in spam and phishing chains."))
        return out
    a = (urlparse(first_url).hostname or "").removeprefix("www.")
    b = (urlparse(final_url).hostname or "").removeprefix("www.")
    if a != b:
        out.append(finding(
            "medium", "Link redirects to a different domain",
            f"You asked for {a} but ended up on {b}.",
            "Check that the final domain is the one you expected."))
    return out


# ---------- Check 3: HTTPS certificate ----------
def check_certificate(host: str) -> list[dict]:
    ctx = ssl.create_default_context()
    try:
        with socket.create_connection((host, 443), timeout=6) as sock:
            with ctx.wrap_socket(sock, server_hostname=host) as tls:
                cert = tls.getpeercert()
    except ssl.SSLCertVerificationError as e:
        return [finding(
            "high", "Security certificate is not valid",
            f"Browsers would show a warning for this site ({e.verify_message}).",
            "Don't enter passwords or personal details here.")]
    except (OSError, ssl.SSLError):
        return [finding(
            "medium", "Secure connection could not be completed",
            "The site did not complete an HTTPS connection on port 443.")]

    expires = datetime.fromtimestamp(ssl.cert_time_to_seconds(cert["notAfter"]), tz=timezone.utc)
    days = (expires - datetime.now(timezone.utc)).days
    if days < 0:
        return [finding("high", "Security certificate has expired",
                        "An expired certificate means the connection can't be trusted.")]
    if days < 14:
        return [finding("medium", "Security certificate expires soon",
                        f"The certificate expires in {days} days. Poorly maintained sites often let it lapse.")]
    return [finding("info", "Valid security certificate",
                    f"The certificate is trusted and expires in {days} days.", points=0)]


# ---------- Check 4: security headers ----------
def check_headers(headers: dict) -> list[dict]:
    out = []
    csp = headers.get("content-security-policy", "")
    rules = [
        ("strict-transport-security" in headers, "No HSTS header",
         "Without HSTS, browsers can be tricked into using an unencrypted connection first."),
        (bool(csp), "No Content-Security-Policy header",
         "A CSP limits which scripts can run on the page, reducing the damage of injected code."),
        ("x-content-type-options" in headers, "No X-Content-Type-Options header",
         "Browsers may guess file types, which can allow some content-spoofing attacks."),
        ("x-frame-options" in headers or "frame-ancestors" in csp, "Page can be embedded in other sites",
         "Without clickjacking protection, another site could overlay this page invisibly."),
        ("referrer-policy" in headers, "No Referrer-Policy header",
         "Full page addresses may be shared with other sites when links are clicked."),
    ]
    for present, title, why in rules:
        if not present:
            out.append(finding("low", title, why, points=3))
    return out


# ---------- Main entry point ----------
async def analyze_website(raw_url: str) -> dict:
    url = normalize_url(raw_url)
    await asyncio.to_thread(resolve_public_ips, urlparse(url).hostname)

    findings = check_url_shape(url)

    try:
        final_url, status, headers, chain, too_many = await follow_redirects(url)
    except UnsafeTarget:
        raise
    except httpx.RequestError as e:
        if "CERTIFICATE_VERIFY_FAILED" in str(e):
            findings.append(finding(
                "high", "Security certificate is not valid",
                "The site's HTTPS certificate failed verification.",
                "Don't enter passwords or personal details here."))
        else:
            findings.append(finding(
                "medium", "Site could not be reached",
                "The site didn't respond in time or refused the connection. Other checks are limited."))
        return build_result(url, findings, final_url=None, redirect_chain=[url])

    findings += check_redirects(url, final_url, too_many)

    final = urlparse(final_url)
    if final.scheme == "https":
        findings += await asyncio.to_thread(check_certificate, final.hostname)
    else:
        findings.append(finding(
            "medium", "Page is not protected by HTTPS",
            "Anything typed on this page can be read by others on the network.",
            "Avoid entering passwords or personal details.", points=20))

    findings += check_headers(headers)

    if status and status >= 400:
        findings.append(finding("info", f"Site returned an error (HTTP {status})",
                                "The page may be missing or blocking automated checks.", points=0))

    # NEXT: add reputation lookups here (Google Safe Browsing, VirusTotal, URLhaus).

    return build_result(url, findings, final_url=final_url, redirect_chain=chain)
