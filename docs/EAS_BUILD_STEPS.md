# EAS Build Steps

## One-time setup

1. Open a terminal in this project folder.
2. Run `npx eas login` if you are not already logged in.
3. Run `npx eas build -p android --profile preview`.
4. When EAS asks about Android credentials or keystore generation, allow it.
5. Wait for the preview APK build to finish.

## After the first interactive build

These commands should work more smoothly afterward:

```bash
npm run build:android:preview
npm run build:android:production
```

## Production release flow

1. Replace temporary branding assets with final artwork.
2. Increment app version in `app.json`.
3. Run `npm run build:android:production`.
4. Download the generated `.aab` file from Expo.
5. Upload it to Google Play internal testing first.
6. Install the Play-delivered build and test it on a real Android device.
7. Promote to production after verification.

## If a build fails

- Re-run with `--clear-cache` if the failure looks cache-related.
- Check Expo build logs for asset path, dependency, or credential errors.
- Confirm `app.json`, `eas.json`, and assets are present in the repo.
