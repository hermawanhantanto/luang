import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { authConfig } from '../config/auth.config.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AUTH_ERRORS, DAY_MS } from './auth.constants.js';
import type { AccessTokenPayload, TokenPair } from './auth.types.js';

/** Stores a refresh token as SHA-256: it is random, so it needs no slow hash. */
export function hashRefreshToken(token: string): string {
  const hash = createHash('sha256').update(token).digest('hex');
  return hash;
}

/**
 * Issues access and refresh tokens and rotates refresh tokens.
 * Every refresh token from one sign-in shares a `familyId`, so a stolen
 * chain can be revoked without signing the user out of other devices.
 */
@Injectable()
export class TokensService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    @Inject(authConfig.KEY)
    private readonly config: ConfigType<typeof authConfig>,
  ) {}

  /** Starts a new token family for a fresh sign-in. */
  async issue(userId: string): Promise<TokenPair> {
    const tokens = await this.createPair(userId, randomUUID(), this.prisma);
    return tokens;
  }

  /**
   * Swaps a refresh token for a new pair in the same family.
   * A token that was already used means it was copied, so the whole family
   * is revoked and the client must sign in again.
   */
  async rotate(refreshToken: string): Promise<TokenPair> {
    const now = new Date();
    const found = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashRefreshToken(refreshToken) },
      include: { user: { select: { deletedAt: true } } },
    });

    if (!found || found.revokedAt || found.expiresAt <= now) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_REFRESH_TOKEN);
    }
    if (found.usedAt) {
      await this.revokeFamily(found.familyId);
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_REFRESH_TOKEN);
    }
    if (found.user.deletedAt) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_REFRESH_TOKEN);
    }

    const tokens = await this.prisma.$transaction(async (tx) => {
      // Only one of two simultaneous refreshes with this token can claim it
      const claimed = await tx.refreshToken.updateMany({
        where: { id: found.id, usedAt: null },
        data: { usedAt: now },
      });
      if (claimed.count === 0) {
        throw new UnauthorizedException(AUTH_ERRORS.INVALID_REFRESH_TOKEN);
      }

      const pair = await this.createPair(found.userId, found.familyId, tx);
      return pair;
    });
    return tokens;
  }

  /** Revokes every unrevoked refresh token in a family. */
  async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async createPair(
    userId: string,
    familyId: string,
    db: Prisma.TransactionClient,
  ): Promise<TokenPair> {
    const payload: AccessTokenPayload = { sub: userId };
    const accessToken = await this.jwt.signAsync(payload);

    const refreshToken = randomBytes(32).toString('base64url');
    await db.refreshToken.create({
      data: {
        userId,
        familyId,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(
          Date.now() + this.config.refreshTokenTtlDays * DAY_MS,
        ),
      },
    });

    return { accessToken, refreshToken };
  }
}
