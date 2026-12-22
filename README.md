# Track

| Folder | What |
| --- | --- |
| `backend/` | NestJS 12 API, http://localhost:3000. Prisma schema and migrations in `backend/prisma` |
| `dashboard/` | Next.js 16 dashboard, http://localhost:3001 |
| `mobile/` | Expo + React Native customer app for Android and iOS |
| `docker/` | Local PostgreSQL 19 (`compose.yml`, host port 5433) |

## Requirements

Node.js 26.15.0 (see `.nvmrc`; 24.15+ works), npm 11+, Docker. Full list: [docs/VERSIONS.md](docs/VERSIONS.md).

## Getting started

```bash
npm install
cp backend/.env.example backend/.env
cp dashboard/.env.example dashboard/.env.local
npm run db:up             # PostgreSQL 19 on localhost:5433
npm run dev:backend       # terminal 1
npm run dev:dashboard     # terminal 2
npm run dev:mobile        # terminal 3; scan the Expo QR code with Expo Go
```

## Common commands

```bash
npm run build | lint | typecheck | test | test:e2e
npm run dev:mobile        # start Expo for the mobile app
npm run typecheck:mobile  # type-check the mobile app only
npm run db:migrate -- --name <change>
npm run spellcheck
```

Rules for coding agents (and humans): [AGENTS.md](AGENTS.md).
