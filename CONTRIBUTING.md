# Contributing to CivicPulse

## Before starting

- Pick up an issue from the CivicPulse Jira project.
- Confirm scope and acceptance criteria with the issue owner.
- Do not begin work on an ambiguous or overlapping task without coordinating with the team.

## Branching

Always branch from the latest `main`.

Use one of these formats:

- `feature/SCRUM-123-short-description`
- `fix/SCRUM-123-short-description`
- `docs/SCRUM-123-short-description`
- `test/SCRUM-123-short-description`

Keep branches focused on one Jira issue or a tightly related change.

## Commits

Use clear, imperative commit messages. Include the Jira key where practical.

Examples:

- `feat(mobile): add complaint photo capture [SCRUM-13]`
- `fix(api): validate complaint coordinates [SCRUM-17]`
- `test(backend): cover duplicate report matching [SCRUM-22]`

## Pull requests

- Open a PR against `main`.
- Link the Jira issue in the PR title or description.
- Explain what changed and why.
- Include screenshots or recordings for UI changes.
- Add or update tests for behavior changes.
- Document API or schema changes.
- Request at least one teammate review.
- Do not approve your own PR.
- Address review feedback and resolve conversations before merge.
- Wait for required CI checks and approval before merging.

## Review expectations

Reviewers should check:

- Correctness against Jira acceptance criteria.
- Readability, maintainability and appropriate abstraction.
- Error handling, validation and security.
- Tests and regression risk.
- API compatibility and data migration impact.
- Privacy of citizen data and uploaded evidence.

Be specific and constructive. Distinguish blocking issues from suggestions.

## Definition of Done

A Jira story is Done only when:

1. Acceptance criteria are met.
2. Relevant tests pass.
3. Code is reviewed and approved.
4. Required CI checks pass.
5. Documentation is updated where needed.
6. The change is merged into `main` and the integrated flow is verified.

## Security and data handling

Never commit secrets, credentials, private citizen data, raw real-world complaint evidence or production database exports. Use synthetic data for development and demos.