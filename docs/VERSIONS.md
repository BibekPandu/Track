# Versions

Checked on 2026-12-21. Update this file in the same commit as any version change, with the reason.

## System

| Tool | Pinned / required | Notes |
| --- | --- | --- |
| Node.js | **26.15.0** (`.nvmrc`, `.node-version`) | Latest active LTS ("Lithium"). `engines.node` allows `>=24.15.0` so 24.x LTS still installs; `devEngines` warns below 26.15.0. NestJS 12 CLI needs 22.22.3+, 24.15+ or 26+ |
| npm | 11.19.1 (`packageManager`) | npm workspaces (`backend`, `dashboard`, `mobile`). npm 12 is out; upgrade deliberately |
| PostgreSQL | **19** (`postgres:19-alpine` in `docker/compose.yml`) | Released 2026-11-19. Local host port 5433 |
| Docker | 29.x | Local database only |
| Git | 2.54 | |

## Packages (installed)

| Package | Version | Where | Notes |
| --- | --- | --- | --- |
| `@nestjs/core`, `common`, `platform-express`, `testing` | 12.7.2 | `backend` | |
| `@nestjs/cli` / `@nestjs/schematics` | 12.0.15 / 12.x | `backend` | Schematics need TypeScript 6 |
| `@nestjs/config` | 12.1.1 | `backend` | |
| `next` | 16.5.3 | `dashboard` | Exact pin from `create-next-app` |
| `react`, `react-dom` | 19.3.1 | `dashboard` | |
| `expo` | 58.1.4 (SDK 58) | `mobile` | Generated with the Expo default TypeScript + Expo Router template |
| `react-native` | 0.88.2 | `mobile` | Expo SDK 58 compatible version |
| `react`, `react-dom` | 19.3.0 | `mobile` | Versions selected by the Expo SDK 58 template |
| `expo-router` | 58.1.1 | `mobile` | File-based navigation |
| `expo-secure-store` | 58.0.4 | `mobile` | Stores the mobile refresh token in platform-secure storage |
| `nativewind` | 4.2.7 | `mobile` | Tailwind utility classes for native React Native components |
| `tailwindcss` | 3.4.19 | `mobile` | NativeWind v4 uses Tailwind CSS 3; dashboard remains on Tailwind 4 |
| `babel-preset-expo` | 58.0.31 | `mobile` | Explicit Expo preset used by NativeWind's Babel transform |
| `typescript` | 6.0.3 | `mobile` | Expo template TypeScript configuration |
| `tailwindcss` | 4.3.3 | `dashboard` | |
| `prisma`, `@prisma/client`, `@prisma/adapter-pg` | **7.10.1 (exact)** | `backend` | `prisma@latest` is `8.0.0-rc`: NEVER install unpinned |
| `typescript` | 6.0.3 / 5.9.3 | backend / dashboard | TypeScript 7 is out; upgrade per workspace once Nest and Next support it |
| `vitest` | 4.1.12 | `backend`, `mobile` | Vitest 5 is out; Nest scaffolds 4 |
| `oxlint` | 1.98.0 | `backend`, `dashboard`, `mobile` | |
| `zod` | 4.6.7 | `backend`, `dashboard` | Form and API validation schemas |
| `cspell` | 10.7.0 | root | |
| `@nestjs/jwt` | 12.0.5 | `backend` | Access, signup and reset tokens |
| `@nestjs/throttler` | 6.8.0 | `backend` | Rate limiting |
| `argon2` | 0.45.3 | `backend` | Password hashing (Argon2id) |
| `class-validator` / `class-transformer` | 0.15.1 / 0.5.1 | `backend` | DTO validation for `ValidationPipe` |
| `cookie-parser` | 1.4.7 | `backend` | Reads the refresh-token cookie |
| `tsx` | 4.x | `backend` (dev) | Runs `prisma/seed.ts` |
| `@astryxdesign/core`, `theme-neutral`, `cli` | 0.7.27 | `dashboard` | Design system (MIT, Meta). Pre-1.0: run `astryx upgrade` after a bump |
| `@stylexjs/stylex` | 0.19.2 | `dashboard` | Peer dependency of Astryx |
| `@tanstack/react-query` | 5.108.8 | `dashboard` | Server query cache, loading/error state, and mutations |
| `zustand` | 5.1.0 | `dashboard` | In-memory auth state |

## Known upgrade candidates

- Node.js: this machine runs 24.22.1. Install 26.15.0 (`nvm install 26.15.0`) to match `.nvmrc`.
- npm 12, TypeScript 7, Vitest 5: each a separate, tested change.
- Prisma 8: a separate migration with its own docs. Not before it is stable and this repo's rules are updated.
