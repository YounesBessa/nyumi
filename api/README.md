# Nyumi – API

The GraphQL backend for **Nyumi**, a mobile app that helps people reduce smoking and walk more. It was a **school group project** (2022). This repository is my fork of the team repo [`needforschool/nyumi-api`](https://github.com/needforschool/nyumi-api). The mobile client is in [`nyumi-client`](https://github.com/YounesBessa/nyumi-client).

## Features

- **Users**: register, log in (JWT), get the current user, update their first name, set daily goals (`updateUserGoals`) and delete the account.
- **Password recovery**: `recoverUser` emails a code with Nodemailer, and `updateUserPassword` checks the code and sets a new password (passwords are hashed with bcryptjs).
- **Statistics**: `addSmoke` logs a cigarette, `addWalk(amount)` logs steps, and `getAllSmoke` / `getAllWalk` return the history.
- Input validation and authenticated resolvers (the `Authorization` header is checked in `checkAuth`).

## Stack

Node.js 22.15+ · TypeScript 5 · Fastify 5 · Apollo Server 5 (GraphQL, `@as-integrations/fastify`) · MongoDB / Mongoose 9 · Nodemailer · dotenv-flow

The GraphQL endpoint is `POST /graphql`. Apollo Server 4+ enables CSRF prevention: `GET` queries must send a `Content-Type: application/json` (or `apollo-require-preflight`) header, which Apollo Client does by default.

## Getting started

```bash
yarn install
cp .env.example .env    # then fill in MongoDB, SECRET_KEY and SMTP settings
yarn build && yarn start   # compiles to ./dist and runs it (PORT, default 8000)
```

`yarn dev` runs the TypeScript sources directly with `tsx watch` (restarts on changes). `yarn lint` runs ESLint (flat config in `eslint.config.mjs`) with Prettier.

Environment variables are listed in [`.env.example`](.env.example):

- `MONGODB_*` are assembled into the connection string.
- `SECRET_KEY` signs JWTs. Always set it: the code falls back to a hard-coded default.
- `MAIL_*` configures the SMTP account used for recovery emails.

Requirements: Node.js 22.15 or newer (current LTS; tested with Node 24), Yarn 1 and MongoDB (tested with MongoDB 8).

Dependencies were upgraded to their latest versions in December 2026 (Node 24, Yarn 1): `yarn install --frozen-lockfile`, `tsc --noEmit` and `yarn lint` pass, and `yarn audit` (and `npm audit` on a generated lockfile) report 0 vulnerabilities. `package.json` pins `@graphql-tools/utils` to a patched 12.x release through `resolutions`, because `@apollo/server` 5.5 still allows only vulnerable versions (GHSA-c4qx-w738-7hr3).

## My contributions

The API was mostly written by Antoine Kingue and Jérémy. My work (merged through PR #6, `younesbessa/goals-update`) is 3 commits from 10–11 March 2022:

- Added the `goals` object (daily `step` and `smoke` targets) to the `User` Mongoose model.
- Added the goals types to the GraphQL schema and a first version of the user-goals update resolver. Antoine later refined it into `updateUserGoals`.
- Simplified and restyled the "change password" email template.

My main contribution to Nyumi is on the client side; see [`nyumi-client`](https://github.com/YounesBessa/nyumi-client).
