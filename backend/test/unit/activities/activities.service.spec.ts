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
    activity: { create: vi.fn() },
    routine: { create: vi.fn() },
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
});
