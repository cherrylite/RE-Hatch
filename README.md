# Odia Calculator

A simple bilingual Odia and English calculator app for Android, built with Expo and React Native.

## Features

- Basic arithmetic: addition, subtraction, multiplication, and division
- Clear and backspace actions
- English and Odia interface toggle
- Recent local history with tap-to-reuse
- Offline-first design with no login, ads, or cloud sync

## Run locally

```bash
npm install
npm run start
```

For Android:

```bash
npm run android
```

## Tests

```bash
npm test
```

## Android release flow

```bash
npx eas login
npx eas init
npx eas build -p android --profile preview
npm run build:android:preview
npm run build:android:production
```

Before the first production build:

- Replace the placeholder files in `assets/`
- Update store copy and privacy policy in `docs/`
- Increment `version` and `android.versionCode`
- If EAS asks to generate the Android keystore, allow it once in the interactive prompt

## Project docs

- [docs/GOOGLE_PLAY_RELEASE_CHECKLIST.md](./docs/GOOGLE_PLAY_RELEASE_CHECKLIST.md)
- [docs/PRIVACY_POLICY.md](./docs/PRIVACY_POLICY.md)
- [docs/STORE_LISTING_COPY.md](./docs/STORE_LISTING_COPY.md)
- [docs/PLAY_CONSOLE_FIELDS.md](./docs/PLAY_CONSOLE_FIELDS.md)
- [docs/EAS_BUILD_STEPS.md](./docs/EAS_BUILD_STEPS.md)
- [docs/SCREENSHOT_PLAN.md](./docs/SCREENSHOT_PLAN.md)
- [docs/BRANDING_GUIDE.md](./docs/BRANDING_GUIDE.md)
