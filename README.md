# Track

Monorepo: NestJS API, Next.js dashboard, and a Prisma + PostgreSQL database package.

| Path | What |
| --- | --- |
| `apps/api` | NestJS 12 backend, http://localhost:3000 |
| `apps/dashboard` | Next.js 16 dashboard, http://localhost:3001 |
| `packages/database` | Prisma ORM 7 schema, migrations and client (`@track/database`) |

## Requirements

Node.js 26.15.0 (see `.nvmrc`; 24.15+ works), npm 11+, Docker. Full list: [docs/VERSIONS.md](docs/VERSIONS.md).

## Getting started

```bash
npm install
cp packages/database/.env.example packages/database/.env
cp apps/api/.env.example apps/api/.env
cp apps/dashboard/.env.example apps/dashboard/.env.local
npm run db:up        # PostgreSQL 19 on localhost:5433
npm run dev          # API + dashboard
```

## Common commands

```bash
npm run build | lint | typecheck | test | test:e2e
npm run db:migrate -- --name <change>
npm run spellcheck
```

Rules for coding agents (and humans): [AGENTS.md](AGENTS.md).
