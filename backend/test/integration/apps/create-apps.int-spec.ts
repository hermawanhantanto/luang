import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';

const tiktok = {
  packageName: 'com.zhiliaoapp.musically',
  label: 'TikTok',
  limitMinutes: 30,
};
const instagram = {
  packageName: 'com.instagram.android',
  label: 'Instagram',
  limitMinutes: 45,
};

describe('POST /api/apps', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;

  const post = (body: object, accessToken = token) =>
    request(app.getHttpServer())
      .post('/api/apps')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(body);

  /** Signs a user in and returns the access token. */
  const signIn = async (email: string): Promise<string> => {
    const res = await request(app.getHttpServer())
      .post('/api/sign-in')
      .send({ email, password: TEST_USER.password })
      .expect(200);
    return res.body.data.accessToken;
  };

  const storedApps = () =>
    prisma.app.findMany({
      orderBy: { packageName: 'asc' },
      select: {
        userId: true,
        packageName: true,
        label: true,
        limitMinutes: true,
        isActive: true,
      },
    });

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    await createUser(prisma);
    token = await signIn(TEST_USER.email);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('happy path', () => {
    it('saves the apps as active and returns them with 201', async () => {
      const res = await post({ apps: [tiktok, instagram] }).expect(201);

      expect(res.body.status).toBe('success');
      expect(res.body.message).toBe('Apps added');
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data).toEqual(
        expect.arrayContaining([
          { id: expect.any(String), ...tiktok, isActive: true },
          { id: expect.any(String), ...instagram, isActive: true },
        ]),
      );
      await expect(storedApps()).resolves.toHaveLength(2);
    });

    it('skips an app the user already has and keeps its old limit', async () => {
      await post({ apps: [tiktok] }).expect(201);

      const res = await post({
        apps: [{ ...tiktok, limitMinutes: 90 }, instagram],
      }).expect(201);

      expect(res.body.data).toEqual([
        { id: expect.any(String), ...instagram, isActive: true },
      ]);
      const stored = await storedApps();
      expect(stored).toHaveLength(2);
      expect(
        stored.find((row) => row.packageName === tiktok.packageName)
          ?.limitMinutes,
      ).toBe(30);
    });

    it('returns an empty list when every app already exists', async () => {
      await post({ apps: [tiktok] }).expect(201);

      const res = await post({ apps: [tiktok] }).expect(201);

      expect(res.body.data).toEqual([]);
    });

    it('lets two users limit the same app', async () => {
      const other = await createUser(prisma, { email: 'siti@luang.app' });
      await post({ apps: [tiktok] }).expect(201);

      await post({ apps: [tiktok] }, await signIn('siti@luang.app')).expect(
        201,
      );

      const stored = await storedApps();
      expect(stored.map((row) => row.userId)).toContain(other.id);
      expect(stored).toHaveLength(2);
    });
  });

  describe('edge cases', () => {
    it('ignores isActive and userId sent by the client', async () => {
      const other = await createUser(prisma, { email: 'siti@luang.app' });

      await post({
        apps: [{ ...tiktok, isActive: false, userId: other.id }],
      }).expect(201);

      const [stored] = await storedApps();
      expect(stored.isActive).toBe(true);
      expect(stored.userId).not.toBe(other.id);
    });

    it('saves nothing when one app in the list is invalid', async () => {
      await post({
        apps: [tiktok, { ...instagram, limitMinutes: 0 }],
      }).expect(400);

      await expect(storedApps()).resolves.toEqual([]);
    });

    it('returns 400 with the validation message', async () => {
      const res = await post({ apps: [] }).expect(400);

      expect(res.body).toEqual({
        status: 'error',
        data: null,
        message: 'apps: Send at least one app',
      });
    });

    it('returns 401 without an access token', async () => {
      await request(app.getHttpServer())
        .post('/api/apps')
        .send({ apps: [tiktok] })
        .expect(401);
    });
  });
});
