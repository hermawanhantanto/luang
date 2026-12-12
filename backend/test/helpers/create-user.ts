import bcrypt from 'bcrypt';
import type { PrismaService } from '@src/prisma/prisma.service.js';

/** Default credentials for a user created in a test. */
export const TEST_USER = {
  name: 'Budi Santoso',
  email: 'budi@luang.app',
  password: 'Rahasia#123',
};

/** Inserts a user straight into the database, with a cheap bcrypt hash. */
export async function createUser(
  prisma: PrismaService,
  overrides: { email?: string; deletedAt?: Date } = {},
) {
  const user = await prisma.user.create({
    data: {
      name: TEST_USER.name,
      email: overrides.email ?? TEST_USER.email,
      passwordHash: await bcrypt.hash(TEST_USER.password, 4),
      deletedAt: overrides.deletedAt,
    },
  });
  return user;
}
