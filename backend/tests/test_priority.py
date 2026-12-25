from app.agents.civic_triage.priority import calculate_priority


def test_priority_is_bounded_and_explainable() -> None:
    score, rationale = calculate_priority(
        category="pothole",
        severity_score=3,
        safety_risk_score=2,
        support_count=100,
        independent_confirmations=2,
        duration_days=5,
    )

    assert 0 <= score <= 100
    assert len(rationale) >= 2


def test_open_manhole_gets_critical_safety_floor() -> None:
    score, rationale = calculate_priority(
        category="open_manhole",
        severity_score=1,
        safety_risk_score=0,
        support_count=0,
        independent_confirmations=0,
        duration_days=0,
    )

    assert score >= 80
    assert any("critical safety-risk floor" in item for item in rationale)


def test_support_count_is_capped() -> None:
    args = {
        "category": "pothole",
        "severity_score": 2,
        "safety_risk_score": 1,
        "independent_confirmations": 0,
        "duration_days": 0,
    }
    low, _ = calculate_priority(**args, support_count=5)
    high, _ = calculate_priority(**args, support_count=500)

    assert low == high