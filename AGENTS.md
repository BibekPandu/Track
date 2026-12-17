# AGENTS.md: Track monorepo

Rules for AI coding agents working anywhere in this repository. **MUST** and **NEVER** are hard rules. Each workspace has its own `AGENTS.md` with the detailed rules; read it before working there.

## 0. Working rules

- **Report what was run, with its real output. NEVER report a check that was not run as passed.**
- Before any work, run `git status` and `git log --oneline -5` and report the real branch and state.
- Read the workspace's `AGENTS.md` and `package.json` before changing anything in it.
- NEVER add a dependency, change a version or switch a tool without saying so and why. Record version changes in `docs/VERSIONS.md`.
- Keep changes limited to the task and to the workspaces it needs.

## 1. Layout

| Path | Package | What | Rules |
| --- | --- | --- | --- |
| `apps/api` | `api` | NestJS 12 backend (ESM, Vitest, oxlint), port 3000 | [apps/api/AGENTS.md](apps/api/AGENTS.md) |
| `apps/dashboard` | `dashboard` | Next.js 16 App Router dashboard (Tailwind 4), port 3001 | [apps/dashboard/AGENTS.md](apps/dashboard/AGENTS.md) |
| `packages/database` | `@track/database` | Prisma ORM 7 schema, migrations and client for PostgreSQL 19 | [packages/database/AGENTS.md](packages/database/AGENTS.md) |

- `apps/*` are deployable applications; `packages/*` are shared libraries. A package NEVER imports from an app.
- The dashboard talks to the API over HTTP only. It NEVER imports `@track/database` or reads the database.
- Only `packages/database` depends on Prisma. Apps import from `@track/database`.
- `apps/dashboard/AGENTS.md` contains a block between `nextjs-agent-rules` markers that `next dev` rewrites. Add dashboard rules outside the markers; never edit inside them.
- `doodle-dough/` is a separate reference repository, ignored by git. NEVER modify it or import from it.

## 2. Tooling

- Package manager: **npm workspaces** (`npm@11.19.1`). NEVER use pnpm, yarn or bun here, and NEVER run `npm install` inside a workspace folder: install from the root with `npm install <pkg> --workspace=<name>`.
- Task runner: **Turborepo** (`turbo.json`). Run tasks from the root; `turbo` builds `@track/database` (and runs `db:generate`) before the apps.
- Versions: `.nvmrc` / `.node-version` (Node 26.15.0, latest active LTS) and `docs/VERSIONS.md`. Prisma is pinned to exact 7.x versions: `prisma@latest` is the Prisma 8 RC.

## 3. Commands (repo root)

| Command | Does |
| --- | --- |
| `npm install` | Install every workspace |
| `npm run db:up` / `npm run db:down` | Start / stop local PostgreSQL 19 (Docker, host port 5433) |
| `npm run dev` | API and dashboard in watch mode |
| `npm run dev:api`, `npm run dev:dashboard` | One app |
| `npm run build` | Build everything |
| `npm run lint`, `npm run typecheck` | oxlint, TypeScript |
| `npm test`, `npm run test:e2e` | Unit tests; e2e tests (need `npm run db:up`) |
| `npm run db:generate`, `npm run db:migrate -- --name <change>`, `npm run db:deploy`, `npm run db:studio` | Prisma, in `packages/database` |
| `npm run spellcheck` | cspell on all Markdown |

## 4. Environment

- Each workspace has its own `.env`, created from its `.env.example`: `apps/api/.env` (`DATABASE_URL`, `PORT`), `apps/dashboard/.env.local` (`NEXT_PUBLIC_API_URL`), `packages/database/.env` (`DIRECT_URL` for the Prisma CLI).
- NEVER commit a `.env` file. Keep every `.env.example` current when adding a variable.
- `NEXT_PUBLIC_*` variables are sent to the browser: NEVER put a secret in one.

## 5. Git

- Branch `main`. Commit only when the user asks; NEVER push, force-push or open a pull request unless the user asks for that specific action.
- Commit messages: Conventional Commits with a scope: `feat(api): …`, `fix(dashboard): …`, `chore(database): …`, `chore(repo): …`.
- NEVER commit `node_modules`, `dist`, `.next`, `src/generated`, `.env` files or credentials.
- NEVER bypass a hook (`--no-verify`).

## 6. Definition of done

From the root, run and report the real output of:

1. `npm run build`
2. `npm run lint`
3. `npm run typecheck`
4. `npm test` and, when the API or database changed, `npm run test:e2e` (with `npm run db:up`)
5. `npm run spellcheck`
6. The workspace's own definition of done (its `AGENTS.md`).

If a check could not be run, say so. NEVER report it as passed.
