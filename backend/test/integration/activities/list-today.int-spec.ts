import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { isoWeekday, todayIn } from '@src/common/utils/dates.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';

/** Today in the test user's default time zone, as the server sees it. */
const today = () => todayIn('Asia/Jakarta');

/** Every weekday except today's. */
const otherDays = () =>
  [1, 2, 3, 4, 5, 6, 7].filter((day) => day !== isoWeekday(today()));

describe('GET /api/activities/today', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;
  let userId: string;

  const getToday = (accessToken = token) =>
    request(app.getHttpServer())
      .get('/api/activities/today')
      .set('Authorization', `Bearer ${accessToken}`);

  const signIn = async (email: string): Promise<string> => {
    const res = await request(app.getHttpServer())
      .post('/api/sign-in')
      .send({ email, password: TEST_USER.password })
      .expect(200);
    return res.body.data.accessToken;
  };

  const createRoutine = (
    data: {
      name?: string;
      daysOfWeek?: number[];
      isActive?: boolean;
      deletedAt?: Date;
    } = {},
    owner = userId,
  ) =>
    prisma.routine.create({
      data: {
        userId: owner,
        name: 'Baca buku',
        plannedMinutes: 30,
        isPrio: true,
        daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
        ...data,
      },
    });

  const createActivity = (data: {
    name: string;
    isPrio?: boolean;
    plannedTime?: string;
    date?: Date;
  }) => prisma.activity.create({ data: { userId, date: today(), ...data } });

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    userId = (await createUser(prisma)).id;
    token = await signIn(TEST_USER.email);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('routine activities', () => {
    it("creates today's activity from a routine that repeats today", async () => {
      const routine = await createRoutine();

      const res = await getToday().expect(200);

      expect(res.body.status).toBe('success');
      expect(res.body.data).toEqual([
        {
          id: expect.any(String),
          name: 'Baca buku',
          isPrio: true,
          status: 'PLANNED',
          plannedTime: null,
          plannedMinutes: 30,
          actualMinutes: null,
          routine: { id: routine.id, daysOfWeek: [1, 2, 3, 4, 5, 6, 7] },
        },
      ]);
    });

    it('creates it only once across repeated calls', async () => {
      await createRoutine();

      await getToday().expect(200);
      await Promise.all([getToday().expect(200), getToday().expect(200)]);

      await expect(prisma.activity.count()).resolves.toBe(1);
    });

    it('creates nothing from a routine that does not repeat today', async () => {
      await createRoutine({ daysOfWeek: otherDays() });

      const res = await getToday().expect(200);

      expect(res.body.data).toEqual([]);
    });

    it('creates nothing from a paused or deleted routine', async () => {
      await createRoutine({ isActive: false });
      await createRoutine({ deletedAt: new Date() });

      const res = await getToday().expect(200);

      expect(res.body.data).toEqual([]);
    });

    it("does not bring back today's routine activity after it was deleted", async () => {
      await createRoutine();
      await getToday().expect(200);
      await prisma.activity.updateMany({ data: { deletedAt: new Date() } });

      const res = await getToday().expect(200);

      expect(res.body.data).toEqual([]);
      await expect(prisma.activity.count()).resolves.toBe(1);
    });
  });

  describe('list', () => {
    it('lists starred first, then by planned time with untimed last', async () => {
      await createActivity({ name: 'Side project' });
      await createActivity({
        name: 'Lari sore',
        isPrio: true,
        plannedTime: '17:00',
      });
      await createActivity({
        name: 'Kerja',
        isPrio: true,
        plannedTime: '09:00',
      });
      await createActivity({ name: 'Jepang', plannedTime: '20:00' });

      const res = await getToday().expect(200);

      expect(res.body.data.map((item: { name: string }) => item.name)).toEqual([
        'Kerja',
        'Lari sore',
        'Jepang',
        'Side project',
      ]);
    });

    it('leaves out other days and one-off activities with routine null', async () => {
      await createActivity({ name: 'Kemarin', date: new Date('2020-01-01') });
      await createActivity({ name: 'Hari ini' });

      const res = await getToday().expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0]).toMatchObject({
        name: 'Hari ini',
        routine: null,
      });
    });

    it("never shows another user's activities or routines", async () => {
      const other = await createUser(prisma, { email: 'siti@luang.app' });
      await createRoutine({ name: 'Gym Siti' }, other.id);

      const res = await getToday().expect(200);

      expect(res.body.data).toEqual([]);
      const otherRes = await getToday(await signIn('siti@luang.app')).expect(
        200,
      );
      expect(otherRes.body.data).toHaveLength(1);
    });

    it('returns 401 without an access token', async () => {
      await request(app.getHttpServer())
        .get('/api/activities/today')
        .expect(401);
    });
  });
});
