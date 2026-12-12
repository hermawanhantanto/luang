# Backend Architecture

The backend is a NestJS modular monolith organized by feature domain: each business capability has its own folder holding its module, controller, service, schemas and tests, while shared infrastructure (config, database, health) lives in small separate modules.

```
src/
  main.ts                     ← bootstrap: global validation pipe, API prefix, port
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
    utils/                      ← small pure helpers (dates, time zones)

  auth/
    auth.module.ts
    auth.controller.ts        ← POST /auth/register, POST /auth/login, POST /auth/refresh
    auth.service.ts           ← hash password, check password, issue tokens
    auth.schemas.ts           ← Zod: registerSchema, loginSchema
    auth.service.spec.ts

  users/
    users.module.ts
    users.controller.ts       ← current user's profile and settings
    users.service.ts          ← update profile, update settings, soft delete
    users.schemas.ts          ← Zod: updateProfileSchema, updateSettingsSchema
    users.service.spec.ts

  apps/
    apps.module.ts
    apps.controller.ts        ← tracked apps and their daily limits
    apps.service.ts           ← add, update and remove tracked apps
    apps.schemas.ts           ← Zod: createAppSchema, updateAppSchema
    apps.service.spec.ts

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
    days.scheduler.ts         ← 03:00 day close per user time zone
    days.schemas.ts           ← Zod: checkInSchema
    days.service.spec.ts

  ai/
    ai.module.ts
    ai.service.ts             ← transcript to structured activities, ticks, mood and journal
    ai.schemas.ts             ← Zod: structured output schemas
    ai-calls.repository.ts    ← log each call (model, tokens, cost, latency)
    ai.service.spec.ts
```
