# Nyumi

A mobile app (French UI) that helps you smoke less and walk more: log each cigarette and your steps, set daily goals and follow your progress on charts.

**Live demo:** https://nyumi.demo.younesbessa.com (demo account in “Run it locally”, data resets nightly)

![Screenshot](docs/screenshots/main.png)

> School project (NFactory, 2022), team of 4 — my role: set up the Ionic/Capacitor client and built most of its screens (sign-in, sign-up, password recovery, goals, red theme, share button), plus the goals model on the API.

## Features
- Log a cigarette in one tap and see today's count against your daily maximum.
- Count steps: synced from Apple Health / Health Connect on a phone, or added by hand.
- Statistics per day over 7, 14 or 28 days, with your goal line, weekly average and trend.
- Set daily goals (max cigarettes, min steps) and share your day on X/Twitter.
- Accounts with password recovery by e-mailed code, and light, dark or red theme.

## Tech stack
**Ionic React 9 · React 19 · Capacitor 9 · Apollo Client 4 · Chart.js · Node 24 · Fastify 5 · Apollo Server 5 (GraphQL) · MongoDB 8 / Mongoose 9 · TypeScript**

## Run it locally
```bash
docker compose -f compose.demo.yaml up -d --build
```
Open http://localhost:4121 and sign in with the demo account **demo@example.com / demo-password** (six weeks of sample data). The API runs on http://localhost:4120/graphql.

Without Docker: see [api/README.md](api/README.md) and [client/README.md](client/README.md) (`yarn dev` and `npm run dev`).

## How it works
```
 Ionic app (web / iOS / Android) ──GraphQL──▶ Fastify + Apollo Server ──▶ MongoDB
   Apple Health / Health Connect ─┘ (steps)     JWT auth, rate limiting
```
The app talks to one GraphQL endpoint (`/graphql`) with a JWT (`Authorization: Mskn <token>`). Every cigarette and walk is stored with its date; the app groups them per day to draw charts and compare with your goals. On a phone, steps counted by the health app since midnight are added automatically.

<details><summary>Project structure</summary>

```
api/                 GraphQL API (Fastify, Apollo Server, Mongoose)
  src/graphql/       schema and resolvers (users, statistics)
  src/scripts/seed.ts  demo account + six weeks of data (--reset wipes first)
  test/              Vitest: unit tests + GraphQL tests against MongoDB
client/              Ionic React app (Vite), android/ and ios/ Capacitor projects
  src/screens/       Home, Statistic (smoke, step), Goal, Account, Auth
docs/screenshots/    README images
compose.demo.yaml    MongoDB + API + web build (nginx)
```
</details>

<details><summary>Configuration</summary>

API (`api/.env.example`):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (or the `MONGODB_*` parts) |
| `SECRET_KEY` | Signs JWTs; required (16+ chars) in production |
| `CORS_ORIGINS` | Comma-separated allowed browser origins |
| `APP_DEMO` | `1`: no e-mails sent, demo account cannot be deleted |
| `DEMO_EMAIL` / `DEMO_PASSWORD` | Demo account created by the seed |
| `TRUST_PROXY` | `1` behind a reverse proxy (real client IP for rate limiting) |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_USER` / `MAIL_PASS` / `MAIL_FROM` | SMTP for recovery codes (logged only when empty) |

Client (build time, `client/.env.example`): `VITE_API_URL` (API base URL), `VITE_DEMO=1` (shows the demo account on the sign-in screen).

Compose (`.env.example`): `SECRET_KEY`, `PUBLIC_API_URL`, `CORS_ORIGINS`, `API_PORT`, `WEB_PORT`. Nightly reset: `docker compose -f compose.demo.yaml exec api node dist/scripts/seed.js --reset`.
</details>

## Notes
- The step sync needs a real phone with Apple Health or Health Connect; the web version uses manual entry.
- `@ionic/react-router` 9 still requires React Router 6, which has open advisories with no patched 6.x release (open redirects through user-controlled links, SSR, ReDoS in route matching). The app only navigates to fixed routes; upgrade when Ionic supports React Router 7+.

## Team & credits
Built by Antoine Kingue ([@AntoineKM](https://github.com/AntoineKM)), Jérémy, m02xime and Younès Bessa ([@YounesBessa](https://github.com/YounesBessa)). Original repositories: [needforschool/nyumi-api](https://github.com/needforschool/nyumi-api) and [needforschool/nyumi-client](https://github.com/needforschool/nyumi-client); this repository merges both histories into `api/` and `client/`.
