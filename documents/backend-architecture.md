# Backend Architecture

The backend is a NestJS modular monolith organized by feature domain: each business capability has its own folder holding its module, controller, service, schemas and tests, while shared infrastructure (config, database, health) lives in small separate modules.

```
src/
  main.ts                     ← bootstrap: applies app.setup.ts, port
  app.setup.ts                ← global validation pipe and API prefix, shared with the tests
  app.module.ts               ← composes all modules, no logic of its own

  config/
    env.schema.ts             ← Zod schema that validates environment variables at startup
    app.config.ts             ← typed app settings (port, environment)
    database.config.ts        ← typed database settings (DATABASE_URL)
    auth.config.ts            ← typed JWT settings (secret, token lifetimes)
    ai.config.ts              ← typed AI settings (AI_MODEL, provider key)

  prisma/
    prisma.module.ts          ← global database module
    prisma.service.ts         ← Prisma client with the PostgreSQL adapter

  health/
    health.module.ts
    health.controller.ts      ← GET /health, checks the database

  common/
    filters/
      http-exception.filter.ts  ← one global error response shape
    utils/
      dates.ts                  ← today in a time zone, YYYY-MM-DD formatting

  auth/
    auth.module.ts
    auth.controller.ts        ← POST /api/sign-up, /api/sign-in, /api/refresh-token
    auth.service.ts           ← sign up (bcrypt hash), sign in (bcrypt compare)
    tokens.service.ts         ← issue JWT access + refresh tokens, rotate, revoke a family
    jwt-auth.guard.ts         ← global guard: Bearer access token on every non-@Public() route
    public.decorator.ts       ← @Public() opens a route
    current-user.decorator.ts ← @CurrentUser() reads the signed-in user
    auth.schemas.ts           ← Zod: signUpSchema, signInSchema, refreshTokenSchema

  users/
    users.module.ts
    users.controller.ts       ← GET /api/me, PATCH /api/me; later settings
    users.service.ts          ← read and update profile; later settings, soft delete
    users.schemas.ts          ← Zod: updateProfileSchema; later updateSettingsSchema
    users.constants.ts        ← life expectancy (72), awake hours a day (16), age limits
    users.helpers.ts          ← remainingAwakeHours: awake hours left until age 72 or the age target

  apps/
    apps.module.ts
    apps.controller.ts        ← POST /api/apps; later update a limit or turn an app on and off
    apps.service.ts           ← add apps in bulk, skipping ones the user has
    apps.schemas.ts           ← Zod: createAppsSchema; later updateAppSchema
    apps.constants.ts         ← package name pattern, label, limit and list bounds

  app-usage/
    app-usage.module.ts
    app-usage.controller.ts   ← usage stats sent from the Android usage module
    app-usage.service.ts      ← store usage, compare against limits
    app-usage.schemas.ts      ← Zod: recordUsageSchema
    app-usage.service.spec.ts

  routines/
    routines.module.ts
    routines.controller.ts    ← routine templates
    routines.service.ts       ← create, update and order routines
    routines.schemas.ts       ← Zod: createRoutineSchema, updateRoutineSchema
    routines.service.spec.ts

  activities/
    activities.module.ts
    activities.controller.ts  ← planned and done activities, ticks
    activities.service.ts     ← create activities, tick, apply the data priority rule
    activities.schemas.ts     ← Zod: createActivitySchema, tickActivitySchema
    activities.service.spec.ts

  days/
    days.module.ts
    days.controller.ts        ← today and history, mood and journal
    days.service.ts           ← day summary, streak and freeze rules
    days.scheduler.ts         ← midnight day close per user time zone
    days.schemas.ts           ← Zod: checkInSchema
    days.service.spec.ts

  ai/
    ai.module.ts
    ai.service.ts             ← transcript to structured activities, ticks, mood and journal
    ai.schemas.ts             ← Zod: structured output schemas
    ai-calls.repository.ts    ← log each call (model, tokens, cost, latency)
    ai.service.spec.ts
```

## Tests

Tests live in `backend/test/`, apart from the feature code.

```
test/
  unit/                       ← mirrors src/, mocked Prisma, no database: npm test
    auth/auth.schemas.spec.ts
    auth/auth.service.spec.ts
    auth/tokens.service.spec.ts
    auth/jwt-auth.guard.spec.ts
    users/users.helpers.spec.ts
    users/users.schemas.spec.ts
    users/users.service.spec.ts
    apps/apps.schemas.spec.ts
    apps/apps.service.spec.ts
  integration/                ← full app over HTTP against luang_test: npm run test:int
    auth/sign-up.int-spec.ts
    auth/sign-in.int-spec.ts
    auth/refresh-token.int-spec.ts
    users/me.int-spec.ts
    users/update-profile.int-spec.ts
    apps/create-apps.int-spec.ts
  helpers/                    ← test app factory, test database setup and reset
```

Integration tests use the `luang_test` database on the same server as `DATABASE_URL`. They create it and apply migrations on first run, and refuse to run against any other database.

## Auth tokens

- Access token: JWT (HS256, `JWT_ACCESS_SECRET`), 15 minutes, sent as `Authorization: Bearer`. Stateless: the guard checks the signature and loads the user.
- Refresh token: 32 random bytes, 30 days, stored as SHA-256 in `refresh_tokens`. Each use marks it used and issues a new one in the same family.
- A used refresh token coming back means it was copied: its whole family is revoked and that device must sign in again. Other devices keep their own families.
- The mobile app must refresh one request at a time: two refreshes with the same token can be treated as reuse and sign the device out.

## Profile

- `PATCH /api/me` takes any of `name`, `dateOfBirth` (`YYYY-MM-DD`, age 13 to 120) and `gender` (`MALE`, `FEMALE` or `null`). Only fields that are sent change; an empty body writes nothing. Other fields, such as `email`, are dropped.
- The user comes from the access token, never from the URL, so nobody can change another user's profile.
- Remaining hours are not stored. `GET` and `PATCH /api/me` calculate them on each request from the birth date, the user's time zone and `settings.age_target` (default 72), so they shrink every day without a job.

## Limited apps

- `POST /api/apps` takes `{ apps: [{ packageName, label, limitMinutes }] }`: 1 to 50 apps, no `packageName` twice, a limit of 1 to 1440 minutes. The onboarding screen and the "Tambah app" button in settings both use it, and send only apps the user doesn't have yet.
- Every new app is saved as active, all in one `INSERT ... ON CONFLICT DO NOTHING`. An app the user already has is skipped and keeps its limit; changing a limit or turning an app off belongs to a separate update endpoint. The response lists only the apps that were inserted.
- Apps are never deleted, only turned off, so the unique `(user_id, package_name)` key needs no `deleted_at` filter.
