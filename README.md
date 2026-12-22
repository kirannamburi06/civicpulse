# CivicPulse

**Agentic AI-based civic issue detection, prioritization and resolution management platform.**

CivicPulse helps citizens report civic issues, helps verify and prioritize reports, and gives officers a workflow to manage work orders and document resolutions.

## Repository structure

```text
civicpulse/
├── mobile/       # React Native + Expo citizen app
├── backend/      # FastAPI application and agent workflows
├── dashboard/    # React + Tailwind officer/admin portal
├── docs/         # Architecture, API contracts and engineering docs
└── .github/      # Pull request templates and CI workflows
```

## Technology

- **Mobile:** React Native, Expo, TypeScript
- **Backend:** Python, FastAPI, SQLAlchemy
- **Database:** PostgreSQL + PostGIS
- **Officer portal:** React + TypeScript + Tailwind CSS
- **AI workflows:** LangGraph / controlled tool calling
- **Computer vision:** pretrained vision models
- **Evidence storage:** S3-compatible object storage
- **Engineering:** Jira, GitHub Pull Requests and automated checks

## Local development

Project-specific setup instructions will live in each application directory once its initial implementation is added:

- [Mobile app](mobile/README.md)
- [Backend](backend/README.md)
- [Officer dashboard](dashboard/README.md)
- [Engineering documentation](docs/README.md)

## Engineering workflow

1. Every change must be linked to a Jira story or task in the `SCRUM` project.
2. Create a branch from the latest `main` using `feature/SCRUM-123-short-description`, `fix/SCRUM-123-short-description`, or `docs/SCRUM-123-short-description`.
3. Open a Pull Request to `main`; do not push feature work directly to `main`.
4. Include tests and evidence in the PR, and request at least one review.
5. Resolve review conversations and pass required checks before merge.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the detailed workflow.

## Project tracking

Jira: https://kirannamburi.atlassian.net/jira/software/projects/SCRUM/boards

## Security

Never commit API keys, access tokens, passwords, signing keys, production data or citizen personal information. Use local environment files and deployment secrets.