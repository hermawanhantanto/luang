import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { isoWeekday, toIsoDate, todayIn } from '@src/common/utils/dates.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';

const baca = {
  name: 'Baca 20 halaman',
  plannedTime: '07:00',
  plannedMinutes: 30,
  isPrio: true,
};

/** Today in the test user's default time zone, as the server sees it. */
const today = () => todayIn('Asia/Jakarta');

/** Every weekday except today's, so a routine never runs today. */
const otherDays = () =>
  [1, 2, 3, 4, 5, 6, 7].filter((day) => day !== isoWeekday(today()));

describe('POST /api/activities', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;

  const post = (body: object, accessToken = token) =>
    request(app.getHttpServer())
      .post('/api/activities')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(body);

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    await createUser(prisma);
    const res = await request(app.getHttpServer())
      .post('/api/sign-in')
      .send({ email: TEST_USER.email, password: TEST_USER.password })
      .expect(200);
    token = res.body.data.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('one-off activity', () => {
    it('saves it for today and returns it with 201', async () => {
      const res = await post(baca).expect(201);

      expect(res.body.status).toBe('success');
      expect(res.body.message).toBe('Activity added');
      expect(res.body.data).toEqual({
        activity: {
          id: expect.any(String),
          routineId: null,
          date: toIsoDate(today()),
          ...baca,
          status: 'PLANNED',
        },
        routine: null,
      });
      await expect(prisma.routine.count()).resolves.toBe(0);
    });

    it('saves only a name, with no plan and no star', async () => {
      const res = await post({ name: 'Jalan sore' }).expect(201);

      expect(res.body.data.activity).toMatchObject({
        name: 'Jalan sore',
        plannedTime: null,
        plannedMinutes: null,
        isPrio: false,
      });
    });

    it('has no limit on starred activities', async () => {
      for (const name of ['A', 'B', 'C', 'D']) {
        await post({ name, isPrio: true }).expect(201);
      }

      await expect(
        prisma.activity.count({ where: { isPrio: true } }),
      ).resolves.toBe(4);
    });
  });

  describe('routine', () => {
    it("saves the routine and today's linked activity when today is a repeat day", async () => {
      const res = await post({
        ...baca,
        repeatDays: [1, 2, 3, 4, 5, 6, 7],
      }).expect(201);

      const { activity, routine } = res.body.data;
      expect(routine).toEqual({
        id: expect.any(String),
        ...baca,
        daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
        isActive: true,
      });
      expect(activity).toMatchObject({
        ...baca,
        routineId: routine.id,
        date: toIsoDate(today()),
      });
    });

    it('saves only the routine when today is not a repeat day', async () => {
      const res = await post({ ...baca, repeatDays: otherDays() }).expect(201);

      expect(res.body.data.activity).toBeNull();
      expect(res.body.data.routine.daysOfWeek).toEqual(otherDays());
      await expect(prisma.activity.count()).resolves.toBe(0);
    });

    it('stores the repeat days sorted', async () => {
      const res = await post({ ...baca, repeatDays: [7, 6] }).expect(201);

      expect(res.body.data.routine.daysOfWeek).toEqual([6, 7]);
    });
  });

  describe('edge cases', () => {
    it('rejects a second activity from the same routine on the same day', async () => {
      const res = await post({
        ...baca,
        repeatDays: [1, 2, 3, 4, 5, 6, 7],
      }).expect(201);
      const { routine, activity } = res.body.data;
      await prisma.activity.update({
        where: { id: activity.id },
        data: { deletedAt: new Date() },
      });

      await expect(
        prisma.activity.create({
          data: {
            userId: (await prisma.user.findFirstOrThrow()).id,
            routineId: routine.id,
            date: today(),
            name: baca.name,
          },
        }),
      ).rejects.toThrow();
    });

    it('ignores userId, status and date sent by the client', async () => {
      const other = await createUser(prisma, { email: 'siti@luang.app' });

      const res = await post({
        ...baca,
        userId: other.id,
        status: 'DONE',
        date: '2020-01-01',
      }).expect(201);

      expect(res.body.data.activity.status).toBe('PLANNED');
      expect(res.body.data.activity.date).toBe(toIsoDate(today()));
      await expect(
        prisma.activity.count({ where: { userId: other.id } }),
      ).resolves.toBe(0);
    });

    it('saves nothing and returns 400 with the validation message', async () => {
      const res = await post({ ...baca, repeatDays: [] }).expect(400);

      expect(res.body).toEqual({
        status: 'error',
        data: null,
        message: 'repeatDays: Pick at least one repeat day',
      });
      await expect(prisma.routine.count()).resolves.toBe(0);
      await expect(prisma.activity.count()).resolves.toBe(0);
    });

    it('returns 401 without an access token', async () => {
      await request(app.getHttpServer())
        .post('/api/activities')
        .send(baca)
        .expect(401);
    });
  });
});
