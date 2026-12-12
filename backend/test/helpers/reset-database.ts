import type { PrismaService } from '@src/prisma/prisma.service.js';
import { assertTestDatabase } from './test-database.js';

/** Empties every table in the test database. Child tables go through CASCADE. */
export async function resetDatabase(prisma: PrismaService): Promise<void> {
  assertTestDatabase(process.env.DATABASE_URL ?? '');
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "users" CASCADE');
}
