import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import bcrypt from 'bcrypt';
import { AUTH_ERRORS, SALT_ROUNDS } from '@src/auth/auth.constants.js';
import { AuthService } from '@src/auth/auth.service.js';
import { Prisma } from '@src/generated/prisma/client.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { TokensService } from '@src/auth/tokens.service.js';

const input = {
  name: 'Budi Santoso',
  email: 'budi@luang.app',
  password: 'Rahasia#123',
};

describe('AuthService', () => {
  describe('signUp', () => {
    const prisma = {
      user: { findFirst: vi.fn(), create: vi.fn() },
    };
    let service: AuthService;

    beforeEach(async () => {
      vi.resetAllMocks();
      prisma.user.create.mockImplementation(({ data }) =>
        Promise.resolve({ name: data.name, email: data.email }),
      );

      const moduleRef = await Test.createTestingModule({
        providers: [
          AuthService,
          { provide: PrismaService, useValue: prisma },
          { provide: TokensService, useValue: { issue: vi.fn() } },
        ],
      }).compile();
      service = moduleRef.get(AuthService);
    });

    describe('happy path', () => {
      it('creates the user and returns only name and email', async () => {
        prisma.user.findFirst.mockResolvedValue(null);

        await expect(service.signUp(input)).resolves.toEqual({
          name: 'Budi Santoso',
          email: 'budi@luang.app',
        });
      });

      it('stores a bcrypt hash of the password, never the password itself', async () => {
        prisma.user.findFirst.mockResolvedValue(null);

        await service.signUp(input);

        const { data } = prisma.user.create.mock.calls[0][0];
        expect(data).not.toHaveProperty('password');
        expect(data.passwordHash).not.toBe(input.password);
        expect(bcrypt.getRounds(data.passwordHash)).toBe(SALT_ROUNDS);
        await expect(
          bcrypt.compare(input.password, data.passwordHash),
        ).resolves.toBe(true);
      });

      it('selects only name and email from the database', async () => {
        prisma.user.findFirst.mockResolvedValue(null);

        await service.signUp(input);

        expect(prisma.user.create.mock.calls[0][0].select).toEqual({
          name: true,
          email: true,
        });
      });
    });

    describe('edge cases', () => {
      it('looks up the email among active users only', async () => {
        prisma.user.findFirst.mockResolvedValue(null);

        await service.signUp(input);

        expect(prisma.user.findFirst).toHaveBeenCalledWith(
          expect.objectContaining({
            where: { email: 'budi@luang.app', deletedAt: null },
          }),
        );
      });

      it('throws 409 and creates nothing when the email is taken', async () => {
        prisma.user.findFirst.mockResolvedValue({ id: 'existing-user' });

        await expect(service.signUp(input)).rejects.toThrow(
          new ConflictException(AUTH_ERRORS.EMAIL_TAKEN),
        );
        expect(prisma.user.create).not.toHaveBeenCalled();
      });

      it('throws 409 when another signup takes the email first (P2002)', async () => {
        prisma.user.findFirst.mockResolvedValue(null);
        prisma.user.create.mockRejectedValue(
          new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
            code: 'P2002',
            clientVersion: 'test',
          }),
        );

        await expect(service.signUp(input)).rejects.toThrow(
          new ConflictException(AUTH_ERRORS.EMAIL_TAKEN),
        );
      });

      it('rethrows any other database error', async () => {
        const failure = new Error('connection lost');
        prisma.user.findFirst.mockResolvedValue(null);
        prisma.user.create.mockRejectedValue(failure);

        await expect(service.signUp(input)).rejects.toBe(failure);
      });
    });
  });

  describe('signIn', () => {
    const credentials = { email: 'budi@luang.app', password: 'Rahasia#123' };
    const tokens = { accessToken: 'access', refreshToken: 'refresh' };
    const prisma = { user: { findFirst: vi.fn() } };
    const tokensService = { issue: vi.fn() };
    let service: AuthService;
    let passwordHash: string;

    beforeAll(async () => {
      passwordHash = await bcrypt.hash(credentials.password, 4);
    });

    beforeEach(async () => {
      vi.resetAllMocks();
      tokensService.issue.mockResolvedValue(tokens);

      const moduleRef = await Test.createTestingModule({
        providers: [
          AuthService,
          { provide: PrismaService, useValue: prisma },
          { provide: TokensService, useValue: tokensService },
        ],
      }).compile();
      service = moduleRef.get(AuthService);
    });

    describe('happy path', () => {
      it('returns a token pair for the right email and password', async () => {
        prisma.user.findFirst.mockResolvedValue({ id: 'user-1', passwordHash });

        await expect(service.signIn(credentials)).resolves.toEqual(tokens);
        expect(tokensService.issue).toHaveBeenCalledWith('user-1');
      });
    });

    describe('edge cases', () => {
      it('looks up the email among active users only', async () => {
        prisma.user.findFirst.mockResolvedValue({ id: 'user-1', passwordHash });

        await service.signIn(credentials);

        expect(prisma.user.findFirst).toHaveBeenCalledWith(
          expect.objectContaining({
            where: { email: 'budi@luang.app', deletedAt: null },
          }),
        );
      });

      it('throws 401 for a wrong password and issues no tokens', async () => {
        prisma.user.findFirst.mockResolvedValue({ id: 'user-1', passwordHash });

        await expect(
          service.signIn({ ...credentials, password: 'Salah#123' }),
        ).rejects.toThrow(
          new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS),
        );
        expect(tokensService.issue).not.toHaveBeenCalled();
      });

      it('throws the same 401 for an unknown email', async () => {
        prisma.user.findFirst.mockResolvedValue(null);

        await expect(service.signIn(credentials)).rejects.toThrow(
          new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS),
        );
        expect(tokensService.issue).not.toHaveBeenCalled();
      });

      it('still runs a bcrypt compare when the email is unknown', async () => {
        prisma.user.findFirst.mockResolvedValue(null);
        const compare = vi.spyOn(bcrypt, 'compare');

        await expect(service.signIn(credentials)).rejects.toThrow();

        expect(compare).toHaveBeenCalledWith(
          credentials.password,
          expect.stringMatching(/^\$2b\$12\$/),
        );
        compare.mockRestore();
      });
    });
  });
});
