import { ConflictException, Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { SignUp } from './auth.schemas.js';

/** bcrypt cost factor: 2^12 rounds, about 250 ms per hash. */
export const SALT_ROUNDS = 12;

const EMAIL_TAKEN = 'Email is already registered';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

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
      throw new ConflictException(EMAIL_TAKEN);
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
        throw new ConflictException(EMAIL_TAKEN);
      }
      throw error;
    }
  }
}
