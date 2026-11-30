# Nyumi – client

Nyumi is a mobile app that helps people cut down on smoking and move more. You log each cigarette and set daily goals for steps and cigarettes. The app then shows your progress. It was a **school group project** (2022) built by a team of four. This repository is my fork of the team repo [`needforschool/nyumi-client`](https://github.com/needforschool/nyumi-client).

The matching backend is in [`nyumi-api`](https://github.com/YounesBessa/nyumi-api).

> **Branches.** `master` is an early snapshot from February 2022. It holds the Ionic starter in `client/` and a first NestJS microservice backend in `server/`, which the team later dropped for `nyumi-api`. **The finished app is on the `dev` branch**, with the code at the repository root. Everything below describes `dev`.

## Features (`dev` branch)

- **Authentication**: sign up, sign in, and password recovery with a code sent by email (recovery → code → new password). The JWT is stored in `localStorage` and sent to the API.
- **Home**: a button to log a cigarette, plus today's step count read from Apple Health / Google Fit through `@awesome-cordova-plugins/health` (on a device only).
- **Goals**: set a daily target for steps and for cigarettes.
- **Statistics**:
  - Cigarettes: a bar chart (Chart.js) of cigarettes per day, with a "share on Twitter" button.
  - Steps: a 7-day bar chart. *It still shows placeholder data and is not wired to the health plugin.*
- **Account**: change your first name, delete your account, and pick a theme (light, dark or red).
- The UI is in French.

## Stack

Ionic React 6 · React 17 · TypeScript · Capacitor 3 (iOS and Android) · styled-components · Apollo Client (GraphQL) · Chart.js / react-chartjs-2 · Create React App 5

## Getting started

```bash
git checkout dev
yarn install
# GraphQL API base URL (the client appends /graphql). It defaults to http://localhost:5000.
# nyumi-api listens on PORT (8000 by default), so either set this or start the API with PORT=5000.
echo "REACT_APP_API_URL=http://localhost:8000" > .env.local
yarn start          # web dev server
yarn build          # production build in ./build
```

To run on a device: `yarn build`, then `npx cap sync` and `npx cap open ios` (or `android`). The `dev:ios` and `dev:android` scripts start live reload through the Ionic CLI.

Checked in November 2026 with Node 24 and Yarn 1: `yarn install --frozen-lockfile`, `tsc --noEmit` and `yarn build` all pass on `dev`.

## My contributions

The team had four members: Antoine Kingue, Jérémy, m02xime and me. I made 28 non-merge commits on `dev` (about 1.2k lines added, excluding the generated starter and lock files). My work was mainly UI screens:

- **Initial client setup**: generated the Ionic React + Capacitor project (iOS and Android shells).
- **Auth screens**: sign-up and sign-in screens, the auth layout, and the form-field component (structure and styling).
- **Password recovery flow**: the recovery, code-entry and change-password screens, the `recoverUser` mutation, and the route constants for the flow.
- **Goals screen**: restructured and restyled it, and added the `updateUserGoals` mutation so goals are saved to the API.
- **Red theme**: added a third theme and made it selectable from the Account screen.
- **Twitter share**: a button on the smoking statistics screen that tweets your daily cigarette count.

The other team members built the backend, the Apollo/auth plumbing, the home screen, the charts and the overall architecture.
