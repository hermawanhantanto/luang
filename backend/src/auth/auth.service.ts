import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  AUTH_ERRORS,
  DUMMY_PASSWORD_HASH,
  SALT_ROUNDS,
} from './auth.constants.js';
import type { SignIn, SignUp } from './auth.schemas.js';
import type { TokenPair } from './auth.types.js';
import { TokensService } from './tokens.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokens: TokensService,
  ) {}

  /**
   * Checks the email and password and starts a new token family.
   * A wrong password and an unknown email give the same 401.
   */
  async signIn({ email, password }: SignIn): Promise<TokenPair> {
    const user = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
      select: { id: true, passwordHash: true },
    });

    const matches = await bcrypt.compare(
      password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );
    if (!user || !matches) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    const tokens = await this.tokens.issue(user.id);
    return tokens;
  }

  /**
   * Registers a new user and returns their public profile.
   * Throws 409 when an active user already has the email.
   */
  async signUp({ name, email, password }: SignUp) {
    const existing = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(AUTH_ERRORS.EMAIL_TAKEN);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    try {
      const user = await this.prisma.user.create({
        data: { name, email, passwordHash },
        select: { name: true, email: true },
      });
      return user;
    } catch (error) {
      // Another signup with the same email won the race after our check
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(AUTH_ERRORS.EMAIL_TAKEN);
      }
      throw error;
    }
  }
}
