# CivicPulse Officer Dashboard

React, TypeScript, Vite and Tailwind CSS operations portal.

## Requirements

- Node.js 22.13 or newer.
- npm 10 or newer.

## Run locally

```bash
cd dashboard
cp .env.example .env
npm install
npm run dev
```

The Vite development server runs at http://localhost:5173 and proxies `/api/*` to the FastAPI backend at http://127.0.0.1:8000.

After the first `npm install`, commit the generated `package-lock.json` for reproducible installs.

## Starter scope

- Operations overview with clearly labelled synthetic demo metrics.
- Priority queue with basic filters.
- Status and department display.
- Backend health indicator.

## Not implemented yet

Authentication and role-based authorization, live issue APIs, maps/hotspots, officer assignment, work-order lifecycle, resolution evidence and analytics are reserved for their Jira stories. No real municipal or citizen data is displayed.
