import { Injectable } from '@nestjs/common';
import { todayIn, toIsoDate } from '../common/utils/dates.js';
import type { Gender, Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { remainingAwakeHours } from './users.helpers.js';
import type { UpdateProfile } from './users.schemas.js';

const profileSelect = {
  name: true,
  email: true,
  dateBirth: true,
  gender: true,
  timezone: true,
  settings: { select: { ageTarget: true } },
} satisfies Prisma.UserSelect;

type ProfileRow = Prisma.UserGetPayload<{ select: typeof profileSelect }>;

/** What `GET /api/me` and `PATCH /api/me` return. */
export type Profile = {
  name: string;
  email: string;
  dateOfBirth: string | null;
  gender: Gender | null;
  remainingHours: number | null;
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /** The user's profile with remaining awake hours, `null` until the birth date is set. */
  async getProfile(userId: string): Promise<Profile> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: profileSelect,
    });
    const profile = toProfile(user);
    return profile;
  }

  /**
   * Saves only the fields that were sent. An empty body writes nothing and
   * returns the current profile.
   */
  async updateProfile(
    userId: string,
    { name, dateOfBirth, gender }: UpdateProfile,
  ): Promise<Profile> {
    const data = {
      name,
      gender,
      dateBirth: dateOfBirth === undefined ? undefined : new Date(dateOfBirth),
    } satisfies Prisma.UserUpdateInput;

    if (Object.values(data).every((value) => value === undefined)) {
      const profile = await this.getProfile(userId);
      return profile;
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data,
      select: profileSelect,
    });
    const profile = toProfile(user);
    return profile;
  }
}

function toProfile(user: ProfileRow): Profile {
  const remainingHours = user.dateBirth
    ? remainingAwakeHours(
        user.dateBirth,
        todayIn(user.timezone),
        user.settings?.ageTarget ?? undefined,
      )
    : null;

  return {
    name: user.name,
    email: user.email,
    dateOfBirth: user.dateBirth ? toIsoDate(user.dateBirth) : null,
    gender: user.gender,
    remainingHours,
  };
}
