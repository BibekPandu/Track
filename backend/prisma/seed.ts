// Seeds the system roles and the first admin. Safe to run repeatedly.
// Run from the repo root: npm run db:seed
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import argon2 from 'argon2';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { ARGON2_OPTIONS } from '../src/common/password/argon2.options.js';
import { checkPasswordPolicy } from '../src/common/password/password-policy.js';

const ROLES = [
  { key: 'ADMIN', name: 'Administrator', permissions: [] as string[] }, // superuser: every permission
  { key: 'STAFF', name: 'Staff', permissions: ['dashboard:access'] },
  { key: 'CUSTOMER', name: 'Customer', permissions: [] as string[] },
];

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required to seed the admin account`);
  return value;
}

async function main() {
  if (process.env.NODE_ENV === 'production' && !process.argv.includes('--confirm-production')) {
    throw new Error('Refusing to seed production without --confirm-production');
  }
  const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!url) throw new Error('DIRECT_URL or DATABASE_URL is required');

  const email = required('ADMIN_EMAIL').toLowerCase();
  const password = required('ADMIN_PASSWORD');
  const name = process.env.ADMIN_NAME?.trim() || 'Admin';
  const policyError = checkPasswordPolicy(password);
  if (policyError) throw new Error(`ADMIN_PASSWORD: ${policyError}`);

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    for (const role of ROLES) {
      await prisma.role.upsert({
        where: { key: role.key },
        create: { ...role, isSystem: true },
        update: { name: role.name, permissions: role.permissions, isSystem: true },
      });
    }
    const adminRole = await prisma.role.findUniqueOrThrow({ where: { key: 'ADMIN' } });
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      console.log(`Admin ${email} already exists; password left unchanged.`);
      return;
    }
    await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: await argon2.hash(password.normalize('NFC'), ARGON2_OPTIONS),
        roleId: adminRole.id,
      },
    });
    console.log(`Created admin ${email}.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
