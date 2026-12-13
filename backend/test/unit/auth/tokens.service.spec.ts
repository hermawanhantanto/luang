import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { AUTH_ERRORS, DAY_MS } from '@src/auth/auth.constants.js';
import { authConfig } from '@src/config/auth.config.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { TokensService, hashRefreshToken } from '@src/auth/tokens.service.js';

const SECRET = 'unit-test-secret-that-is-at-least-32-chars';

describe('TokensService', () => {
  const prisma = {
    refreshToken: {
      create: vi.fn(),
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const jwt = new JwtService({
    secret: SECRET,
    signOptions: { expiresIn: 900 },
  });
  let service: TokensService;

  /** A stored refresh token row, valid unless overridden. */
  const storedToken = (overrides: object = {}) => ({
    id: 'token-1',
    userId: 'user-1',
    familyId: 'family-1',
    expiresAt: new Date(Date.now() + DAY_MS),
    usedAt: null,
    revokedAt: null,
    user: { deletedAt: null },
    ...overrides,
  });

  beforeEach(async () => {
    vi.resetAllMocks();
    prisma.$transaction.mockImplementation((run) => run(prisma));
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 1 });

    const moduleRef = await Test.createTestingModule({
      providers: [
        TokensService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
        {
          provide: authConfig.KEY,
          useValue: {
            accessTokenSecret: SECRET,
            accessTokenTtlMinutes: 15,
            refreshTokenTtlDays: 30,
          },
        },
      ],
    }).compile();
    service = moduleRef.get(TokensService);
  });

  describe('issue', () => {
    describe('happy path', () => {
      it('returns an access token for the user and a random refresh token', async () => {
        const { accessToken, refreshToken } = await service.issue('user-1');

        const payload = await jwt.verifyAsync(accessToken);
        expect(payload.sub).toBe('user-1');
        expect(payload.exp - payload.iat).toBe(900);
        expect(refreshToken).toMatch(/^[\w-]{43}$/);
      });

      it('stores only the SHA-256 hash of the refresh token, valid for 30 days', async () => {
        const { refreshToken } = await service.issue('user-1');

        const { data } = prisma.refreshToken.create.mock.calls[0][0];
        expect(data.tokenHash).toBe(hashRefreshToken(refreshToken));
        expect(data.tokenHash).not.toBe(refreshToken);
        expect(data.expiresAt.getTime() - Date.now()).toBeGreaterThan(
          30 * DAY_MS - 5_000,
        );
      });
    });

    describe('edge cases', () => {
      it('starts a new family on every sign-in', async () => {
        await service.issue('user-1');
        await service.issue('user-1');

        const [first, second] = prisma.refreshToken.create.mock.calls;
        expect(first[0].data.familyId).not.toBe(second[0].data.familyId);
      });

      it('never issues the same refresh token twice', async () => {
        const first = await service.issue('user-1');
        const second = await service.issue('user-1');

        expect(first.refreshToken).not.toBe(second.refreshToken);
      });
    });
  });

  describe('rotate', () => {
    describe('happy path', () => {
      it('marks the old token used and issues a new pair in the same family', async () => {
        prisma.refreshToken.findUnique.mockResolvedValue(storedToken());

        const tokens = await service.rotate('old-token');

        expect(prisma.refreshToken.findUnique).toHaveBeenCalledWith(
          expect.objectContaining({
            where: { tokenHash: hashRefreshToken('old-token') },
          }),
        );
        expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
          where: { id: 'token-1', usedAt: null },
          data: { usedAt: expect.any(Date) },
        });
        const { data } = prisma.refreshToken.create.mock.calls[0][0];
        expect(data).toMatchObject({ userId: 'user-1', familyId: 'family-1' });
        expect(tokens.refreshToken).not.toBe('old-token');
      });
    });

    describe('edge cases', () => {
      it.each([
        ['unknown', null],
        ['expired', storedToken({ expiresAt: new Date(Date.now() - 1000) })],
        ['revoked', storedToken({ revokedAt: new Date() })],
        [
          'owned by a deleted user',
          storedToken({ user: { deletedAt: new Date() } }),
        ],
      ])(
        'throws 401 for an %s token and issues nothing',
        async (_case, row) => {
          prisma.refreshToken.findUnique.mockResolvedValue(row);

          await expect(service.rotate('some-token')).rejects.toThrow(
            new UnauthorizedException(AUTH_ERRORS.INVALID_REFRESH_TOKEN),
          );
          expect(prisma.refreshToken.create).not.toHaveBeenCalled();
        },
      );

      it('revokes the whole family when a used token comes back', async () => {
        prisma.refreshToken.findUnique.mockResolvedValue(
          storedToken({ usedAt: new Date() }),
        );

        await expect(service.rotate('stolen-token')).rejects.toThrow(
          UnauthorizedException,
        );
        expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
          where: { familyId: 'family-1', revokedAt: null },
          data: { revokedAt: expect.any(Date) },
        });
        expect(prisma.refreshToken.create).not.toHaveBeenCalled();
      });

      it('throws 401 without revoking when another refresh claimed the token first', async () => {
        prisma.refreshToken.findUnique.mockResolvedValue(storedToken());
        prisma.refreshToken.updateMany.mockResolvedValue({ count: 0 });

        await expect(service.rotate('old-token')).rejects.toThrow(
          UnauthorizedException,
        );
        expect(prisma.refreshToken.create).not.toHaveBeenCalled();
        expect(prisma.refreshToken.updateMany).toHaveBeenCalledTimes(1);
      });
    });
  });
});
