# Nyumi – client

Nyumi is a mobile app that helps people cut down on smoking and move more. You log each cigarette and set daily goals for steps and cigarettes. The app then shows your progress. It was a **school group project** (2022) built by a team of four. This repository is my fork of the team repo [`needforschool/nyumi-client`](https://github.com/needforschool/nyumi-client).

The matching backend is in [`nyumi-api`](https://github.com/YounesBessa/nyumi-api).

## Features

- **Authentication**: sign up, sign in, and password recovery with a code sent by email (recovery → code → new password). The JWT is stored in `localStorage` and sent to the API.
- **Home**: a button to log a cigarette, plus today's step count read from Apple Health / Google Health Connect through `@awesome-cordova-plugins/health` (on a device only).
- **Goals**: set a daily target for steps and for cigarettes.
- **Statistics**:
  - Cigarettes: a bar chart (Chart.js) of cigarettes per day, with a "share on Twitter" button.
  - Steps: a 7-day bar chart. *It still shows placeholder data and is not wired to the health plugin.*
- **Account**: change your first name, delete your account, and pick a theme (light, dark or red).
- The UI is in French.

## Stack

Ionic React 9 · React 19 · React Router 6 · TypeScript 5 · Vite 8 · Capacitor 9 (iOS and Android) · styled-components 6 · Apollo Client 4 (GraphQL) · Chart.js 4 / react-chartjs-2

## Getting started

Requires Node 24 or later (Capacitor 9 needs it) and npm.

```bash
npm install
cp .env.example .env.local   # then edit VITE_API_URL if needed
npm run dev                  # Vite dev server (http://localhost:5173, or pass --port)
npm run build                # type-check, then production build in ./dist
npm run preview              # serve the production build locally
npm run typecheck            # tsc --noEmit
npm run lint                 # ESLint (flat config in eslint.config.js) + Prettier
```

### Environment variables

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the [nyumi-api](https://github.com/YounesBessa/nyumi-api) server. The client appends `/graphql`. Defaults to `http://localhost:5000`. nyumi-api listens on `PORT` (8000 by default), so either set this to `http://localhost:8000` or start the API with `PORT=5000`. |

Vite only exposes variables that start with `VITE_`, and it reads them at build time. The variable used to be called `REACT_APP_API_URL` (Create React App); rename it in any existing `.env*` file.

### Native apps (Capacitor)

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

### Upgrade notes (December 2026)

The project moved from Create React App + Ionic 6 + Capacitor 3 + React 17 to Vite + Ionic 9 + Capacitor 9 + React 19. The UI, routes and API calls are unchanged. Main changes:

- **Build**: Create React App was replaced by Vite. `index.html` is now at the project root, and the build output goes to `dist/` (Capacitor's `webDir`). The unused Workbox service worker was dropped; `serviceWorkerRegistration.unregister()` is still called.
- **Routing**: React Router 5 became 6, the version that `@ionic/react-router` 9 supports. Routes use `element`, navigation uses `useNavigate()`, and each private screen is wrapped in `PrivateProvider`.
- **GraphQL**: `apollo-client` 2 and `@apollo/react-hooks` were replaced by `@apollo/client` 4. The endpoint, the `Authorization: Mskn <token>` header, the queries and the error handling are the same.
- **styled-components 6**: nested pseudo-selectors now use `&` (for example `&:hover`), and a `StyleSheetManager` keeps the v5 rule for which props reach the DOM.
- **React 19**: `iconsax-react` sets its defaults through `defaultProps`, which React 19 ignores. The icons now go through `src/components/Icon`, which passes those defaults explicitly.
- **Tooling**: TypeScript 5.9, ESLint 10 flat config (typescript-eslint, @eslint-react, Prettier 3), npm only (`yarn.lock` removed). `@ionic/lab` and the `dev --lab` mode were removed (the package is deprecated).
- **Security**: `npm audit` reports one remaining advisory group, for `react-router` / `react-router-dom` 6. No patched 6.x exists, and `@ionic/react-router` 9 requires `>=6.4 <7`. The advisories are for server-side rendering, `redirect()` in data routers, and user-controlled `<Link>`/`navigate` targets. This client-only app uses none of these: it only navigates to fixed routes. `@capacitor/cli`'s `tar` dependency is pinned to the patched 8.x through `overrides`.

Checked in December 2026 with Node 24: `npm install`, `npm run typecheck`, `npm run lint` (warnings only) and `npm run build` all pass, and the dev server loads the app.

## My contributions

The team had four members: Antoine Kingue, Jérémy, m02xime and me. I made 28 non-merge commits (about 1.2k lines added, excluding the generated starter and lock files). My work was mainly UI screens:

- **Initial client setup**: generated the Ionic React + Capacitor project (iOS and Android shells).
- **Auth screens**: sign-up and sign-in screens, the auth layout, and the form-field component (structure and styling).
- **Password recovery flow**: the recovery, code-entry and change-password screens, the `recoverUser` mutation, and the route constants for the flow.
- **Goals screen**: restructured and restyled it, and added the `updateUserGoals` mutation so goals are saved to the API.
- **Red theme**: added a third theme and made it selectable from the Account screen.
- **Twitter share**: a button on the smoking statistics screen that tweets your daily cigarette count.

The other team members built the backend, the Apollo/auth plumbing, the home screen, the charts and the overall architecture.
