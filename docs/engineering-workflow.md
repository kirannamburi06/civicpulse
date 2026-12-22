# Engineering workflow

## Jira is the source of truth

All planned work belongs in the CivicPulse Jira project:

https://kirannamburi.atlassian.net/jira/software/projects/SCRUM/boards

Use the Jira key in every Git branch, commit and pull request. This allows Jira's development panel to associate code activity with the work item once GitHub for Jira is connected.

## Branch naming

Create branches from the latest `main`:

- `feature/SCRUM-123-short-description`
- `fix/SCRUM-123-short-description`
- `docs/SCRUM-123-short-description`
- `test/SCRUM-123-short-description`

Example:

```bash
git switch main
git pull origin main
git switch -c feature/SCRUM-13-complaint-evidence-upload
```

## Commit messages

Include the Jira key in commit messages:

```text
SCRUM-13: Add complaint evidence upload
SCRUM-17: Add PostGIS nearby complaint query
```

## Pull request titles

Use:

```text
[SCRUM-13] Add complaint evidence upload
```

Fill out the PR template, link the Jira work item, and describe tests and screenshots. Do not use GitHub's `Closes` keyword for Jira work items; that keyword is intended to close GitHub Issues, not Jira issues.

## Review policy

- Every PR targeting `main` requires at least one approval.
- Authors must never approve their own PRs.
- Prefer a reviewer who did not implement the change.
- Reviewers check acceptance criteria, correctness, tests, security, privacy and maintainability.
- Backend schema, authentication, evidence integrity, priority scoring and authorization changes should receive an additional team-lead review.
- Resolve all review conversations before merge.
- New commits invalidate previous approvals under the active `protect-main` ruleset.
- Squash merge approved PRs into `main`.

## Team responsibilities

- Engineering Team Lead: architecture, sprint planning, cross-team integration, high-risk reviews and release coordination.
- Feature owner: implementation, tests, Jira updates and PR readiness.
- Peer reviewer: independent code review, test coverage and acceptance-criteria verification.

Rotate peer reviews so knowledge is shared across the team. Do not make one person the permanent reviewer for every PR.

## CI expectations

The repository CI workflow runs backend, mobile and dashboard checks when their respective project manifests exist. Keep dependency lockfiles committed. Add test, lint and type-check scripts to each app's manifest so CI can execute them.

After the first successful CI run, add the relevant jobs as required status checks in the `protect-main` ruleset.

## Definition of Done

A Jira story can move to Done only after acceptance criteria are met, relevant tests pass, an independent PR approval is recorded, review threads are resolved, CI passes and the change is merged to `main`.
