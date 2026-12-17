# packages/database: PostgreSQL 19 + Prisma ORM 7

Rules for AI coding agents doing any database work. Read this with [apps/api/AGENTS.md](../../apps/api/AGENTS.md) and the [root AGENTS.md](../../AGENTS.md). **MUST** and **NEVER** are hard rules. **Default** can be changed by an explicit project decision.

Checked against the PostgreSQL 19, Prisma ORM 7 and NestJS v12 docs on 2026-12-17. If this file and the docs disagree, read the docs (https://www.postgresql.org/docs/19/, https://www.prisma.io/docs/llms/orm-v7.txt), then report the conflict. NEVER write a Prisma or PostgreSQL API from memory when it is not covered here.

## 0. Safety and honesty rules

- **Report what was run, with its real output. NEVER report a check that was not run as passed.** If something could not be run, say so.
- NEVER run `prisma migrate reset`, `prisma db push`, `DROP`, `TRUNCATE` or a bulk `UPDATE`/`DELETE` against a shared, staging or production database without explicit approval.
- Before any command that writes, check which database the Prisma config URL and `DATABASE_URL` point to.
- NEVER run `prisma migrate dev` outside local development. CI and production use `prisma migrate deploy`.
- NEVER edit or delete a migration that has been applied anywhere else. Add a new one.

## 1. Versions

| Item | Choice |
| --- | --- |
| Database | PostgreSQL 19 (released 2026-11-19). Confirm the host offers it |
| ORM | **Prisma ORM 7**: `prisma@7`, `@prisma/client@7`, `@prisma/adapter-pg@7`, all on the same version |

Features this file relies on, by minimum version. If the host runs an older major, do not use them:

| Feature | Needs |
| --- | --- |
| `uuidv7()` | PostgreSQL **18+**. On 17 or lower use `gen_random_uuid()` (v4) |
| `INSERT ... ON CONFLICT DO SELECT ... RETURNING` | PostgreSQL **19** (17 and 18 have only `DO NOTHING` / `DO UPDATE`) |
| `REPACK`, `REPACK (CONCURRENTLY)`, `WAIT` | PostgreSQL **19** |
| Partial indexes in the schema (`where:`) | Prisma **7.4+**, Preview feature `partialIndexes` |

- MUST pin the Prisma major version. Prisma ORM 8 is published as release candidates (`8.0.0-rc.N`) with a different CLI and no `previewFeatures`; an unpinned or `@latest` install can pick it up.
- In scripts and CI use the local CLI (`npx prisma ...` from `node_modules`) or `npx prisma@7`.
- Prisma 8 is a separate, explicit upgrade. NEVER mix its docs or commands into this project.

## 2. Setup

**Layout in this monorepo.** This package (`@track/database`) owns everything Prisma. Apps depend on it and NEVER install Prisma packages themselves.

```text
packages/database/
├── prisma/schema.prisma     # Models
├── prisma/migrations/       # Committed migration SQL
├── prisma.config.ts         # CLI config; reads DIRECT_URL from packages/database/.env
├── src/index.ts             # Public entry: re-exports the generated client and PrismaPg
├── src/generated/prisma/    # Generated client (not committed)
└── dist/                    # Compiled output that apps import (not committed)
```

- Run Prisma commands from the repo root: `npm run db:generate`, `npm run db:migrate -- --name <change>`, `npm run db:deploy`, `npm run db:studio`. They run in this package, so `prisma.config.ts` and its `.env` are used.
- `turbo` runs `db:generate` and builds this package before any app task that depends on it. After a schema change outside `turbo`, run `npm run db:generate` and rebuild (`npx turbo run build --filter=@track/database`).
- Anything an app needs from Prisma (client, model types, enums, `Prisma` namespace) is exported from `src/index.ts`. Add exports there; apps NEVER import from `generated/` paths.
- Local PostgreSQL 19 runs from `compose.yaml` at the repo root (`npm run db:up`), on host port 5433.

```prisma
// prisma/schema.prisma
generator client {
  provider        = "prisma-client"           // prisma-client-js is deprecated
  output          = "../src/generated/prisma"  // required
  moduleFormat    = "esm"                      // "cjs" in CommonJS projects
  previewFeatures = ["partialIndexes"]         // Preview since 7.4; only if partial indexes are used
}

datasource db {
  provider = "postgresql"                      // no url / directUrl here in Prisma 7
}
```

```ts
// prisma.config.ts — used by every Prisma CLI command
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    url: env('DIRECT_URL'), // direct (non-pooled) connection for the CLI; see section 3
  },
});
```

- In Prisma 7, connection URLs live **only** in the Prisma config file. `url`, `directUrl` and `shadowDatabaseUrl` are not set in `schema.prisma`, and `datasource.directUrl` was removed from the config: the config's `url` *is* the CLI's direct connection. The running app gets its URL from the driver adapter.
- The config file is `prisma.config.ts` (or `.config/prisma.ts`). The config reference also mentions `prisma7.config.ts` for projects created with 7.10+; use whichever file the project already has and NEVER create a second one.
- The `prisma-client` generator does not load `.env` at runtime. Load env in the config file (`dotenv/config`) and through `@nestjs/config` in the app.
- ESM projects: relative imports of the generated client end in `.js` (see `apps/api/AGENTS.md` section 1).
- `prisma migrate dev` does **not** run `prisma generate` or seed scripts in Prisma 7. Run `prisma generate` after every schema change and before builds.
- Do not commit the generated client.

One `PrismaService` in one `PrismaModule` (`apps/api/src/prisma/`). NEVER create `new PrismaClient()` elsewhere.

```ts
import { PrismaClient, PrismaPg } from '@track/database';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(config: ConfigService<Env, true>) {
    super({
      adapter: new PrismaPg({
        connectionString: config.get('DATABASE_URL', { infer: true }), // pooled URL if PgBouncer is used
        max: 10,                        // default 10; size against the server's limit across ALL instances
        connectionTimeoutMillis: 5_000, // default 0 = wait forever for a connection
        idleTimeoutMillis: 10_000,      // default 10 s; close idle connections
      }),
    });
  }
  async onModuleInit() { await this.$connect(); }
  async onModuleDestroy() { await this.$disconnect(); }
}
```

- Pool settings go in the `PrismaPg` options. Prisma 7 has no connection-URL parameters for them (`connection_limit` etc. are ignored).
- Total connections = `max` × instances (+ workers, + CLI). Keep it under the server's `max_connections` minus reserved slots.
- `idleTimeoutMillis: 10_000` is the driver default. For bursty or low-traffic services that reconnect often, raise it (e.g. 30–60 s), still within the server's and any proxy's idle limits.
- If the database is unreachable, `$connect()` throws in `onModuleInit` and the app fails to start. That is intended: do not catch it. The orchestrator restarts the process; `/health/ready` (see `apps/api/AGENTS.md` section 9) keeps traffic away from an instance whose database drops later.

## 3. Roles, connections, security

- The application role is not a superuser and does not own the tables. Migrations use a separate role.
- Set limits on the application role, so migrations are unaffected:
  `ALTER ROLE app SET statement_timeout = '10s';`, and likewise `lock_timeout` and `idle_in_transaction_session_timeout`.
- Production connections use verified TLS. NEVER set `rejectUnauthorized: false`.
- **With PgBouncer:**
  - The app connects through PgBouncer in **transaction mode**: `DATABASE_URL` (pooled) → `PrismaPg`.
  - The Prisma CLI connects **directly** to PostgreSQL: `DIRECT_URL` → `datasource.url` in the Prisma config. Migrations through PgBouncer fail (e.g. `prepared statement "s0" already exists`).
  - Use PgBouncer 1.21+ with `max_prepared_statements` above 0, and do **not** add `pgbouncer=true`. That flag is only for PgBouncer below 1.21.
- Without PgBouncer, `DATABASE_URL` and `DIRECT_URL` may hold the same value; keep both variables so the setup does not change when a pooler is added.

## 4. Schema

**Naming:** `snake_case` in the database, mapped with `@map` and `@@map`.

```prisma
model User {
  id        String    @id @default(dbgenerated("uuidv7()")) @db.Uuid   // PostgreSQL 18+
  email     String
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt DateTime  @updatedAt      @map("updated_at") @db.Timestamptz(3)
  deletedAt DateTime? @map("deleted_at") @db.Timestamptz(3)
  orders    Order[]

  @@unique([email], where: raw("deleted_at IS NULL")) // partialIndexes Preview; raw() uses DB column names
  @@map("users")
}

model Order {
  id          String @id @default(dbgenerated("uuidv7()")) @db.Uuid
  userId      String @map("user_id") @db.Uuid
  totalAmount BigInt @map("total_amount") // minor units (paisa)
  user        User   @relation(fields: [userId], references: [id], onDelete: Restrict)

  @@index([userId])
  @@map("orders")
}
```

- **IDs:** default `uuidv7()`. It reveals creation time, so NEVER use an ID as a secret or a permission check.
- **Time:** every `DateTime` MUST have `@db.Timestamptz(3)`. Prisma's default is `timestamp(3)`, without time zone.
- **`@updatedAt`** is set by Prisma Client in application code before the query is sent. It is not a database default or trigger. Raw SQL (`$executeRaw`), other services, `psql` and data migrations MUST set `updated_at` themselves.
- **Money:** `BigInt` minor units or `Decimal @db.Decimal(p, s)`. NEVER `Float`. `BigInt` and `Decimal` need explicit conversion before JSON output (`JSON.stringify` throws on `BigInt`). Convert in the response DTO, as a string.
- **Foreign keys:** MUST have an index on the referencing column. PostgreSQL does not create one, and neither does the Prisma relation.
- Choose `onDelete` deliberately. Do not cascade into financial or audit records.
- Enforce rules in the database: `NOT NULL`, unique, foreign key, `CHECK`. Add `CHECK` by editing the SQL from `migrate dev --create-only`.
- Soft delete only where needed. Then use a partial unique index, and every read MUST filter `deletedAt: null`. `partialIndexes` is a Preview feature: always read the SQL it generates.
- Use `jsonb` (Prisma `Json`) only for data without a fixed shape.

## 5. Queries

- Queries live in repositories.
- NEVER pass a possibly `undefined` value into `where`. Prisma drops the condition, so the query can match any row, and `updateMany`/`deleteMany` can hit all rows.
- NEVER pass request objects straight into `where` or `data`. Map validated fields one by one.
- Scope owned records in the query (`where: { id, userId }`) or check ownership after loading.
- `select` only needed columns. NEVER return password hashes or tokens.
- Every list has a maximum `take` and a stable `orderBy` ending in a unique column. Default to cursor pagination for large tables.
- No queries in loops. Use relation loading or `in`.
- Raw SQL: tagged `$queryRaw` / `$executeRaw` (or TypedSQL) only. NEVER `$queryRawUnsafe` / `$executeRawUnsafe` with user input. Template variables are values only, never identifiers: allow-list any dynamic column, table or sort direction and insert it with `Prisma.raw`.
- Use raw SQL for what the client cannot express (`FOR UPDATE SKIP LOCKED`, conditional upsert, `ON CONFLICT DO SELECT ... RETURNING` on 19).
- Investigate slow queries with `EXPLAIN (ANALYZE, BUFFERS)` on realistic data. `ANALYZE` really executes the statement; wrap writes in a transaction you roll back.

## 6. Transactions and concurrency

- Writes that must succeed together use one transaction. Inside it, use `tx`, NEVER `this.prisma`.
- Defaults are 2 s to start (`maxWait`) and 5 s to finish (`timeout`). Keep transactions short; raise the limits only with a reason.
- NEVER make HTTP calls, upload files or publish to a queue inside a transaction. Use the outbox.
- Prevent lost updates with an atomic operation (`{ decrement: 1 }` with a condition in `where`), a version column, a row lock, or `Serializable`.
- With `Serializable`, retry the whole transaction on `P2034`, with a limit.

## 7. Errors

| Prisma code | Meaning | HTTP |
| --- | --- | --- |
| `P2002` | Unique violation | 409 |
| `P2003` | Foreign key violation | 409 |
| `P2025` | Required record not found | 404 |
| `P2034` | Write conflict or deadlock | retry, then 409 |

- Map these in one global filter. NEVER send database messages to clients.
- Do not rely on the shape of error `meta` without a test; it depends on the driver adapter.
- `CHECK` violations and timeouts need their own tested mapping.

## 8. Migrations

1. Change `packages/database/prisma/schema.prisma`.
2. From the repo root: `npm run db:migrate -- --create-only --name <change>`.
3. **Read the SQL.** A rename can appear as drop plus add, which loses data.
4. Apply locally: `npm run db:migrate`.
5. Regenerate the client: `npm run db:generate`. `migrate dev` does not do this in Prisma 7.
6. Run the build and tests.
7. Commit schema and migration together.

On tables with live data:

- Expand, then contract: add the new shape, backfill in batches, switch the code, remove the old shape in a later release.
- Add constraints as `NOT VALID`, then `VALIDATE CONSTRAINT` in a later migration.
- `CREATE INDEX CONCURRENTLY` cannot run in a transaction. Put it **alone** in its own migration and try it on staging. A failed build leaves an `INVALID` index that still slows writes: drop it and retry.
- Set `lock_timeout` at the top of risky DDL migrations.
- A destructive step needs approval, a tested backup and a recovery plan.

## 9. NestJS packages that store data

| Package | With Prisma |
| --- | --- |
| `@nestjs/authentication` | Write the stores (`SessionStore`, `RefreshTokenStore`, `MfaStore`, and the others for the features you enable). Use `$queryRaw` for atomic steps. Production refuses in-memory sessions |
| `@nestjs/idempotency` | Write an `IdempotencyStore` (`acquire`, `complete`, `release`, `extend`; each atomic; `owner` is a fencing token). Production refuses the in-memory store unless `allowInMemoryStorage: true` |
| `@nestjs/locks` | Write a `LockStore` (`acquire`, `renew`, `release`). No Prisma helper ships: `acquire` is `INSERT ... ON CONFLICT` via `$queryRaw`; `renew`/`release` are `updateMany` checked for `count === 1` |
| `@nestjs/outbox` | `PostgresOutboxStore` from `@nestjs/outbox/postgres` with `executor: fromPrisma(prisma)`. Tables live in schema `nest_outbox` |
| `@nestjs/workflows` | `PostgresWorkflowStore` from `@nestjs/workflows/postgres` with `executor: fromPrisma(prisma)`. Tables live in schema `nest_workflows` |

- **The `nest_outbox` and `nest_workflows` schemas are managed by those packages, not by Prisma.** NEVER model them in `schema.prisma`, NEVER `prisma db pull` them into it, and NEVER drop them in a migration. If the datasource ever lists `schemas`, leave them out.
- Each store registers itself with `storage.registerSource(this)` from a singleton provider. Only one store per package is allowed.
- Follow each chapter's store contract and run its contract tests (e.g. `@nestjs/idempotency/testing`) against real PostgreSQL.

## 10. Testing and operations

- Integration and e2e tests use real PostgreSQL of the same major version, built with `migrate deploy`. NEVER SQLite or a mocked client for query behavior.
- Test constraints, ownership, rollback and concurrent writes.
- Back up automatically and practice restoring.
- Watch connections, slow queries, lock waits and table growth.
- NEVER run `VACUUM FULL` on a live system. `REPACK (CONCURRENTLY)` (PostgreSQL 19) is an operator task with preconditions, not an application migration.

## 11. Definition of done

1. Migration SQL was read and applies to an empty database and to the previous schema.
2. Client regenerated (`prisma generate`); build and tests pass.
3. New foreign keys and common filters are indexed.
4. Timestamps are `timestamptz`; money is not floating point; `BigInt`/`Decimal` are converted before JSON.
5. Lists are bounded; no `undefined` can reach a filter.
6. No version-gated feature is used on a host that lacks it (section 1).
7. No destructive or blocking step is unapproved.

Report what was run, with its real output. NEVER report a check that was not run as passed.
