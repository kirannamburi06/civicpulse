# Dashboard workspace guidance

- Use React with TypeScript; keep API contracts in `src/types.ts`.
- Keep API calls in `src/api.ts`, not inside presentation components.
- Use synthetic demo data until authentication and API access controls are implemented.
- Never expose citizen names, phone numbers, account identifiers or precise private addresses in aggregate views.
- Do not add officer actions that mutate work orders until backend authorization and audit logging are available.
- Keep UI status labels aligned with backend and Jira workflow terminology.