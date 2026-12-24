from app.schemas.triage import IssueCategory

WEIGHTS = {
    "severity": 0.35,
    "safety_risk": 0.30,
    "community_support": 0.20,
    "independent_confirmation": 0.10,
    "duration": 0.05,
}

CATEGORY_RISK_FLOORS = {
    IssueCategory.OPEN_MANHOLE.value: 4.5,
}


def calculate_priority(
    *,
    category: str,
    severity_score: float,
    safety_risk_score: float,
    support_count: int,
    independent_confirmations: int,
    duration_days: int,
) -> tuple[int, list[str]]:
    """Return a transparent 0-100 priority score and its key explanations.

    Inputs are bounded to prevent unbounded community votes from dominating the score.
    These weights are initial product assumptions and must be evaluated with domain experts.
    """

    severity = min(max(severity_score, 0.0), 5.0) / 5.0
    risk_floor = CATEGORY_RISK_FLOORS.get(category, 0.0)
    safety_risk = min(max(safety_risk_score, risk_floor, 0.0), 5.0) / 5.0
    community_support = min(max(support_count, 0), 5) / 5.0
    confirmations = min(max(independent_confirmations, 0), 5) / 5.0
    duration = min(max(duration_days, 0), 30) / 30.0

    weighted_score = 100 * (
        WEIGHTS["severity"] * severity
        + WEIGHTS["safety_risk"] * safety_risk
        + WEIGHTS["community_support"] * community_support
        + WEIGHTS["independent_confirmation"] * confirmations
        + WEIGHTS["duration"] * duration
    )

    rationale = [
        "Priority uses severity, safety risk, community support, independent confirmations and duration.",
        "Community support and confirmations are capped so repeated votes cannot dominate the score.",
    ]

    if safety_risk >= 0.9:
        weighted_score = max(weighted_score, 80)
        rationale.append("A critical safety-risk floor raised the minimum priority to 80.")

    return round(weighted_score), rationale