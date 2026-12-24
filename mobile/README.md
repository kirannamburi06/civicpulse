# CivicPulse Mobile

Android-first citizen application built with React Native, Expo SDK 58 and TypeScript.

## Requirements

- Node.js 22.13 or newer (Node 22 LTS is recommended).
- npm 10 or newer.
- Expo Go compatible with SDK 58 for the initial UI, or an Android development build.

## Run locally

```bash
cd mobile
cp .env.example .env
npm install
npm run start
```

For Android:

```bash
npm run android
```

After the first `npm install`, commit the generated `package-lock.json`. This makes dependency installation deterministic for the whole team and CI.

## Current starter scope

- Citizen feed shell backed by safe, static demo reports.
- Report-draft UI shell.
- Typed complaint domain model.
- Small API client and configurable backend URL.

## Not implemented yet

Authentication, camera/gallery capture, GPS permissions, uploads, maps, notifications, persistence, and real issue feed integration are intentionally left for their Jira stories. The report form does not submit a complaint yet.

## Device API URL

Set `EXPO_PUBLIC_API_URL` in `.env`.

- Android emulator: `http://10.0.2.2:8000/api/v1`
- Physical Android device: use your computer's LAN IP, e.g. `http://192.168.1.10:8000/api/v1`
- iOS simulator: `http://localhost:8000/api/v1`

Never put server secrets in `EXPO_PUBLIC_*` variables; Expo exposes them in the client bundle.
