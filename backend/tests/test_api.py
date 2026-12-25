from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_triage_endpoint_returns_review_gate() -> None:
    response = client.post(
        "/api/v1/complaints/triage",
        json={
            "complaint_id": "CP-API-001",
            "category": "open_manhole",
            "description": "An uncovered manhole beside a school gate.",
            "latitude": 17.0,
            "longitude": 81.0,
            "safety_risk_score": 1.0,
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["workflow_status"] == "needs_human_review"
    assert body["needs_human_review"] is True
    assert body["priority_score"] >= 80