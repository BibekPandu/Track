# AGENTS.md: Track monorepo

Rules for AI coding agents working anywhere in this repository. **MUST** and **NEVER** are hard rules. Each app folder has its own `AGENTS.md` with the detailed rules; read it before working there.

## 0. Working rules

- **Report what was run, with its real output. NEVER report a check that was not run as passed.**
- Before any work, run `git status` and `git log --oneline -5` and report the real branch and state.
- Read the app's `AGENTS.md` and `package.json` before changing anything in it.
- NEVER add a dependency, change a version or switch a tool without saying so and why. Record version changes in `docs/VERSIONS.md`.
- Keep changes limited to the task and to the apps it needs.

## 1. Layout

```text
Track/
├── backend/        NestJS 12 API, port 3000. Prisma schema + migrations in backend/prisma
├── dashboard/      Next.js 16 dashboard, port 3001
├── mobile/         Expo + React Native customer app (Android and iOS)
├── docker/         compose.yml: local PostgreSQL 19 (host port 5433)
├── docs/           VERSIONS.md, API_CONVENTIONS.md, ERROR_CODES.md (generated), PLAN.md
└── package.json    npm workspaces + scripts that run the apps (no app code here)
```

| Folder | Rules |
| --- | --- |
| `backend/` | [backend/AGENTS.md](backend/AGENTS.md), and for any database work [backend/DATABASE.md](backend/DATABASE.md) |
| `dashboard/` | [dashboard/AGENTS.md](dashboard/AGENTS.md) |
| `mobile/` | [mobile/AGENTS.md](mobile/AGENTS.md) |

- Each app's own `package.json` lists the packages that app uses. The root `package.json` lists only repo tools (cspell) and the workspace scripts.
- PostgreSQL runs in Docker; it has no source folder. Its schema and migrations belong to the backend (`backend/prisma`).
- The dashboard talks to the backend over HTTP only. It NEVER imports backend code or reads the database.
- A `packages/` folder is added only when real code is shared between apps (as doodle-dough does for `ui` and `api`). Do not create one for a single app's code.
- `dashboard/AGENTS.md` contains a block between `nextjs-agent-rules` markers that `next dev` rewrites. Add dashboard rules outside the markers; never edit inside them.
- `doodle-dough/` is a separate reference repository, ignored by git. NEVER modify it or import from it.

## 2. Tooling

- Package manager: **npm workspaces** (`npm@11.19.1`). NEVER use pnpm, yarn or bun here, and NEVER run `npm install` inside an app folder. Install from the root using npm workspaces. One `package-lock.json` and one `node_modules` at the root.
- Versions: `.nvmrc` / `.node-version` (Node 26.15.0, latest active LTS) and `docs/VERSIONS.md`. Prisma is pinned to exact 7.x versions: `prisma@latest` is the Prisma 8 RC.

## 3. Commands (repo root)

| Command | Does |
| --- | --- |
| `npm install` | Install all workspaces (also generates the Prisma client) |
| `npm run db:up` / `npm run db:down` | Start / stop local PostgreSQL 19 |
| `npm run dev:backend` / `npm run dev:dashboard` / `npm run dev:mobile` | Run one app in development mode |
| `npm run build` | Build backend, dashboard, then mobile Android bundle |
| `npm run lint`, `npm run typecheck` | oxlint and TypeScript checks for all workspaces |
| `npm test`, `npm run test:e2e` | Backend and mobile unit tests; backend e2e tests (need `npm run db:up`) |
| `npm run db:generate`, `npm run db:migrate -- --name <change>`, `npm run db:deploy`, `npm run db:studio` | Prisma, run inside `backend/` |
| `npm run db:seed` | Create the roles and the first admin from `ADMIN_*` in `backend/.env` (safe to re-run) |
| `npm run docs:errors` | Regenerate `docs/ERROR_CODES.md` from the error catalog (a test fails if it is stale) |
| `npm run spellcheck` | cspell on all Markdown |

## 4. Environment

- `backend/.env` (database URLs, auth secrets, seed admin), `dashboard/.env.local` (`API_PROXY_TARGET`), and `mobile/.env.local` (`EXPO_PUBLIC_API_BASE_URL`), each created from its `.env.example`.
- NEVER commit a `.env` file. Keep every `.env.example` current when adding a variable.
- `NEXT_PUBLIC_*` and `EXPO_PUBLIC_*` variables are sent to the client: NEVER put a secret in one.

## 5. Git

- Branch `main`. Commit only when the user asks; NEVER push, force-push or open a pull request unless the user asks for that specific action.
- Commit messages: Conventional Commits with a scope: `feat(backend): …`, `fix(dashboard): …`, `chore(repo): …`, `docs: …`.
- NEVER commit `node_modules`, `dist`, `.next`, `src/generated`, `.env` files or credentials.
- NEVER bypass a hook (`--no-verify`).

## 6. Definition of done

From the root, run and report the real output of:

1. `npm run build`
2. `npm run lint`
3. `npm run typecheck`
4. `npm test` and, when the backend or database changed, `npm run test:e2e` (with `npm run db:up`)
5. `npm run spellcheck`
6. The app's own definition of done (its `AGENTS.md`).

If a check could not be run, say so. NEVER report it as passed.
