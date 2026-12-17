// Used by every Prisma CLI command. The running app gets its URL from the driver adapter.
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    url: env('DIRECT_URL'), // direct (non-pooled) connection for the CLI
  },
});
