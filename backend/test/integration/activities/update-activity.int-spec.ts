import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { todayIn } from '@src/common/utils/dates.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';

const MISSING_ID = '019b1c3e-7a2b-7c4d-8e5f-0a1b2c3d4e5f';

describe('PATCH and DELETE /api/activities/:id', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;
  let userId: string;

  const patch = (id: string, body: object, accessToken = token) =>
    request(app.getHttpServer())
      .patch(`/api/activities/${id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(body);

  const remove = (id: string, accessToken = token) =>
    request(app.getHttpServer())
      .delete(`/api/activities/${id}`)
      .set('Authorization', `Bearer ${accessToken}`);

  const getToday = () =>
    request(app.getHttpServer())
      .get('/api/activities/today')
      .set('Authorization', `Bearer ${token}`);

  const createActivity = (
    data: { date?: Date; routineId?: string; deletedAt?: Date } = {},
    owner = userId,
  ) =>
    prisma.activity.create({
      data: {
        userId: owner,
        date: todayIn('Asia/Jakarta'),
        name: 'Baca buku',
        plannedMinutes: 30,
        isPrio: true,
        ...data,
      },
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

  describe('PATCH', () => {
    it('ticks an activity with the time spent and returns it', async () => {
      const activity = await createActivity();

      const res = await patch(activity.id, {
        status: 'DONE',
        actualMinutes: 45,
      }).expect(200);

      expect(res.body.message).toBe('Activity updated');
      expect(res.body.data).toEqual({
        id: activity.id,
        name: 'Baca buku',
        isPrio: true,
        status: 'DONE',
        plannedTime: null,
        plannedMinutes: 30,
        actualMinutes: 45,
        routine: null,
      });
      const stored = await prisma.activity.findUniqueOrThrow({
        where: { id: activity.id },
      });
      expect(stored.doneAt).toBeInstanceOf(Date);
    });

    it('changes the time when ticked again', async () => {
      const activity = await createActivity();
      await patch(activity.id, { status: 'DONE', actualMinutes: 30 }).expect(
        200,
      );

      const res = await patch(activity.id, {
        status: 'DONE',
        actualMinutes: 60,
      }).expect(200);

      expect(res.body.data.actualMinutes).toBe(60);
    });

    it('unticks it and clears the time', async () => {
      const activity = await createActivity();
      await patch(activity.id, { status: 'DONE', actualMinutes: 30 }).expect(
        200,
      );

      const res = await patch(activity.id, { status: 'PLANNED' }).expect(200);

      expect(res.body.data).toMatchObject({
        status: 'PLANNED',
        actualMinutes: null,
      });
      const stored = await prisma.activity.findUniqueOrThrow({
        where: { id: activity.id },
      });
      expect(stored.doneAt).toBeNull();
    });

    it('ignores a new name or plan sent with the tick', async () => {
      const activity = await createActivity();

      await patch(activity.id, {
        status: 'DONE',
        actualMinutes: 30,
        name: 'Ganti nama',
        plannedMinutes: 90,
      }).expect(200);

      const stored = await prisma.activity.findUniqueOrThrow({
        where: { id: activity.id },
      });
      expect(stored.name).toBe('Baca buku');
      expect(stored.plannedMinutes).toBe(30);
    });

    it('returns 400 when DONE has no time', async () => {
      const activity = await createActivity();

      const res = await patch(activity.id, { status: 'DONE' }).expect(400);

      expect(res.body.message).toBe(
        'actualMinutes: Actual minutes must be a whole number',
      );
    });
  });

  describe('DELETE', () => {
    it("soft deletes it and removes it from today's list", async () => {
      const activity = await createActivity();

      const res = await remove(activity.id).expect(200);

      expect(res.body).toEqual({
        status: 'success',
        data: null,
        message: 'Activity deleted',
      });
      const stored = await prisma.activity.findUniqueOrThrow({
        where: { id: activity.id },
      });
      expect(stored.deletedAt).toBeInstanceOf(Date);
      await getToday()
        .expect(200)
        .expect((r) => {
          expect(r.body.data).toEqual([]);
        });
    });

    it('keeps a deleted routine activity from coming back today', async () => {
      const routine = await prisma.routine.create({
        data: { userId, name: 'Baca buku', daysOfWeek: [1, 2, 3, 4, 5, 6, 7] },
      });
      const [activity] = (await getToday().expect(200)).body.data;

      await remove(activity.id).expect(200);

      const res = await getToday().expect(200);
      expect(res.body.data).toEqual([]);
      await expect(
        prisma.activity.count({ where: { routineId: routine.id } }),
      ).resolves.toBe(1);
    });
  });

  describe('rules for both', () => {
    it("returns 404 for another user's activity and leaves it alone", async () => {
      const other = await createUser(prisma, { email: 'siti@luang.app' });
      const activity = await createActivity({}, other.id);

      const res = await patch(activity.id, {
        status: 'DONE',
        actualMinutes: 30,
      }).expect(404);
      await remove(activity.id).expect(404);

      expect(res.body.message).toBe('Activity not found');
      const stored = await prisma.activity.findUniqueOrThrow({
        where: { id: activity.id },
      });
      expect(stored.status).toBe('PLANNED');
      expect(stored.deletedAt).toBeNull();
    });

    it('returns 404 for a deleted or unknown activity', async () => {
      const deleted = await createActivity({ deletedAt: new Date() });

      await patch(deleted.id, { status: 'PLANNED' }).expect(404);
      await remove(deleted.id).expect(404);
      await remove(MISSING_ID).expect(404);
    });

    it('returns 409 for an activity from a closed day', async () => {
      const activity = await createActivity({ date: new Date('2020-01-01') });

      const res = await patch(activity.id, {
        status: 'DONE',
        actualMinutes: 30,
      }).expect(409);
      await remove(activity.id).expect(409);

      expect(res.body.message).toBe(
        'This day is already closed, so its activities can no longer change',
      );
    });

    it('returns 400 for an ID that is not a UUID', async () => {
      const res = await remove('123').expect(400);

      expect(res.body.message).toBe('Activity ID must be a valid ID');
    });

    it('returns 401 without an access token', async () => {
      await request(app.getHttpServer())
        .delete(`/api/activities/${MISSING_ID}`)
        .expect(401);
    });
  });
});
