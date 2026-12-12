import { execSync } from 'node:child_process';
import pg from 'pg';
import {
  TEST_DATABASE_NAME,
  assertTestDatabase,
  testDatabaseUrl,
} from './test-database.js';

/**
 * Runs once before the integration tests: creates the `luang_test` database
 * on the dev server if it is missing, then applies every migration to it.
 */
export default async function setup(): Promise<void> {
  const databaseUrl = testDatabaseUrl();
  assertTestDatabase(databaseUrl);

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const { rowCount } = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [TEST_DATABASE_NAME],
    );
    if (rowCount === 0) {
      await client.query(`CREATE DATABASE "${TEST_DATABASE_NAME}"`);
    }
  } finally {
    await client.end();
  }

  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: 'ignore',
  });
}
