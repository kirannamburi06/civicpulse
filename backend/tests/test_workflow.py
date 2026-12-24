from app.agents.civic_triage.workflow import recommend_department, run_triage_workflow


def test_unconfigured_evidence_routes_to_human_review() -> None:
    result = run_triage_workflow(
        {
            "complaint_id": "CP-TEST-001",
            "category": "pothole",
            "description": "A pothole near the school entrance.",
            "latitude": 17.0,
            "longitude": 81.0,
            "evidence_uri": "s3://demo/evidence.jpg",
            "severity_score": 3.0,
            "safety_risk_score": 2.0,
            "support_count": 3,
            "independent_confirmations": 1,
            "duration_days": 2,
        }
    )

    assert result["evidence_status"] == "not_configured"
    assert result["workflow_status"] == "needs_human_review"
    assert result["needs_human_review"] is True
    assert result["priority_score"] > 0
    assert result["department_recommendation"] == "Roads"
    assert any("Suggested department: Roads" in item for item in result["rationale"])


def test_open_manhole_requires_human_review_even_if_evidence_is_verified() -> None:
    result = recommend_department(
        {
            "category": "open_manhole",
            "safety_risk_score": 1.0,
            "needs_human_review": False,
        }
    )

    assert result["needs_human_review"] is True
