# Nyumi – API

The GraphQL backend for **Nyumi**, a mobile app that helps people reduce smoking and walk more. It was a **school group project** (2022). This repository is my fork of the team repo [`needforschool/nyumi-api`](https://github.com/needforschool/nyumi-api). The mobile client is in [`nyumi-client`](https://github.com/YounesBessa/nyumi-client).

> `master` contains the API up to the "final rush" merge. The `dev` branch has a few later additions: user goals (`updateUserGoals`), account deletion and CORS tweaks.

## Features

- **Users**: register, log in (JWT), get the current user and update their first name.
- **Password recovery**: `recoverUser` emails a code with Nodemailer, and `updateUserPassword` checks the code and sets a new password (passwords are hashed with bcryptjs).
- **Statistics**: `addSmoke` logs a cigarette, `addWalk(amount)` logs steps, and `getAllSmoke` / `getAllWalk` return the history.
- Input validation and authenticated resolvers (the `Authorization` header is checked in `checkAuth`).

## Stack

Node.js · TypeScript · Fastify 3 · Apollo Server 3 (GraphQL) · MongoDB / Mongoose 6 · Nodemailer · dotenv-flow

## Getting started

```bash
yarn install
cp .env.example .env    # then fill in MongoDB, SECRET_KEY and SMTP settings
yarn build && yarn start   # compiles to ./dist and runs it (PORT, default 8000)
```

`yarn dev` runs `nodemon --exec ts-node`, but `ts-node` is not listed in the dependencies. Install it first with `yarn add -D ts-node` (or globally).

Environment variables are listed in [`.env.example`](.env.example):

- `MONGODB_*` are assembled into the connection string.
- `SECRET_KEY` signs JWTs. Always set it: the code falls back to a hard-coded default.
- `MAIL_*` configures the SMTP account used for recovery emails.

Checked in November 2026 with Node 24 and Yarn 1: `yarn install --frozen-lockfile` and `tsc --noEmit` pass on both `master` and `dev`.

## My contributions

The API was mostly written by Antoine Kingue and Jérémy. I have no commits on `master`. My work is on the `dev` branch (merged through PR #6, `younesbessa/goals-update`), with 3 commits from 10–11 March 2022:

- Added the `goals` object (daily `step` and `smoke` targets) to the `User` Mongoose model.
- Added the goals types to the GraphQL schema and a first version of the user-goals update resolver. Antoine later refined it into `updateUserGoals`.
- Simplified and restyled the "change password" email template.

My main contribution to Nyumi is on the client side; see [`nyumi-client`](https://github.com/YounesBessa/nyumi-client).
