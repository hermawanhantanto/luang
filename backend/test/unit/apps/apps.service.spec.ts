import { Test } from '@nestjs/testing';
import { AppsService } from '@src/apps/apps.service.js';
import { PrismaService } from '@src/prisma/prisma.service.js';

const apps = [
  {
    packageName: 'com.zhiliaoapp.musically',
    label: 'TikTok',
    limitMinutes: 30,
  },
  {
    packageName: 'com.instagram.android',
    label: 'Instagram',
    limitMinutes: 45,
  },
];

describe('AppsService', () => {
  const prisma = { app: { createManyAndReturn: vi.fn(), findMany: vi.fn() } };
  let service: AppsService;

  beforeEach(async () => {
    vi.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [AppsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(AppsService);
  });

  describe('create', () => {
    it('inserts every app for the user as active', async () => {
      prisma.app.createManyAndReturn.mockResolvedValue([]);

      await service.create('user-1', { apps });

      const { data } = prisma.app.createManyAndReturn.mock.calls[0][0];
      expect(data).toEqual([
        { ...apps[0], userId: 'user-1', isActive: true },
        { ...apps[1], userId: 'user-1', isActive: true },
      ]);
    });

    it('skips apps the user already has instead of failing', async () => {
      prisma.app.createManyAndReturn.mockResolvedValue([]);

      await service.create('user-1', { apps });

      expect(
        prisma.app.createManyAndReturn.mock.calls[0][0].skipDuplicates,
      ).toBe(true);
    });

    it('returns only the public fields of the inserted apps', async () => {
      const inserted = [{ id: 'app-1', ...apps[0], isActive: true }];
      prisma.app.createManyAndReturn.mockResolvedValue(inserted);

      await expect(service.create('user-1', { apps })).resolves.toBe(inserted);
      expect(prisma.app.createManyAndReturn.mock.calls[0][0].select).toEqual({
        id: true,
        packageName: true,
        label: true,
        limitMinutes: true,
        isActive: true,
      });
    });
  });

  describe('list', () => {
    it("returns the user's apps that are not deleted, sorted by label", async () => {
      const rows = [{ id: 'app-1', ...apps[1], isActive: false }];
      prisma.app.findMany.mockResolvedValue(rows);

      await expect(service.list('user-1')).resolves.toBe(rows);
      expect(prisma.app.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', deletedAt: null },
        select: {
          id: true,
          packageName: true,
          label: true,
          limitMinutes: true,
          isActive: true,
        },
        orderBy: { label: 'asc' },
      });
    });
  });
});
