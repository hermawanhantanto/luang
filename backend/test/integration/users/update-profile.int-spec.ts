import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import { resetDatabase } from '../../helpers/reset-database.js';

describe('PATCH /api/me', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;

  const patch = (body?: object) => {
    const req = request(app.getHttpServer())
      .patch('/api/me')
      .set('Authorization', `Bearer ${token}`);
    return body === undefined ? req : req.send(body);
  };

  const storedUser = () =>
    prisma.user.findFirstOrThrow({
      select: { name: true, email: true, dateBirth: true, gender: true },
    });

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

  describe('happy path', () => {
    it('saves the onboarding data and returns remaining hours', async () => {
      const res = await patch({
        dateOfBirth: '2001-03-14',
        gender: 'MALE',
      }).expect(200);

      expect(res.body).toEqual({
        status: 'success',
        data: {
          name: TEST_USER.name,
          email: TEST_USER.email,
          dateOfBirth: '2001-03-14',
          gender: 'MALE',
          remainingHours: expect.any(Number),
        },
        message: 'Profile updated',
      });
      expect(res.body.data.remainingHours).toBeGreaterThan(0);
      await expect(storedUser()).resolves.toMatchObject({
        dateBirth: new Date('2001-03-14'),
        gender: 'MALE',
      });
    });

    it('changes only the name when only the name is sent', async () => {
      await patch({ dateOfBirth: '2001-03-14', gender: 'FEMALE' }).expect(200);

      await patch({ name: '  Budi  ' }).expect(200);

      await expect(storedUser()).resolves.toEqual({
        name: 'Budi',
        email: TEST_USER.email,
        dateBirth: new Date('2001-03-14'),
        gender: 'FEMALE',
      });
    });

    it('clears gender when it is sent as null', async () => {
      await patch({ gender: 'FEMALE' }).expect(200);

      const res = await patch({ gender: null }).expect(200);

      expect(res.body.data.gender).toBeNull();
    });

    it('returns the same profile from GET /api/me', async () => {
      const updated = await patch({ dateOfBirth: '2001-03-14' }).expect(200);

      const me = await request(app.getHttpServer())
        .get('/api/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(me.body.data).toEqual(updated.body.data);
    });
  });

  describe('edge cases', () => {
    it('changes nothing for an empty body', async () => {
      const before = await prisma.user.findFirstOrThrow();

      await patch({}).expect(200);
      await patch().expect(200);

      const after = await prisma.user.findFirstOrThrow();
      expect(after.updatedAt).toEqual(before.updatedAt);
    });

    it('ignores fields that cannot be changed here', async () => {
      await patch({ email: 'other@luang.app', passwordHash: 'x' }).expect(200);

      const user = await prisma.user.findFirstOrThrow();
      expect(user.email).toBe(TEST_USER.email);
      expect(user.passwordHash).not.toBe('x');
    });

    it.each([
      [{ name: '' }, 'name: Name cannot be empty'],
      [
        { dateOfBirth: '14/03/2001' },
        'dateOfBirth: Date of birth must be a valid date in YYYY-MM-DD format',
      ],
      [
        { dateOfBirth: '2999-01-01' },
        'dateOfBirth: Date of birth cannot be in the future',
      ],
      [{ gender: 'male' }, 'gender: Gender must be MALE or FEMALE'],
    ])('returns 400 for %j and saves nothing', async (body, message) => {
      const res = await patch({ name: 'Changed', ...body }).expect(400);

      expect(res.body).toEqual({ status: 'error', data: null, message });
      await expect(storedUser()).resolves.toMatchObject({
        name: TEST_USER.name,
      });
    });

    it('returns 401 without an access token', async () => {
      await request(app.getHttpServer())
        .patch('/api/me')
        .send({ name: 'Budi' })
        .expect(401);
    });
  });
});
