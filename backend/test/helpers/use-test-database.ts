import { assertTestDatabase, testDatabaseUrl } from './test-database.js';

const databaseUrl = testDatabaseUrl();
assertTestDatabase(databaseUrl);

// Set before AppModule loads, so ConfigModule and Prisma pick up luang_test
process.env.DATABASE_URL = databaseUrl;
process.env.NODE_ENV = 'test';
