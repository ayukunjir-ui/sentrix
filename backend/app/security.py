"""Guards that stop Sentrix from being used to attack other systems (SSRF).

Every URL a user submits goes through normalize_url() and every hostname
through resolve_public_ips() BEFORE the server makes any request.
"""
import ipaddress
import socket
from urllib.parse import urlparse


class UnsafeTarget(ValueError):
    """Raised when a URL is invalid or points somewhere we must not connect to."""


def normalize_url(raw: str) -> str:
    raw = (raw or "").strip()
    if not raw:
        raise UnsafeTarget("Enter a URL to check.")
    if len(raw) > 2048:
        raise UnsafeTarget("That URL is too long.")
    if "://" not in raw:
        raw = "https://" + raw
    parsed = urlparse(raw)
    if parsed.scheme not in ("http", "https"):
        raise UnsafeTarget("Only http and https URLs can be checked.")
    if not parsed.hostname:
        raise UnsafeTarget("That doesn't look like a valid URL.")
    try:
        port = parsed.port
    except ValueError:
        raise UnsafeTarget("That URL has an invalid port.")
    if port not in (None, 80, 443):
        raise UnsafeTarget("Only standard web ports (80 and 443) are allowed.")
    return raw


def _is_public(ip_text: str) -> bool:
    addr = ipaddress.ip_address(ip_text.split("%")[0])
    if addr.version == 6 and addr.ipv4_mapped:
        addr = addr.ipv4_mapped
    return addr.is_global


def resolve_public_ips(host: str) -> list[str]:
    """Resolve host and refuse anything that is not a public internet address
    (localhost, private ranges, link-local/cloud-metadata, reserved, etc.).

    Note: a hostname can change its DNS answer between this check and the real
    request (DNS rebinding). Fine for a demo; for production, connect to the
    validated IP directly.
    """
    try:
        infos = socket.getaddrinfo(host, None, proto=socket.IPPROTO_TCP)
    except socket.gaierror:
        raise UnsafeTarget("That domain could not be found.")
    ips = sorted({info[4][0] for info in infos})
    if not ips:
        raise UnsafeTarget("That domain could not be found.")
    for ip in ips:
        if not _is_public(ip):
            raise UnsafeTarget("Sentrix only checks public websites.")
    return ips
