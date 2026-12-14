import { Injectable } from '@nestjs/common';
import { isoWeekday, todayIn } from '../common/utils/dates.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  activityListOrder,
  activityListSelect,
  activitySelect,
  routineCopySelect,
  routineSelect,
} from './activities.constants.js';
import {
  routineToActivity,
  sharedFields,
  toActivityView,
} from './activities.helpers.js';
import type { CreateActivity } from './activities.schemas.js';
import type { ActivityListItem, CreatedActivity } from './activities.types.js';

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a one-off activity for today in the user's time zone. With
   * `repeatDays` it saves a routine instead, plus today's activity when
   * today is one of its days.
   */
  async create(
    userId: string,
    input: CreateActivity,
  ): Promise<CreatedActivity> {
    const today = await this.todayFor(userId);
    const created = input.repeatDays
      ? await this.createRoutine(userId, input, input.repeatDays, today)
      : await this.createOneOff(userId, input, today);
    return created;
  }

  /**
   * Today's activities in the user's time zone. Routines that repeat today
   * get their activity first; one that already has it, even deleted, is skipped.
   */
  async listToday(userId: string): Promise<ActivityListItem[]> {
    const today = await this.todayFor(userId);
    await this.createRoutineActivities(userId, today);
    const activities = await this.prisma.activity.findMany({
      where: { userId, date: today, deletedAt: null },
      select: activityListSelect,
      orderBy: activityListOrder,
    });
    return activities;
  }

  /** The unique `(routine_id, date)` index makes repeat calls and races insert nothing. */
  private async createRoutineActivities(
    userId: string,
    today: Date,
  ): Promise<void> {
    const routines = await this.prisma.routine.findMany({
      where: {
        userId,
        isActive: true,
        deletedAt: null,
        daysOfWeek: { has: isoWeekday(today) },
      },
      select: routineCopySelect,
    });
    if (routines.length === 0) {
      return;
    }

    await this.prisma.activity.createMany({
      data: routines.map((routine) =>
        routineToActivity(routine, userId, today),
      ),
      skipDuplicates: true,
    });
  }

  private async todayFor(userId: string): Promise<Date> {
    const { timezone } = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { timezone: true },
    });
    const today = todayIn(timezone);
    return today;
  }

  private async createOneOff(
    userId: string,
    input: CreateActivity,
    today: Date,
  ): Promise<CreatedActivity> {
    const activity = await this.prisma.activity.create({
      data: {
        ...sharedFields(input),
        date: today,
        user: { connect: { id: userId } },
      },
      select: activitySelect,
    });
    return { activity: toActivityView(activity), routine: null };
  }

  /** Both rows go in one nested write, so neither is saved without the other. */
  private async createRoutine(
    userId: string,
    input: CreateActivity,
    daysOfWeek: number[],
    today: Date,
  ): Promise<CreatedActivity> {
    const fields = sharedFields(input);
    const user = { connect: { id: userId } };

    if (!daysOfWeek.includes(isoWeekday(today))) {
      const routine = await this.prisma.routine.create({
        data: { ...fields, daysOfWeek, user },
        select: routineSelect,
      });
      return { activity: null, routine };
    }

    const { routine, ...activity } = await this.prisma.activity.create({
      data: {
        ...fields,
        date: today,
        user,
        routine: { create: { ...fields, daysOfWeek, user } },
      },
      select: { ...activitySelect, routine: { select: routineSelect } },
    });
    return { activity: toActivityView(activity), routine };
  }
}
