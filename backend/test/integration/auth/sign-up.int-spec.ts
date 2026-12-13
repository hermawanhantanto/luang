import type { INestApplication } from '@nestjs/common';
import bcrypt from 'bcrypt';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { resetDatabase } from '../../helpers/reset-database.js';
import { AUTH_ERRORS } from '@src/auth/auth.constants.js';

const valid = {
  name: 'Budi Santoso',
  email: 'budi@luang.app',
  password: 'Rahasia#123',
};

describe('POST /api/sign-up', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const signUp = (body: object) =>
    request(app.getHttpServer()).post('/api/sign-up').send(body);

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
    it('returns 201 with name, email and the success message', async () => {
      const res = await signUp(valid).expect(201);

      expect(res.body).toEqual({
        status: 'success',
        data: { name: 'Budi Santoso', email: 'budi@luang.app' },
        message: 'Successfully signed up',
      });
    });

    it('saves the user with a bcrypt hash, no birth date and the Jakarta time zone', async () => {
      await signUp(valid).expect(201);

      const user = await prisma.user.findFirstOrThrow({
        where: { email: valid.email },
      });
      expect(user.name).toBe('Budi Santoso');
      expect(user.passwordHash).not.toBe(valid.password);
      await expect(
        bcrypt.compare(valid.password, user.passwordHash),
      ).resolves.toBe(true);
      expect(user.dateBirth).toBeNull();
      expect(user.timezone).toBe('Asia/Jakarta');
      expect(user.deletedAt).toBeNull();
    });

    it('stores the email trimmed and lowercased', async () => {
      const res = await signUp({
        ...valid,
        email: '  Budi@Luang.APP ',
      }).expect(201);

      expect(res.body.data.email).toBe('budi@luang.app');
      await expect(
        prisma.user.count({ where: { email: 'budi@luang.app' } }),
      ).resolves.toBe(1);
    });
  });

  describe('validation path', () => {
    it.each([
      ['an empty body', {}, 'name: Name is required'],
      [
        'a missing name',
        { email: valid.email, password: valid.password },
        'name: Name is required',
      ],
      [
        'a missing email',
        { name: valid.name, password: valid.password },
        'email: Email is required',
      ],
      [
        'a missing password',
        { name: valid.name, email: valid.email },
        'password: Password is required',
      ],
      [
        'an invalid email',
        { ...valid, email: 'budi@luang' },
        'email: Email must be a valid email address',
      ],
      [
        'a password under 8 characters',
        { ...valid, password: 'Ra#1abc' },
        'password: Password must be at least 8 characters',
      ],
      [
        'a password without an uppercase letter',
        { ...valid, password: 'rahasia#123' },
        'password: Password must contain at least one uppercase letter',
      ],
      [
        'a password without a number',
        { ...valid, password: 'Rahasia#abc' },
        'password: Password must contain at least one number',
      ],
      [
        'a password without a symbol',
        { ...valid, password: 'Rahasia1234' },
        'password: Password must contain at least one symbol',
      ],
    ])('returns 400 for %s', async (_case, body, message) => {
      const res = await signUp(body).expect(400);

      expect(res.body).toEqual({ status: 'error', data: null, message });
      await expect(prisma.user.count()).resolves.toBe(0);
    });
  });

  describe('edge cases', () => {
    it('returns 409 when the email is already registered', async () => {
      await signUp(valid).expect(201);

      const res = await signUp({ ...valid, name: 'Budi Lain' }).expect(409);

      expect(res.body).toEqual({
        status: 'error',
        data: null,
        message: AUTH_ERRORS.EMAIL_TAKEN,
      });
      await expect(prisma.user.count()).resolves.toBe(1);
    });

    it('returns 409 for the same email in different letter case', async () => {
      await signUp(valid).expect(201);

      await signUp({ ...valid, email: 'BUDI@LUANG.APP' }).expect(409);
    });

    it('lets only one of two simultaneous signups with the same email through', async () => {
      const results = await Promise.all([signUp(valid), signUp(valid)]);

      expect(results.map((res) => res.status).sort((a, b) => a - b)).toEqual([
        201, 409,
      ]);
      await expect(prisma.user.count()).resolves.toBe(1);
    });

    it('allows signing up again with the email of a deleted account', async () => {
      await prisma.user.create({
        data: {
          name: 'Akun Lama',
          email: valid.email,
          passwordHash: 'old-hash',
          deletedAt: new Date(),
        },
      });

      await signUp(valid).expect(201);

      await expect(
        prisma.user.count({ where: { email: valid.email } }),
      ).resolves.toBe(2);
    });

    it('returns 400 for a name made only of spaces', async () => {
      const res = await signUp({ ...valid, name: '   ' }).expect(400);

      expect(res.body.message).toBe('name: Name is required');
    });

    it('returns 400 for a password over 72 bytes', async () => {
      const res = await signUp({
        ...valid,
        password: 'Aa1#' + '😀'.repeat(18),
      }).expect(400);

      expect(res.body.message).toBe(
        'password: Password must be at most 72 bytes',
      );
    });

    it('ignores a passwordHash sent in the body', async () => {
      await signUp({ ...valid, passwordHash: 'hacked' }).expect(201);

      const user = await prisma.user.findFirstOrThrow({
        where: { email: valid.email },
      });
      expect(user.passwordHash).not.toBe('hacked');
      await expect(
        bcrypt.compare(valid.password, user.passwordHash),
      ).resolves.toBe(true);
    });

    it('never returns the password or its hash', async () => {
      const res = await signUp(valid).expect(201);

      const body = JSON.stringify(res.body);
      expect(body).not.toContain(valid.password);
      expect(body).not.toContain('passwordHash');
      expect(body).not.toContain('$2b$');
    });
  });
});
