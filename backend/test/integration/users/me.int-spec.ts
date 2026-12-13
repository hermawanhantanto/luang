import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';
import { TEST_JWT_SECRET } from '../../helpers/use-test-database.js';
import { AUTH_ERRORS } from '@src/auth/auth.constants.js';

describe('GET /api/me (JWT guard)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwt: JwtService;

  const me = (authorization?: string) => {
    const req = request(app.getHttpServer()).get('/api/me');
    return authorization ? req.set('Authorization', authorization) : req;
  };

  /** Signs the test user in and returns the access token. */
  const accessToken = async (): Promise<string> => {
    const res = await request(app.getHttpServer())
      .post('/api/sign-in')
      .send({ email: TEST_USER.email, password: TEST_USER.password })
      .expect(200);
    return res.body.data.accessToken;
  };

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    jwt = app.get(JwtService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('happy path', () => {
    it('returns the signed-in user for a valid access token', async () => {
      await createUser(prisma);
      const token = await accessToken();

      const res = await me(`Bearer ${token}`).expect(200);

      expect(res.body).toEqual({
        status: 'success',
        data: {
          name: TEST_USER.name,
          email: TEST_USER.email,
          dateOfBirth: null,
          gender: null,
          remainingHours: null,
        },
        message: 'Success',
      });
    });
  });

  describe('edge cases', () => {
    const missing = {
      status: 'error',
      data: null,
      message: AUTH_ERRORS.MISSING_ACCESS_TOKEN,
    };
    const invalid = {
      status: 'error',
      data: null,
      message: AUTH_ERRORS.INVALID_ACCESS_TOKEN,
    };

    it('returns 401 without an Authorization header', async () => {
      const res = await me().expect(401);

      expect(res.body).toEqual(missing);
    });

    it('returns 401 for a scheme other than Bearer', async () => {
      await me('Basic abc').expect(401);
    });

    it('returns 401 for a malformed token', async () => {
      const res = await me('Bearer not.a.jwt').expect(401);

      expect(res.body).toEqual(invalid);
    });

    it('returns 401 for a token signed with another secret', async () => {
      const user = await createUser(prisma);
      const forged = await jwt.signAsync(
        { sub: user.id },
        { secret: 'attacker-secret-that-is-at-least-32-chars' },
      );

      const res = await me(`Bearer ${forged}`).expect(401);

      expect(res.body).toEqual(invalid);
    });

    it('returns 401 for an expired token', async () => {
      const user = await createUser(prisma);
      const expired = await new JwtService({
        secret: TEST_JWT_SECRET,
      }).signAsync({ sub: user.id, exp: Math.floor(Date.now() / 1000) - 60 });

      const res = await me(`Bearer ${expired}`).expect(401);

      expect(res.body).toEqual(invalid);
    });

    it('returns 401 for a refresh token sent as the access token', async () => {
      await createUser(prisma);
      const res = await request(app.getHttpServer())
        .post('/api/sign-in')
        .send({ email: TEST_USER.email, password: TEST_USER.password });

      await me(`Bearer ${res.body.data.refreshToken}`).expect(401);
    });

    it('returns 401 once the account is deleted, even with a valid token', async () => {
      await createUser(prisma);
      const token = await accessToken();
      await prisma.user.updateMany({ data: { deletedAt: new Date() } });

      const res = await me(`Bearer ${token}`).expect(401);

      expect(res.body).toEqual(invalid);
    });

    it('keeps sign-up, sign-in, refresh and health open without a token', async () => {
      const server = app.getHttpServer();
      await request(server).post('/api/sign-up').send({}).expect(400);
      await request(server).post('/api/sign-in').send({}).expect(400);
      await request(server).post('/api/refresh-token').send({}).expect(400);
      await request(server).get('/health').expect(200);
    });
  });
});
