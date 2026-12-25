# CivicPulse repository guidance

## Before changing code
- Read the workspace README and related Jira acceptance criteria.
- Keep changes scoped to one Jira issue and one focused pull request.
- Use Jira keys in branch names, commits and PR titles.

## Architecture
- Keep this a modular monolith for the prototype; do not introduce microservices without an architecture decision.
- Mobile and dashboard call FastAPI through typed API clients.
- Keep business rules in the backend, not in client UI code.
- Use PostgreSQL/PostGIS for durable complaint and geospatial data when persistence is implemented.

## Safety, privacy and auditability
- Use synthetic demo data only.
- Treat evidence verification outputs as probabilistic and record provenance, source and model versions.
- Missing metadata or unavailable external imagery means inconclusive, not fake.
- Never let an LLM bypass backend authorization, deterministic safety rules or human review.
- Do not automatically create or close work orders until explicit policy and authorization controls exist.
- Do not commit secrets, real evidence or personal data.

## Engineering
- Run the workspace's type checks and tests before opening a PR.
- Keep API contracts and docs updated when changing schemas.
- Prefer small, independently reviewable changes.
