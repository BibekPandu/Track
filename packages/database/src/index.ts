// Public entry of @track/database: the generated client and the PostgreSQL driver adapter.
// Apps wrap PrismaClient in their own service (apps/api: PrismaService).
export * from './generated/prisma/client.js';
export { PrismaPg } from '@prisma/adapter-pg';
