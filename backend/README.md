# CivicPulse Backend

FastAPI modular monolith for authentication, complaints, evidence, geospatial search, verification, prioritization, department routing and work orders.

## Requirements

- Python 3.12+
- uv 0.10+
- PostgreSQL with PostGIS when database-backed features are introduced

## Run locally

```bash
cd backend
cp .env.example .env
uv sync --all-groups
uv run uvicorn app.main:app --reload
```

The first `uv sync` generates `uv.lock`. Commit that lockfile so every engineer and CI use the same resolved dependency versions.

API docs: http://127.0.0.1:8000/docs

## Starter endpoints

- `GET /api/v1/health`
- `POST /api/v1/complaints/triage`

The triage endpoint runs a LangGraph workflow with intake validation, evidence/location-check placeholders, explainable priority scoring, department recommendation and a human-review gate.

## Agent safety boundary

The evidence and location tools currently return `not_configured`; they do not claim that evidence is authentic or that a location is verified. As a result, triage requests route to human review. The workflow does not create or assign work orders.

The initial priority weights are product assumptions for a prototype, not a validated municipal policy. Keep the rationale and score inputs auditable as the team evaluates them.

## Tests

```bash
uv run ruff check .
uv run pytest -q
```

No model key is required to run the current deterministic workflow. A model-provider adapter and model-driven tool selection should be added behind explicit configuration in a later story.