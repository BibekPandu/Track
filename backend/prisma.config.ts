// Used by every Prisma CLI command. The running app gets its URL from the driver adapter.
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: {
    // Direct (non-pooled) connection for the CLI. process.env, not env(): `prisma generate`
    // runs on install and needs no database, so a missing variable must not fail it.
    url: process.env.DIRECT_URL,
  },
});
