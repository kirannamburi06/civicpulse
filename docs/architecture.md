# CivicPulse architecture

## Architectural style

CivicPulse starts as a **modular monolith**. The mobile client and officer dashboard are separate frontends; backend capabilities live in one FastAPI application with clearly separated modules. Do not split services until scale, ownership or deployment needs justify the operational overhead.

## Context

```text
Citizen (Android-first)             Officer / Admin
        |                                  |
        v                                  v
 React Native + Expo                  React + Vite
        |                                  |
        +--------------- HTTPS ------------+
                         |
                         v
                    FastAPI API
                         |
          +--------------+------------------+
          |              |                  |
          v              v                  v
     Complaint       LangGraph           Work-order
      domain         workflows            domain
          |              |
          v              v
   PostgreSQL /      Read-only tools
      PostGIS       + optional LLM advisor
          |
          v
  Evidence metadata / object-storage references
```

## Workspace ownership

- `mobile/`: citizen-facing app, user-initiated location and evidence flows, nearby reports and status tracking.
- `dashboard/`: officer/admin queue, jurisdiction filters, work-order lifecycle and resolution review.
- `backend/`: authentication, complaint APIs, geospatial queries, evidence, prioritization, routing, work orders and notifications.
- `docs/`: contracts, architecture decisions, threat models and runbooks.

## Backend module boundaries

- `api/`: HTTP routes and request/response schemas only.
- `schemas/`: Pydantic contracts for external data.
- `core/`: application settings and cross-cutting configuration.
- `db/`: SQLAlchemy sessions, models and migrations.
- `agents/`: LangGraph workflow state, nodes and tools.
- Future `services/`: domain operations shared by routes and workflows.

Keep business rules out of frontend components and avoid putting persistence logic inside LangGraph nodes.

## Triage workflow

1. Validate intake fields at the API boundary.
2. Inspect evidence and location through registered tools.
3. Run optional model advisory using only configured read-only tools.
4. Calculate an explainable deterministic priority score.
5. Recommend a department using configurable category rules.
6. Route unverified or high-risk cases to human review.
7. Only a separate authorized backend operation may create a work order.

The optional model advisory is not authoritative. It cannot verify evidence, override deterministic policy, assign officers or create/close work orders.

## Data and privacy boundaries

- Keep original evidence bytes in object storage; store references and verification metadata in PostgreSQL.
- Preserve original citizen evidence separately from derived images, external imagery and resolution evidence.
- Treat unavailable metadata or imagery as inconclusive, not evidence of fraud.
- Use a one-time location snapshot; do not introduce continuous background tracking without a product and privacy review.
- Use synthetic data in development and demos.
- Do not send exact citizen coordinates, contact details or evidence files to an LLM provider in the starter workflow.

## Local services

A local PostGIS service is available through the root `compose.yaml`:

```bash
docker compose up -d db
```

The development credentials in that compose file are local-only. Never reuse them in shared or production environments.
