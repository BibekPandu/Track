// Creates and migrates the isolated e2e database (`migrate deploy` creates it if it is missing).
// Needs `npm run db:up`.
import { execSync } from 'node:child_process';
import { TEST_DATABASE_URL } from './test-env.js';

export default function setup() {
  execSync('npx prisma migrate deploy', {
    stdio: 'pipe',
    env: { ...process.env, DIRECT_URL: TEST_DATABASE_URL },
  });
}
