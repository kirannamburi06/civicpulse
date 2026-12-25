# Initial API contracts

Base URL: `/api/v1`

## Health

`GET /health`

Response:

```json
{
  "status": "ok",
  "app": "CivicPulse API",
  "environment": "local"
}
```

## Complaint triage

`POST /complaints/triage`

Request:

```json
{
  "complaint_id": "CP-DEMO-001",
  "category": "pothole",
  "description": "A pothole near the school entrance.",
  "latitude": 17.0,
  "longitude": 81.0,
  "evidence_uri": null,
  "severity_score": 3.0,
  "safety_risk_score": 2.0,
  "support_count": 4,
  "independent_confirmations": 1,
  "duration_days": 2
}
```

Response fields include:
- `priority_score`: deterministic prototype score from 0 to 100.
- `department_recommendation`: configurable category mapping.
- `evidence_status`: currently `missing` or `not_configured`.
- `model_advisory_status`: `disabled`, `completed` or `failed`.
- `workflow_status`: currently `needs_human_review` until verification services exist.
- `needs_human_review`: explicit gate.
- `rationale`: accumulated explanation from the workflow nodes.

This endpoint is a prototype triage endpoint. It does not persist a complaint, authenticate a user or create a work order. Do not treat it as production-ready.
