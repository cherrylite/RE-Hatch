# Google Play Release Checklist

## 1. Final product checks

- Confirm all calculator flows work on a real Android device.
- Verify English and Odia labels fit on smaller screens.
- Confirm recent history saves and restores after restarting the app.
- Test divide-by-zero and invalid input states.

## 2. Branding updates

- Replace `assets/icon.png` with a final 1024x1024 app icon.
- Replace `assets/adaptive-icon.png` with a transparent foreground asset.
- Replace `assets/splash.png` with a production splash image.
- Capture at least 2 phone screenshots for the store listing.
- Create a feature graphic for Google Play.

## 3. Expo and EAS setup

- Run `npx eas login`.
- Run `npx eas init` and copy the generated project id into `app.json`.
- Run `npx eas build -p android --profile preview` once interactively so EAS can generate the Android keystore.
- Let EAS manage Android signing unless you already have your own keystore.
- Build an internal APK with `npm run build:android:preview`.
- Build the production AAB with `npm run build:android:production`.

## 4. Play Console setup

- Create the app in Google Play Console.
- Set default language and app category.
- Paste the finalized short and full descriptions from `docs/STORE_LISTING_COPY.md`.
- Upload the app icon, screenshots, and feature graphic.
- Provide contact email and app access details if requested.

## 5. Privacy and policy

- Host the privacy policy from `docs/PRIVACY_POLICY.md` on a public URL.
- Confirm the app does not collect, share, or sell user data.
- Complete the Data safety form as a no-data-collected app if that remains true at release time.
- Recheck policy answers if ads, analytics, login, or cloud sync are added later.

## 6. Release

- Increment `expo.version` and `android.versionCode`.
- Upload the production AAB to the internal testing track first.
- Install the Play-signed build from internal testing and smoke test it.
- Promote to production only after that test passes.
