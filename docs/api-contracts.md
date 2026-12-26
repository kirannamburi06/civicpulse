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


## Citizen Authentication and Profile (SCRUM-37)

### Register Citizen

`POST /auth/register`

Request:

```json
{
  "name": "Asha",
  "email": "asha@example.test",
  "password": "ExamplePassword123!"
}
```

Response: `201 Created`

```json
{
  "user": {
    "id": "usr_001",
    "name": "Asha",
    "role": "citizen"
  },
  "access_token": "example_token",
  "token_type": "bearer"
}
```

### Citizen Login

`POST /auth/login`

Request:

```json
{
  "email": "asha@example.test",
  "password": "ExamplePassword123!"
}
```

Response: `200 OK`

Returns the same session structure as registration.

### Get Citizen Profile

`GET /me`

Requires a valid Bearer access token.

Response: `200 OK`

```json
{
  "id": "usr_001",
  "name": "Asha",
  "email": "asha@example.test",
  "role": "citizen"
}
```

### Update Citizen Profile

`PATCH /me`

Requires a valid Bearer access token.

Proposed request:

```json
{
  "name": "Asha Kumar"
}
```

Response: `200 OK`

Returns the updated citizen profile.

### Proposed Error Responses

- 400: Invalid request.
- 401: Invalid credentials or expired token.
- 403: Insufficient permissions.
- 409: Email already registered.
- 422: Input validation failed.

### Security Requirements

- Passwords must be securely hashed.
- Credentials must never be logged.
- Secrets must not be committed to GitHub.
- Citizens can access and update only their own profile.
- Citizen accounts cannot access officer-only endpoints.
- Role authorization must be enforced by the backend.
- Public registration must not allow officer role assignment.
- Authentication errors must use a consistent error envelope.
