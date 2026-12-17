# Versions

Checked on 2026-12-17. Update this file in the same commit as any version change, with the reason.

## System

| Tool | Pinned / required | Notes |
| --- | --- | --- |
| Node.js | **26.15.0** (`.nvmrc`, `.node-version`) | Latest active LTS ("Lithium"). `engines.node` allows `>=24.15.0` so 24.x LTS still installs; `devEngines` warns below 26.15.0. NestJS 12 CLI needs 22.22.3+, 24.15+ or 26+ |
| npm | 11.19.1 (`packageManager`) | npm workspaces. npm 12 is out; upgrade deliberately |
| PostgreSQL | **19** (`postgres:19-alpine` in `compose.yaml`) | Released 2026-11-19. Local host port 5433 |
| Docker | 29.x | Local database only |
| Git | 2.54 | |

## Packages (installed)

| Package | Version | Where | Notes |
| --- | --- | --- | --- |
| `@nestjs/core`, `common`, `platform-express`, `testing` | 12.7.2 | `apps/api` | |
| `@nestjs/cli` / `@nestjs/schematics` | 12.0.15 / 12.x | `apps/api` | Schematics need TypeScript 6 |
| `@nestjs/config` | 12.1.1 | `apps/api` | |
| `next` | 16.5.3 | `apps/dashboard` | Exact pin from `create-next-app` |
| `react`, `react-dom` | 19.3.1 | `apps/dashboard` | |
| `tailwindcss` | 4.3.3 | `apps/dashboard` | |
| `prisma`, `@prisma/client`, `@prisma/adapter-pg` | **7.10.1 (exact)** | `packages/database` | `prisma@latest` is `8.0.0-rc`: NEVER install unpinned |
| `typescript` | 6.0.3 / 5.9.3 | api + database / dashboard | TypeScript 7 is out; upgrade per workspace once Nest and Next support it |
| `vitest` | 4.1.12 | `apps/api` | Vitest 5 is out; Nest scaffolds 4 |
| `oxlint` | 1.98.0 | `apps/api`, `apps/dashboard` | |
| `zod` | 4.6.7 | `apps/api` | |
| `turbo` | 2.11.17 | root | |
| `cspell` | 10.7.0 | root | |

## Known upgrade candidates

- Node.js: this machine runs 24.22.1. Install 26.15.0 (`nvm install 26.15.0`) to match `.nvmrc`.
- npm 12, TypeScript 7, Vitest 5: each a separate, tested change.
- Prisma 8: a separate migration with its own docs. Not before it is stable and this repo's rules are updated.
