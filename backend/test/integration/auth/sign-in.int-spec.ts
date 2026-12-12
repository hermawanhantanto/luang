import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { hashRefreshToken } from '@src/auth/tokens.service.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';
import { AUTH_ERRORS } from '@src/auth/auth.constants.js';

const credentials = { email: TEST_USER.email, password: TEST_USER.password };

describe('POST /api/sign-in', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const signIn = (body: object) =>
    request(app.getHttpServer()).post('/api/sign-in').send(body);

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('happy path', () => {
    it('returns 200 with an access token and a refresh token', async () => {
      await createUser(prisma);

      const res = await signIn(credentials).expect(200);

      expect(res.body).toEqual({
        status: 'success',
        data: {
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
        },
        message: 'Successfully signed in',
      });
    });

    it('issues an access token for the user that lasts 15 minutes', async () => {
      const user = await createUser(prisma);

      const res = await signIn(credentials).expect(200);

      const payload = app.get(JwtService).decode(res.body.data.accessToken);
      expect(payload.sub).toBe(user.id);
      expect(payload.exp - payload.iat).toBe(15 * 60);
    });

    it('stores the refresh token hashed, in a new family, for 30 days', async () => {
      const user = await createUser(prisma);

      const res = await signIn(credentials).expect(200);

      const stored = await prisma.refreshToken.findFirstOrThrow({
        where: { userId: user.id },
      });
      expect(stored.tokenHash).toBe(
        hashRefreshToken(res.body.data.refreshToken),
      );
      expect(stored.familyId).toEqual(expect.any(String));
      expect(stored.usedAt).toBeNull();
      const days = (stored.expiresAt.getTime() - Date.now()) / 86_400_000;
      expect(days).toBeGreaterThan(29.9);
    });

    it('signs in with the email in different letter case', async () => {
      await createUser(prisma);

      await signIn({ ...credentials, email: '  BUDI@Luang.App ' }).expect(200);
    });
  });

  describe('validation path', () => {
    it.each([
      ['an empty body', {}, 'email: Email is required'],
      ['a missing email', { password: 'x' }, 'email: Email is required'],
      [
        'a missing password',
        { email: TEST_USER.email },
        'password: Password is required',
      ],
      [
        'an empty password',
        { email: TEST_USER.email, password: '' },
        'password: Password is required',
      ],
      [
        'an invalid email',
        { email: 'budi@luang', password: 'x' },
        'email: Email must be a valid email address',
      ],
    ])('returns 400 for %s', async (_case, body, message) => {
      const res = await signIn(body).expect(400);

      expect(res.body).toEqual({ status: 'error', data: null, message });
    });
  });

  describe('edge cases', () => {
    const invalid = {
      status: 'error',
      data: null,
      message: AUTH_ERRORS.INVALID_CREDENTIALS,
    };

    it('returns 401 for a wrong password', async () => {
      await createUser(prisma);

      const res = await signIn({
        ...credentials,
        password: 'Salah#123',
      }).expect(401);

      expect(res.body).toEqual(invalid);
    });

    it('returns the same 401 for an email that is not registered', async () => {
      const res = await signIn({
        ...credentials,
        email: 'nobody@luang.app',
      }).expect(401);

      expect(res.body).toEqual(invalid);
    });

    it('returns 401 for a deleted account', async () => {
      await createUser(prisma, { deletedAt: new Date() });

      const res = await signIn(credentials).expect(401);

      expect(res.body).toEqual(invalid);
    });

    it('creates no refresh token when sign-in fails', async () => {
      await createUser(prisma);

      await signIn({ ...credentials, password: 'Salah#123' }).expect(401);

      await expect(prisma.refreshToken.count()).resolves.toBe(0);
    });

    it('starts a separate family for each sign-in (one per device)', async () => {
      await createUser(prisma);

      await signIn(credentials).expect(200);
      await signIn(credentials).expect(200);

      const families = await prisma.refreshToken.groupBy({ by: ['familyId'] });
      expect(families).toHaveLength(2);
    });

    it('never returns the password or its hash', async () => {
      await createUser(prisma);

      const res = await signIn(credentials).expect(200);

      const body = JSON.stringify(res.body);
      expect(body).not.toContain(TEST_USER.password);
      expect(body).not.toContain('$2b$');
    });
  });
});
