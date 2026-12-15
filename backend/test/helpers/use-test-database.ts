import { assertTestDatabase, testDatabaseUrl } from './test-database.js';

/** Fixed signing key so tests can also sign tokens with a wrong one. */
export const TEST_JWT_SECRET = 'test-access-secret-that-is-at-least-32-chars';

const databaseUrl = testDatabaseUrl();
assertTestDatabase(databaseUrl);

// Set before AppModule loads, so ConfigModule and Prisma pick these up
process.env.DATABASE_URL = databaseUrl;
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = TEST_JWT_SECRET;
// Tests swap in a mock model, so they never need the real AI settings
process.env.AI_API_KEY ??= 'test-ai-key';
process.env.AI_MODEL ??= 'test-model';
