import 'dotenv/config';

/** Integration tests empty tables, so they only ever run against this database. */
export const TEST_DATABASE_NAME = 'luang_test';

/**
 * Builds the test database URL from `DATABASE_URL` in `.env`: same server
 * and credentials, but the `luang_test` database.
 */
export function testDatabaseUrl(): string {
  const base = process.env.DATABASE_URL;
  if (!base) {
    throw new Error('DATABASE_URL is not set: add it to backend/.env');
  }

  const url = new URL(base);
  url.pathname = `/${TEST_DATABASE_NAME}`;
  return url.toString();
}

/** Throws unless the URL points at the test database. */
export function assertTestDatabase(databaseUrl: string): void {
  const name = new URL(databaseUrl).pathname.slice(1);
  if (name !== TEST_DATABASE_NAME) {
    throw new Error(
      `Refusing to run integration tests against "${name}": expected "${TEST_DATABASE_NAME}"`,
    );
  }
}
