import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';

describe('GET /api/apps', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;
  let userId: string;

  const getApps = (accessToken = token) =>
    request(app.getHttpServer())
      .get('/api/apps')
      .set('Authorization', `Bearer ${accessToken}`);

  const createApp = (
    data: {
      packageName: string;
      label: string;
      limitMinutes?: number;
      isActive?: boolean;
      deletedAt?: Date;
    },
    owner = userId,
  ) =>
    prisma.app.create({
      data: { userId: owner, limitMinutes: 30, ...data },
    });

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    userId = (await createUser(prisma)).id;
    const res = await request(app.getHttpServer())
      .post('/api/sign-in')
      .send({ email: TEST_USER.email, password: TEST_USER.password })
      .expect(200);
    token = res.body.data.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns the user's apps sorted by label", async () => {
    const youtube = await createApp({
      packageName: 'com.google.android.youtube',
      label: 'YouTube',
      limitMinutes: 60,
    });
    const instagram = await createApp({
      packageName: 'com.instagram.android',
      label: 'Instagram',
      limitMinutes: 45,
    });

    const res = await getApps().expect(200);

    expect(res.body.status).toBe('success');
    expect(res.body.data).toEqual([
      {
        id: instagram.id,
        packageName: 'com.instagram.android',
        label: 'Instagram',
        limitMinutes: 45,
        isActive: true,
      },
      {
        id: youtube.id,
        packageName: 'com.google.android.youtube',
        label: 'YouTube',
        limitMinutes: 60,
        isActive: true,
      },
    ]);
  });

  it('includes paused apps and leaves out deleted ones', async () => {
    await createApp({
      packageName: 'com.zhiliaoapp.musically',
      label: 'TikTok',
      isActive: false,
    });
    await createApp({
      packageName: 'com.instagram.android',
      label: 'Instagram',
      deletedAt: new Date(),
    });

    const res = await getApps().expect(200);

    expect(res.body.data).toEqual([
      expect.objectContaining({ label: 'TikTok', isActive: false }),
    ]);
  });

  it('returns an empty list when the user has no apps', async () => {
    const res = await getApps().expect(200);

    expect(res.body.data).toEqual([]);
  });

  it("never shows another user's apps", async () => {
    const other = await createUser(prisma, { email: 'siti@luang.app' });
    await createApp(
      { packageName: 'com.zhiliaoapp.musically', label: 'TikTok' },
      other.id,
    );

    const res = await getApps().expect(200);

    expect(res.body.data).toEqual([]);
  });

  it('returns 401 without an access token', async () => {
    await request(app.getHttpServer()).get('/api/apps').expect(401);
  });
});
