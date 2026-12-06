# Nyumi – API

GraphQL backend of [Nyumi](../README.md): accounts, goals, cigarettes and steps. Node 24 · Fastify 5 · Apollo Server 5 · Mongoose 9 · TypeScript.

## Development

```bash
yarn install
cp .env.example .env      # MongoDB URI, SECRET_KEY, optional SMTP
yarn seed                 # demo account demo@example.com / demo-password (yarn reset: wipe + reseed)
yarn dev                  # tsx watch, http://localhost:8000/graphql
```

| Script | |
| --- | --- |
| `yarn build` / `yarn start` | compile to `dist/` and run it |
| `yarn typecheck` / `yarn lint` | `tsc --noEmit`, ESLint + Prettier |
| `yarn test` | Vitest; the GraphQL tests run when `MONGODB_TEST_URI` is set (the database is wiped), e.g. `MONGODB_TEST_URI=mongodb://localhost:27017/nyumi-test yarn test` |
| `yarn seed:prod` / `yarn reset:prod` | same as seed/reset with the compiled code (Docker image) |

`GET /health` reports the database state. The Docker image (`Dockerfile`) creates the demo account on start when `SEED_DEMO=1`.

## API

- Queries: `getCurrentUser`, `getAllSmoke(days)`, `getAllWalk(days)` (`days` = last N days, today included).
- Mutations: `register`, `login`, `updateUser(firstname)`, `updateUserGoals(goals: {step, smoke})`, `deleteUser`, `recoverUser(email)`, `updateUserPassword(email, code, password, confirmPassword)`, `addSmoke`, `addWalk(amount)` (both return today's total).
- Authentication: `Authorization: Mskn <jwt>` (30-day tokens, regenerated when the profile or goals change).
- Errors carry `extensions.code` (`BAD_USER_INPUT`, `UNAUTHENTICATED`, `FORBIDDEN`, `TOO_MANY_REQUESTS`); input errors list fields in `extensions.errors`.

Security: bcrypt password hashes; login, register and recovery are rate-limited per IP (and per e-mail for login); the same answer is given for unknown e-mails; recovery codes are 6 random digits, stored as SHA-256 hashes, valid 30 minutes and 5 attempts; in demo mode (`APP_DEMO=1`) no e-mail is sent and the demo account cannot be deleted.

## My contributions

The API was mostly written by Antoine Kingue and Jérémy. My work (merged through PR #6, `younesbessa/goals-update`) is 3 commits from 10–11 March 2022:

- Added the `goals` object (daily `step` and `smoke` targets) to the `User` Mongoose model.
- Added the goals types to the GraphQL schema and a first version of the user-goals update resolver. Antoine later refined it into `updateUserGoals`.
- Simplified and restyled the "change password" email template.

My main contribution to Nyumi is on the client side; see [`client/`](../client/README.md).
