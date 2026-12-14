import { Test } from '@nestjs/testing';
import { ActivitiesService } from '@src/activities/activities.service.js';
import { PrismaService } from '@src/prisma/prisma.service.js';

const monday = new Date('2026-12-14');
const fields = {
  name: 'Baca',
  plannedTime: '07:00',
  plannedMinutes: 30,
  isPrio: true,
};
const activityRow = {
  id: 'activity-1',
  routineId: null,
  date: monday,
  ...fields,
  status: 'PLANNED',
};
const routineRow = {
  id: 'routine-1',
  ...fields,
  daysOfWeek: [1, 2, 3, 4, 5],
  isActive: true,
};
const user = { connect: { id: 'user-1' } };

describe('ActivitiesService', () => {
  const prisma = {
    user: { findUniqueOrThrow: vi.fn() },
    activity: {
      create: vi.fn(),
      createMany: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    routine: { create: vi.fn(), findMany: vi.fn() },
  };
  let service: ActivitiesService;

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers({ toFake: ['Date'] });
    // Monday 01:00 in Jakarta, still Sunday in UTC
    vi.setSystemTime(new Date('2026-12-13T18:00:00Z'));
    prisma.user.findUniqueOrThrow.mockResolvedValue({
      timezone: 'Asia/Jakarta',
    });

    const moduleRef = await Test.createTestingModule({
      providers: [
        ActivitiesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(ActivitiesService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('one-off activity', () => {
    it("saves it on today's date in the user's time zone", async () => {
      prisma.activity.create.mockResolvedValue(activityRow);

      await service.create('user-1', fields);

      expect(prisma.activity.create.mock.calls[0][0].data).toEqual({
        ...fields,
        date: monday,
        user,
      });
      expect(prisma.routine.create).not.toHaveBeenCalled();
    });

    it('returns the activity with the date as YYYY-MM-DD and no routine', async () => {
      prisma.activity.create.mockResolvedValue(activityRow);

      await expect(service.create('user-1', fields)).resolves.toEqual({
        activity: { ...activityRow, date: '2026-12-14' },
        routine: null,
      });
    });
  });

  describe('routine', () => {
    it("creates the routine and today's activity in one write when today is a repeat day", async () => {
      prisma.activity.create.mockResolvedValue({
        ...activityRow,
        routineId: 'routine-1',
        routine: routineRow,
      });

      const created = await service.create('user-1', {
        ...fields,
        repeatDays: [1, 2, 3, 4, 5],
      });

      expect(prisma.activity.create.mock.calls[0][0].data).toEqual({
        ...fields,
        date: monday,
        user,
        routine: {
          create: { ...fields, daysOfWeek: [1, 2, 3, 4, 5], user },
        },
      });
      expect(prisma.routine.create).not.toHaveBeenCalled();
      expect(created).toEqual({
        activity: {
          ...activityRow,
          routineId: 'routine-1',
          date: '2026-12-14',
        },
        routine: routineRow,
      });
    });

    it('creates only the routine when today is not a repeat day', async () => {
      const weekend = { ...routineRow, daysOfWeek: [6, 7] };
      prisma.routine.create.mockResolvedValue(weekend);

      const created = await service.create('user-1', {
        ...fields,
        repeatDays: [6, 7],
      });

      expect(prisma.routine.create.mock.calls[0][0].data).toEqual({
        ...fields,
        daysOfWeek: [6, 7],
        user,
      });
      expect(prisma.activity.create).not.toHaveBeenCalled();
      expect(created).toEqual({ activity: null, routine: weekend });
    });
  });

  describe('listToday', () => {
    const routine = {
      id: 'routine-1',
      name: 'Baca',
      plannedTime: '07:00',
      plannedMinutes: 30,
      isPrio: true,
    };

    it("looks for active routines that repeat on today's weekday", async () => {
      prisma.routine.findMany.mockResolvedValue([]);
      prisma.activity.findMany.mockResolvedValue([]);

      await service.listToday('user-1');

      expect(prisma.routine.findMany.mock.calls[0][0].where).toEqual({
        userId: 'user-1',
        isActive: true,
        deletedAt: null,
        daysOfWeek: { has: 1 },
      });
    });

    it('copies each routine into an activity for today and skips ones that exist', async () => {
      prisma.routine.findMany.mockResolvedValue([routine]);
      prisma.activity.findMany.mockResolvedValue([]);

      await service.listToday('user-1');

      expect(prisma.activity.createMany).toHaveBeenCalledWith({
        data: [
          {
            name: 'Baca',
            plannedTime: '07:00',
            plannedMinutes: 30,
            isPrio: true,
            routineId: 'routine-1',
            userId: 'user-1',
            date: monday,
          },
        ],
        skipDuplicates: true,
      });
    });

    it('skips the insert when no routine repeats today', async () => {
      prisma.routine.findMany.mockResolvedValue([]);
      prisma.activity.findMany.mockResolvedValue([]);

      await service.listToday('user-1');

      expect(prisma.activity.createMany).not.toHaveBeenCalled();
    });

    it("returns today's activities that are not deleted, starred first", async () => {
      const list = [{ id: 'activity-1' }];
      prisma.routine.findMany.mockResolvedValue([routine]);
      prisma.activity.findMany.mockResolvedValue(list);

      await expect(service.listToday('user-1')).resolves.toBe(list);

      const query = prisma.activity.findMany.mock.calls[0][0];
      expect(query.where).toEqual({
        userId: 'user-1',
        date: monday,
        deletedAt: null,
      });
      expect(query.orderBy).toEqual([
        { isPrio: 'desc' },
        { plannedTime: { sort: 'asc', nulls: 'last' } },
        { createdAt: 'asc' },
      ]);
      expect(
        prisma.activity.createMany.mock.invocationCallOrder[0],
      ).toBeLessThan(prisma.activity.findMany.mock.invocationCallOrder[0]);
    });
  });

  describe('update and remove', () => {
    const owned = { date: monday, user: { timezone: 'Asia/Jakarta' } };

    it('ticks it as done with the time spent and when', async () => {
      prisma.activity.findFirst.mockResolvedValue(owned);
      prisma.activity.update.mockResolvedValue({ id: 'activity-1' });

      await service.update('user-1', 'activity-1', {
        status: 'DONE',
        actualMinutes: 45,
      });

      expect(prisma.activity.findFirst.mock.calls[0][0].where).toEqual({
        id: 'activity-1',
        userId: 'user-1',
        deletedAt: null,
      });
      expect(prisma.activity.update.mock.calls[0][0].data).toEqual({
        status: 'DONE',
        actualMinutes: 45,
        doneAt: new Date('2026-12-13T18:00:00Z'),
      });
    });

    it('unticks it and clears the time', async () => {
      prisma.activity.findFirst.mockResolvedValue(owned);

      await service.update('user-1', 'activity-1', { status: 'PLANNED' });

      expect(prisma.activity.update.mock.calls[0][0].data).toEqual({
        status: 'PLANNED',
        actualMinutes: null,
        doneAt: null,
      });
    });

    it('soft deletes it', async () => {
      prisma.activity.findFirst.mockResolvedValue(owned);

      await service.remove('user-1', 'activity-1');

      expect(prisma.activity.update).toHaveBeenCalledWith({
        where: { id: 'activity-1' },
        data: { deletedAt: new Date('2026-12-13T18:00:00Z') },
      });
    });

    it("throws 404 when the activity is not the user's or is gone", async () => {
      prisma.activity.findFirst.mockResolvedValue(null);

      await expect(service.remove('user-1', 'activity-1')).rejects.toThrow(
        'Activity not found',
      );
      expect(prisma.activity.update).not.toHaveBeenCalled();
    });

    it('throws 409 for an activity from a closed day', async () => {
      prisma.activity.findFirst.mockResolvedValue({
        ...owned,
        date: new Date('2026-12-13'),
      });

      await expect(
        service.update('user-1', 'activity-1', { status: 'PLANNED' }),
      ).rejects.toThrow('This day is already closed');
      expect(prisma.activity.update).not.toHaveBeenCalled();
    });
  });
});
