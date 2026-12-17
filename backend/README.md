# api

NestJS 12 backend (ESM, Vitest, oxlint). Rules: [AGENTS.md](AGENTS.md). Run commands from the repo root (see the [root README](../README.md)).

```bash
npm run dev:api                                  # watch mode, http://localhost:3000
npm test --workspace=api                         # unit tests
npm run test:e2e --workspace=api                 # e2e tests (needs `npm run db:up`)
```

Environment: copy `.env.example` to `.env`. Prisma schema and migrations: `prisma/` (rules: [DATABASE.md](DATABASE.md)).
