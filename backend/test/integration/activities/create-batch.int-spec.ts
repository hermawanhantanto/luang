import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { isoWeekday, toIsoDate, todayIn } from '@src/common/utils/dates.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';

/** Today in the test user's default time zone, as the server sees it. */
const today = () => todayIn('Asia/Jakarta');

const walk = {
  name: 'Jalan pagi',
  plannedMinutes: 30,
  repeatDays: [1, 2, 3, 4, 5, 6, 7],
};
const design = {
  name: 'Revisi desain klien',
  plannedTime: '09:00',
  plannedMinutes: 180,
  isPrio: true,
};

describe('POST /api/activities/batch', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;

  const post = (body: object, accessToken = token) =>
    request(app.getHttpServer())
      .post('/api/activities/batch')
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

  it('saves a routine and a one-off activity together with 201', async () => {
    const res = await post({ activities: [walk, design] }).expect(201);

    expect(res.body.status).toBe('success');
    expect(res.body.message).toBe('Activities added');
    expect(res.body.data.skipped).toEqual([]);
    expect(res.body.data.created).toEqual([
      {
        activity: expect.objectContaining({
          name: 'Jalan pagi',
          date: toIsoDate(today()),
          routineId: expect.any(String),
        }),
        routine: expect.objectContaining({
          name: 'Jalan pagi',
          daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
        }),
      },
      {
        activity: expect.objectContaining({ ...design, routineId: null }),
        routine: null,
      },
    ]);
    await expect(prisma.activity.count()).resolves.toBe(2);
    await expect(prisma.routine.count()).resolves.toBe(1);
  });

  it('saves only the routine when it does not run today', async () => {
    const otherDay = (isoWeekday(today()) % 7) + 1;

    const res = await post({
      activities: [{ name: 'Les gitar', repeatDays: [otherDay] }],
    }).expect(201);

    expect(res.body.data.created[0].activity).toBeNull();
    await expect(prisma.activity.count()).resolves.toBe(0);
  });

  it('skips what the user already has, so a retried save adds nothing', async () => {
    await post({ activities: [walk, design] }).expect(201);

    const retry = await post({ activities: [walk, design] }).expect(201);

    expect(retry.body.data).toEqual({
      created: [],
      skipped: ['Jalan pagi', 'Revisi desain klien'],
    });
    await expect(prisma.activity.count()).resolves.toBe(2);
    await expect(prisma.routine.count()).resolves.toBe(1);
  });

  it('rejects a bad activity with 400 and saves none of the batch', async () => {
    const res = await post({
      activities: [walk, { name: 'Tidur siang', plannedMinutes: 0 }],
    }).expect(400);

    expect(res.body).toEqual({
      status: 'error',
      data: null,
      message:
        'activities.1.plannedMinutes: Planned minutes must be at least 1',
    });
    await expect(prisma.activity.count()).resolves.toBe(0);
    await expect(prisma.routine.count()).resolves.toBe(0);
  });

  it('rejects an empty batch with 400', async () => {
    const res = await post({ activities: [] }).expect(400);

    expect(res.body.message).toBe('activities: Send at least one activity');
  });

  it('answers 401 without a token', async () => {
    await post({ activities: [walk] }, 'not-a-token').expect(401);
  });
});
