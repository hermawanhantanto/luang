# Luang backend

NestJS API for Luang. Structure: `../documents/backend-architecture.md`.

## Setup

```bash
cp .env.example .env     # then set DATABASE_URL
npm install              # also runs prisma generate
npm run prisma:migrate
npm run start:dev
```

## Scripts

- `npm test`: unit tests (Vitest)
- `npm run test:e2e`: end-to-end tests
- `npm run lint`: oxlint
- `npm run build`: compile to `dist/`
