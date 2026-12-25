# Mobile workspace guidance

- Use TypeScript and functional React components.
- Keep screens, feature logic, API access and shared UI components separated.
- Use `npx expo install <package>` for Expo SDK packages so compatible versions are selected.
- Do not add camera, location, notification or map libraries without checking SDK 58 compatibility.
- Never commit API secrets. Values prefixed with `EXPO_PUBLIC_` are public in the app bundle.
- Keep citizen location collection explicit and user initiated. Do not add continuous background tracking.
- Use synthetic demo data only.
- Do not claim a report has been submitted until the backend confirms it.
