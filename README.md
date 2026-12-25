# CivicPulse

**Agentic AI-based civic issue detection, prioritization and resolution management platform.**

CivicPulse helps citizens report civic issues, supports evidence-aware triage and prioritization, and gives officers a workflow to manage work orders and document resolutions.

## Monorepo structure

```text
civicpulse/
├── mobile/       # React Native + Expo citizen app
├── backend/      # FastAPI API + LangGraph civic-triage workflow
├── dashboard/    # React + Vite + Tailwind officer/admin portal
├── docs/         # Architecture, API contracts and engineering docs
└── .github/      # CI, Dependabot and pull request templates
```

## Technology

- **Citizen app:** React Native, Expo SDK 58, TypeScript
- **API:** Python 3.12+, FastAPI, Pydantic
- **Workflow orchestration:** LangGraph
- **Database foundation:** PostgreSQL + PostGIS, SQLAlchemy async, Alembic
- **Officer portal:** React, TypeScript, Vite and Tailwind CSS
- **Engineering:** Jira, GitHub Pull Requests and GitHub Actions

## Local development

Start each workspace in its own terminal.

### Backend

```bash
cd backend
cp .env.example .env
uv sync --all-groups
uv run uvicorn app.main:app --reload
```

API docs: http://127.0.0.1:8000/docs

### Mobile app

```bash
cd mobile
cp .env.example .env
npm install
npm run start
```

Use Node.js 22.13+ (Node 22 LTS recommended). After the first install in each Node workspace, commit the generated `package-lock.json`.

### Officer dashboard

```bash
cd dashboard
cp .env.example .env
npm install
npm run dev
```

Dashboard: http://localhost:5173

## Starter status and important boundaries

- Mobile and dashboard currently render synthetic demo data.
- The backend exposes a health endpoint and a complaint-triage endpoint.
- The LangGraph workflow has explicit evidence and location tool placeholders. Until real verification providers are implemented, the workflow returns `not_configured` and routes the complaint to human review.
- Priority scoring weights are initial product assumptions and require evaluation.
- No authentication, production evidence storage, real camera/GPS capture, external imagery checks, or work-order side effects are implemented in this bootstrap.
- Never use real citizen data in local development or demos.

## Engineering workflow

1. Jira is the source of truth. Every change must reference a Jira work item in the branch name, commit message and PR title.
2. Create a branch from latest `main`, e.g. `feature/SCRUM-123-short-description`.
3. Open a PR to `main`; direct pushes are blocked.
4. Include tests/evidence and request an independent review.
5. Resolve review conversations and pass required checks before squash merging.

See [CONTRIBUTING.md](CONTRIBUTING.md), [docs/engineering-workflow.md](docs/engineering-workflow.md), and each workspace's README.
