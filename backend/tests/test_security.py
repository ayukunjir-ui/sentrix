import pytest

from app.security import UnsafeTarget, normalize_url, resolve_public_ips


@pytest.mark.parametrize("host", [
    "127.0.0.1", "localhost", "10.0.0.5", "192.168.1.1",
    "169.254.169.254",          # cloud metadata address
    "[::1]", "0.0.0.0",
])
def test_private_targets_are_blocked(host):
    with pytest.raises(UnsafeTarget):
        resolve_public_ips(host.strip("[]"))


def test_public_ip_is_allowed():
    assert resolve_public_ips("8.8.8.8") == ["8.8.8.8"]


def test_adds_https_when_missing():
    assert normalize_url("example.com") == "https://example.com"


@pytest.mark.parametrize("bad", ["", "ftp://example.com", "file:///etc/passwd",
                                  "https://example.com:8080", "javascript:alert(1)"])
def test_bad_urls_are_rejected(bad):
    with pytest.raises(UnsafeTarget):
        normalize_url(bad)
