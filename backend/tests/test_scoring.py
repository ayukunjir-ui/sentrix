from app.analyzers.scoring import build_result, finding


def test_score_is_sum_capped_at_100():
    findings = [finding("high", "a", "b")] * 5
    assert build_result("x", findings)["risk_score"] == 100


def test_never_says_safe():
    result = build_result("x", [])
    assert result["risk_level"] == "Few risk signals found"
    assert "safe" not in result["risk_level"].lower()


def test_findings_sorted_by_severity():
    result = build_result("x", [finding("low", "l", "w"), finding("high", "h", "w")])
    assert [f["severity"] for f in result["findings"]] == ["high", "low"]
