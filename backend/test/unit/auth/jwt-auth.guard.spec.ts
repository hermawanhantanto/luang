import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from '@src/auth/jwt-auth.guard.js';
import type { PrismaService } from '@src/prisma/prisma.service.js';
import { AUTH_ERRORS } from '@src/auth/auth.constants.js';

const SECRET = 'unit-test-secret-that-is-at-least-32-chars';
const user = { id: 'user-1', name: 'Budi', email: 'budi@luang.app' };

/** Builds the context the guard sees for a request with these headers. */
function contextFor(headers: Record<string, string>, isPublic = false) {
  const request: { headers: Record<string, string>; user?: unknown } = {
    headers,
  };
  const handler = () => undefined;
  if (isPublic) {
    Reflect.defineMetadata('isPublic', true, handler);
  }
  const context = {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { context, request };
}

describe('JwtAuthGuard', () => {
  const jwt = new JwtService({ secret: SECRET });
  const prisma = { user: { findFirst: vi.fn() } };
  const guard = new JwtAuthGuard(
    new Reflector(),
    jwt,
    prisma as unknown as PrismaService,
  );

  beforeEach(() => {
    vi.resetAllMocks();
    prisma.user.findFirst.mockResolvedValue(user);
  });

  describe('happy path', () => {
    it('lets a valid bearer token through and attaches the user', async () => {
      const token = await jwt.signAsync({ sub: 'user-1' });
      const { context, request } = contextFor({
        authorization: `Bearer ${token}`,
      });

      await expect(guard.canActivate(context)).resolves.toBe(true);
      expect(request.user).toEqual(user);
      expect(prisma.user.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'user-1', deletedAt: null } }),
      );
    });

    it('lets a @Public() route through without a token', async () => {
      const { context } = contextFor({}, true);

      await expect(guard.canActivate(context)).resolves.toBe(true);
      expect(prisma.user.findFirst).not.toHaveBeenCalled();
    });
  });

  describe('edge cases', () => {
    it.each([
      ['no Authorization header', {}],
      ['a scheme other than Bearer', { authorization: 'Basic abc' }],
      ['Bearer with no token', { authorization: 'Bearer' }],
    ])('throws 401 for %s', async (_case, headers) => {
      const { context } = contextFor(headers);

      await expect(guard.canActivate(context)).rejects.toThrow(
        new UnauthorizedException(AUTH_ERRORS.MISSING_ACCESS_TOKEN),
      );
    });

    it('throws 401 for a token signed with another secret', async () => {
      const forged = await new JwtService({
        secret: 'another-secret-that-is-at-least-32-chars',
      }).signAsync({ sub: 'user-1' });
      const { context } = contextFor({ authorization: `Bearer ${forged}` });

      await expect(guard.canActivate(context)).rejects.toThrow(
        new UnauthorizedException(AUTH_ERRORS.INVALID_ACCESS_TOKEN),
      );
    });

    it('throws 401 for an expired token', async () => {
      const expired = await jwt.signAsync({
        sub: 'user-1',
        exp: Math.floor(Date.now() / 1000) - 60,
      });
      const { context } = contextFor({ authorization: `Bearer ${expired}` });

      await expect(guard.canActivate(context)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('throws 401 for a malformed token', async () => {
      const { context } = contextFor({ authorization: 'Bearer not.a.jwt' });

      await expect(guard.canActivate(context)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('throws 401 when the user was deleted after the token was issued', async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      const token = await jwt.signAsync({ sub: 'user-1' });
      const { context } = contextFor({ authorization: `Bearer ${token}` });

      await expect(guard.canActivate(context)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
