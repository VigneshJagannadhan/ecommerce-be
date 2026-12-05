# ecommerce_app_be

Backend API for an ecommerce app. Express 5 + TypeScript, Prisma 7 on Postgres (Neon), JWT auth.

## Requirements

- Node >= 22
- A Postgres database (Neon or any Postgres)

## Setup

```bash
npm install
cp .env.example .env   # fill in values
npm run prisma:migrate
npm run dev
```

## Environment variables

| Variable | Description |
| --- | --- |
| `NODE_ENV` | `development` or `production` |
| `PORT` | Server port (default 3000) |
| `DATABASE_URL` | Postgres connection string |
| `DATABASE_URL_UNPOOLED` | Direct (non-pooled) connection, used by `prisma migrate` |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `1h`) |
| `CORS_ORIGIN` | Comma-separated allowed browser origins (production only) |

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start with watch mode |
| `npm run build` | Generate Prisma client and compile to `dist/` |
| `npm start` | Run compiled server |
| `npm run typecheck` | Type check without emitting |
| `npm test` | Run tests (Vitest) |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Create/apply dev migrations |

## API

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | No | Health check |
| POST | `/api/auth/register` | No | Register a user |
| POST | `/api/auth/login` | No | Log in, returns a JWT |
| GET | `/api/users/me` | Bearer JWT | Current user profile |

`/api` is rate limited; `/api/auth` has a stricter limiter.

## Project structure

```
src/
  app.ts            Express app setup
  server.ts         Entry point
  config/env.ts     Env parsing/validation
  lib/              Errors, JWT, password, Prisma client
  middleware/       auth, error handler, rate limit, validation
  modules/          Feature modules (auth, users)
prisma/             Schema and migrations
tests/              Vitest + supertest
```

## Docs rules

Documentation conventions (README, CHANGELOG, code comments) are in [.claude/rules/docs.md](.claude/rules/docs.md). See [CHANGELOG.md](CHANGELOG.md) for history.
