import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { hashRefreshToken } from '@src/auth/tokens.service.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';
import { AUTH_ERRORS } from '@src/auth/auth.constants.js';

type Tokens = { accessToken: string; refreshToken: string };

describe('POST /api/refresh-token', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const refresh = (body: object) =>
    request(app.getHttpServer()).post('/api/refresh-token').send(body);

  /** Signs the test user in and returns their token pair. */
  const signIn = async (): Promise<Tokens> => {
    const res = await request(app.getHttpServer())
      .post('/api/sign-in')
      .send({ email: TEST_USER.email, password: TEST_USER.password })
      .expect(200);
    return res.body.data;
  };

  const invalid = {
    status: 'error',
    data: null,
    message: AUTH_ERRORS.INVALID_REFRESH_TOKEN,
  };

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    await createUser(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('happy path', () => {
    it('returns 200 with a new access token and refresh token', async () => {
      const tokens = await signIn();

      const res = await refresh({ refreshToken: tokens.refreshToken }).expect(
        200,
      );

      expect(res.body).toEqual({
        status: 'success',
        data: {
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
        },
        message: 'Token refreshed',
      });
      expect(res.body.data.refreshToken).not.toBe(tokens.refreshToken);
    });

    it('marks the old token used and keeps the new one in the same family', async () => {
      const tokens = await signIn();

      const res = await refresh({ refreshToken: tokens.refreshToken }).expect(
        200,
      );

      const old = await prisma.refreshToken.findUniqueOrThrow({
        where: { tokenHash: hashRefreshToken(tokens.refreshToken) },
      });
      const next = await prisma.refreshToken.findUniqueOrThrow({
        where: { tokenHash: hashRefreshToken(res.body.data.refreshToken) },
      });
      expect(old.usedAt).not.toBeNull();
      expect(next.usedAt).toBeNull();
      expect(next.familyId).toBe(old.familyId);
    });

    it('the new access token opens a protected route', async () => {
      const tokens = await signIn();
      const res = await refresh({ refreshToken: tokens.refreshToken }).expect(
        200,
      );

      await request(app.getHttpServer())
        .get('/api/me')
        .set('Authorization', `Bearer ${res.body.data.accessToken}`)
        .expect(200);
    });

    it('keeps rotating along the chain', async () => {
      const first = await signIn();
      const second = (
        await refresh({ refreshToken: first.refreshToken }).expect(200)
      ).body.data;
      const third = (
        await refresh({ refreshToken: second.refreshToken }).expect(200)
      ).body.data;

      await refresh({ refreshToken: third.refreshToken }).expect(200);
    });
  });

  describe('validation path', () => {
    it.each([
      ['an empty body', {}, 'refreshToken: Refresh token is required'],
      [
        'an empty token',
        { refreshToken: '' },
        'refreshToken: Refresh token is required',
      ],
      [
        'a token that is not a string',
        { refreshToken: 123 },
        'refreshToken: Refresh token must be a string',
      ],
    ])('returns 400 for %s', async (_case, body, message) => {
      const res = await refresh(body).expect(400);

      expect(res.body).toEqual({ status: 'error', data: null, message });
    });
  });

  describe('edge cases', () => {
    it('returns 401 for a token that was never issued', async () => {
      const res = await refresh({ refreshToken: 'made-up-token' }).expect(401);

      expect(res.body).toEqual(invalid);
    });

    it('returns 401 for an expired token', async () => {
      const tokens = await signIn();
      await prisma.refreshToken.updateMany({
        data: { expiresAt: new Date(Date.now() - 1000) },
      });

      const res = await refresh({ refreshToken: tokens.refreshToken }).expect(
        401,
      );

      expect(res.body).toEqual(invalid);
    });

    it('a reused token returns 401 and revokes its whole family', async () => {
      const stolen = await signIn();
      const attacker = (
        await refresh({ refreshToken: stolen.refreshToken }).expect(200)
      ).body.data;

      // The real app comes back with the token the attacker already spent
      await refresh({ refreshToken: stolen.refreshToken }).expect(401);

      const res = await refresh({ refreshToken: attacker.refreshToken }).expect(
        401,
      );
      expect(res.body).toEqual(invalid);
      await expect(
        prisma.refreshToken.count({ where: { revokedAt: null } }),
      ).resolves.toBe(0);
    });

    it('revoking a stolen family leaves the other devices signed in', async () => {
      const phone = await signIn();
      const tablet = await signIn();
      await refresh({ refreshToken: phone.refreshToken }).expect(200);

      await refresh({ refreshToken: phone.refreshToken }).expect(401);

      await refresh({ refreshToken: tablet.refreshToken }).expect(200);
    });

    it('lets only one of two simultaneous refreshes with the same token through', async () => {
      const tokens = await signIn();

      const results = await Promise.all([
        refresh({ refreshToken: tokens.refreshToken }),
        refresh({ refreshToken: tokens.refreshToken }),
      ]);

      expect(results.map((res) => res.status).sort((a, b) => a - b)).toEqual([
        200, 401,
      ]);
      // If the loser arrives after the winner commits, it counts as reuse
      // and revokes the family too, so at most one live token remains
      const live = await prisma.refreshToken.count({
        where: { usedAt: null, revokedAt: null },
      });
      expect(live).toBeLessThanOrEqual(1);
    });

    it('returns 401 when the account was deleted', async () => {
      const tokens = await signIn();
      await prisma.user.updateMany({ data: { deletedAt: new Date() } });

      await refresh({ refreshToken: tokens.refreshToken }).expect(401);
    });

    it('rejects an access token used as a refresh token', async () => {
      const tokens = await signIn();

      await refresh({ refreshToken: tokens.accessToken }).expect(401);
    });
  });
});
