# CivicPulse Backend

FastAPI modular monolith for authentication, complaints, evidence, geospatial search, verification, prioritization, department routing and work orders.

## Requirements

- Python 3.12+
- uv 0.10+
- PostgreSQL with PostGIS when database-backed features are introduced

## Required JWT configuration

Citizen registration, login and protected profile endpoints require a JWT signing secret.
The `CIVICPULSE_JWT_SECRET=` entry in `.env.example` is intentionally blank; do not use a shared placeholder as a signing key.

After copying `.env.example` to `backend/.env`, generate a unique secret for your local environment:

```bash
openssl rand -hex 32
```

If OpenSSL is unavailable, use Python instead:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Set `CIVICPULSE_JWT_SECRET=<generated-secret>` in `backend/.env` before using authentication endpoints. The secret must contain at least 32 characters. Never commit `.env`, put real secrets in `.env.example`, or share generated secrets in logs or screenshots.

## Run locally

```bash
# Run from the repository root
docker compose up -d db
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

The triage endpoint runs a LangGraph workflow with intake validation, evidence/location-check placeholders, an optional tool-calling model advisor, explainable priority scoring, department recommendation and a human-review gate.

## Agent configuration

The model advisor is disabled by default. To enable it, configure an OpenAI-compatible chat-completions endpoint in `.env`:

- `CIVICPULSE_LLM_PROVIDER=openai_compatible`
- `CIVICPULSE_LLM_API_KEY=...`
- `CIVICPULSE_LLM_MODEL=...`
- `CIVICPULSE_LLM_BASE_URL=...` (optional for providers using the standard OpenAI URL)

The advisor has only read-only policy tools. Its output is advisory and does not change the deterministic priority score, verify evidence, assign officers or create work orders. Use synthetic data until the team has approved provider privacy and data-handling settings.

## Agent safety boundary

The evidence and location tools currently return `not_configured`; they do not claim that evidence is authentic or that a location is verified. As a result, triage requests route to human review. The workflow does not create or assign work orders.

The initial priority weights are product assumptions for a prototype, not a validated municipal policy. Keep the rationale and score inputs auditable as the team evaluates them.

## Tests

```bash
uv run ruff check .
uv run pytest -q
```
