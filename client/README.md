# Nyumi – client

Ionic React app of [Nyumi](../README.md) (web, iOS and Android through Capacitor). Ionic 9 · React 19 · React Router 6 · Vite · Apollo Client 4 · Chart.js · styled-components. The UI is in French.

## Development

Requires Node 24.

```bash
npm install
cp .env.example .env.local   # VITE_API_URL=http://localhost:8000 (the API, see ../api)
npm run dev                  # http://localhost:5173
```

| Script | |
| --- | --- |
| `npm run build` | type-check, then production build in `dist/` (static, ready for any static host; `public/_redirects` handles SPA routes) |
| `npm run typecheck` / `npm run lint` | `tsc --noEmit`, ESLint + Prettier |
| `npm test` | Vitest (statistics helpers, token parsing, API error mapping) |

Build-time variables: `VITE_API_URL` (API base URL, `/graphql` is appended) and `VITE_DEMO=1` (shows the demo account on the sign-in screen). The `Dockerfile` builds the web app and serves it with nginx.

## Screens

Sign-in / sign-up, password recovery (e-mail → 6-digit code + new password), home (today's cigarettes and steps against the goals, last-7-days summary), statistics for cigarettes and steps (7/14/28 days, goal line), goals, account (first name, theme, log out, delete account).

## Native apps (Capacitor)

The `android/` and `ios/` projects were regenerated with Capacitor 9 (`npx cap add android` / `npx cap add ios`). The iOS project uses Swift Package Manager, so CocoaPods is not needed. The HealthKit setup was carried over: the usage descriptions in `Info.plist`, `App.entitlements`, the linked `HealthKit.framework` and the development team. The Android project declares the Health Connect `READ_STEPS` permission.

```bash
npm run build
npx cap sync            # copy ./dist and update the native plugins
npx cap open android    # Android Studio (Android SDK, JDK 21)
npx cap open ios        # Xcode 16 or later (macOS only), iOS 16+ deployment target
```

The `dev:ios` and `dev:android` scripts start live reload through the Ionic CLI (`npm i -g @ionic/cli`).

If a native project ever gets out of sync, delete the folder, then run `npx cap add android` (or `ios`) and apply the HealthKit / Health Connect settings above again.

Step counts come from `cordova-plugin-health` 3, which uses Apple HealthKit on iOS and Google Health Connect on Android (Google Fit is no longer supported). On Android, the user needs the Health Connect app, and a store release needs a privacy policy (see the plugin's README).

React Router stays on 6.x: `@ionic/react-router` 9 requires `>=6.4 <7`, and npm audit reports advisories with no patched 6.x release (see the root README). `@capacitor/cli`'s `tar` dependency is pinned to the patched 8.x through `overrides`.

## My contributions

The team had four members: Antoine Kingue, Jérémy, m02xime and me. I made 28 non-merge commits (about 1.2k lines added, excluding the generated starter and lock files). My work was mainly UI screens:

- **Initial client setup**: generated the Ionic React + Capacitor project (iOS and Android shells).
- **Auth screens**: sign-up and sign-in screens, the auth layout, and the form-field component (structure and styling).
- **Password recovery flow**: the recovery, code-entry and change-password screens, the `recoverUser` mutation, and the route constants for the flow.
- **Goals screen**: restructured and restyled it, and added the `updateUserGoals` mutation so goals are saved to the API.
- **Red theme**: added a third theme and made it selectable from the Account screen.
- **Twitter share**: a button on the smoking statistics screen that tweets your daily cigarette count.

The other team members built the backend, the Apollo/auth plumbing, the home screen, the charts and the overall architecture.
