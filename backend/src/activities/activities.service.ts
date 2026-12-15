import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isoWeekday, todayIn } from '../common/utils/dates.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ACTIVITY_ERRORS,
  activityListOrder,
  activityListSelect,
  activitySelect,
  routineCopySelect,
  routineSelect,
} from './activities.constants.js';
import {
  routineToActivity,
  sharedFields,
  splitNewActivities,
  statusChange,
  toActivityView,
} from './activities.helpers.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { CreateActivity, UpdateActivity } from './activities.schemas.js';
import type {
  ActivityListItem,
  CreatedActivity,
  CreatedBatch,
} from './activities.types.js';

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
    const created = await this.createOne(this.prisma, userId, input, today);
    return created;
  }

  /**
   * Saves a confirmed voice draft: each activity as `create` would, all in
   * one transaction, so a failure saves none of them. Names the user already
   * has today or as an active routine are skipped, which makes a retry safe.
   */
  async createMany(
    userId: string,
    inputs: CreateActivity[],
  ): Promise<CreatedBatch> {
    const today = await this.todayFor(userId);
    const batch = await this.prisma.$transaction(async (tx) => {
      const existingNames = await this.namesInUse(tx, userId, today);
      const { fresh, skipped } = splitNewActivities(inputs, existingNames);
      const created: CreatedActivity[] = [];
      for (const input of fresh) {
        created.push(await this.createOne(tx, userId, input, today));
      }
      return { created, skipped };
    });
    return batch;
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

  /** Ticks or unticks one of today's activities and returns it as the list shows it. */
  async update(
    userId: string,
    id: string,
    input: UpdateActivity,
  ): Promise<ActivityListItem> {
    await this.assertChangeable(userId, id);
    const activity = await this.prisma.activity.update({
      where: { id },
      data: statusChange(input, new Date()),
      select: activityListSelect,
    });
    return activity;
  }

  /** Soft deletes one of today's activities. A routine does not recreate it today. */
  async remove(userId: string, id: string): Promise<void> {
    await this.assertChangeable(userId, id);
    await this.prisma.activity.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Throws 404 when the activity is missing, deleted or someone else's, and
   * 409 when it belongs to a day that has already closed.
   */
  private async assertChangeable(userId: string, id: string): Promise<void> {
    const activity = await this.prisma.activity.findFirst({
      where: { id, userId, deletedAt: null },
      select: { date: true, user: { select: { timezone: true } } },
    });
    if (!activity) {
      throw new NotFoundException(ACTIVITY_ERRORS.NOT_FOUND);
    }
    if (activity.date.getTime() !== todayIn(activity.user.timezone).getTime()) {
      throw new ConflictException(ACTIVITY_ERRORS.DAY_CLOSED);
    }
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

  /** Names of today's activities and of the active routines. */
  private async namesInUse(
    db: Prisma.TransactionClient,
    userId: string,
    today: Date,
  ): Promise<string[]> {
    const [activities, routines] = await Promise.all([
      db.activity.findMany({
        where: { userId, date: today, deletedAt: null },
        select: { name: true },
      }),
      db.routine.findMany({
        where: { userId, isActive: true, deletedAt: null },
        select: { name: true },
      }),
    ]);
    const names = [...activities, ...routines].map((row) => row.name);
    return names;
  }

  /** A routine when the input repeats, otherwise a one-off activity. */
  private async createOne(
    db: Prisma.TransactionClient,
    userId: string,
    input: CreateActivity,
    today: Date,
  ): Promise<CreatedActivity> {
    const created = input.repeatDays
      ? await this.createRoutine(db, userId, input, input.repeatDays, today)
      : await this.createOneOff(db, userId, input, today);
    return created;
  }

  private async createOneOff(
    db: Prisma.TransactionClient,
    userId: string,
    input: CreateActivity,
    today: Date,
  ): Promise<CreatedActivity> {
    const activity = await db.activity.create({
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
    db: Prisma.TransactionClient,
    userId: string,
    input: CreateActivity,
    daysOfWeek: number[],
    today: Date,
  ): Promise<CreatedActivity> {
    const fields = sharedFields(input);
    const user = { connect: { id: userId } };

    if (!daysOfWeek.includes(isoWeekday(today))) {
      const routine = await db.routine.create({
        data: { ...fields, daysOfWeek, user },
        select: routineSelect,
      });
      return { activity: null, routine };
    }

    const { routine, ...activity } = await db.activity.create({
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
