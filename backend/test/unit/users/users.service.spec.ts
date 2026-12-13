import { Test } from '@nestjs/testing';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { UsersService } from '@src/users/users.service.js';

const row = {
  name: 'Budi Santoso',
  email: 'budi@luang.app',
  dateBirth: new Date('2001-03-14'),
  gender: 'MALE',
  timezone: 'Asia/Jakarta',
  settings: null,
};

describe('UsersService', () => {
  const prisma = {
    user: { findUniqueOrThrow: vi.fn(), update: vi.fn() },
  };
  let service: UsersService;

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-13T05:00:00Z'));
    prisma.user.findUniqueOrThrow.mockResolvedValue(row);
    prisma.user.update.mockResolvedValue(row);

    const moduleRef = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('getProfile', () => {
    it('returns the profile with the birth date as YYYY-MM-DD and remaining hours', async () => {
      await expect(service.getProfile('user-1')).resolves.toEqual({
        name: 'Budi Santoso',
        email: 'budi@luang.app',
        dateOfBirth: '2001-03-14',
        gender: 'MALE',
        remainingHours: 270_288,
      });
    });

    it('returns null remaining hours until the birth date is set', async () => {
      prisma.user.findUniqueOrThrow.mockResolvedValue({
        ...row,
        dateBirth: null,
      });

      const profile = await service.getProfile('user-1');

      expect(profile.dateOfBirth).toBeNull();
      expect(profile.remainingHours).toBeNull();
    });

    it('uses the age target from settings', async () => {
      prisma.user.findUniqueOrThrow.mockResolvedValue({
        ...row,
        settings: { ageTarget: 73 },
      });

      const profile = await service.getProfile('user-1');

      expect(profile.remainingHours).toBe((16_893 + 365) * 16);
    });
  });

  describe('updateProfile', () => {
    it('writes only the fields that were sent', async () => {
      await service.updateProfile('user-1', { name: 'Budi' });

      const { where, data } = prisma.user.update.mock.calls[0][0];
      expect(where).toEqual({ id: 'user-1' });
      expect(data).toEqual({
        name: 'Budi',
        gender: undefined,
        dateBirth: undefined,
      });
    });

    it('stores the date of birth as a date and gender as given', async () => {
      await service.updateProfile('user-1', {
        dateOfBirth: '2001-03-14',
        gender: 'FEMALE',
      });

      const { data } = prisma.user.update.mock.calls[0][0];
      expect(data.dateBirth).toEqual(new Date('2001-03-14'));
      expect(data.gender).toBe('FEMALE');
    });

    it('clears gender when it is null', async () => {
      await service.updateProfile('user-1', { gender: null });

      expect(prisma.user.update.mock.calls[0][0].data.gender).toBeNull();
    });

    it('returns the updated profile', async () => {
      await expect(
        service.updateProfile('user-1', { name: 'Budi Santoso' }),
      ).resolves.toMatchObject({
        name: 'Budi Santoso',
        remainingHours: 270_288,
      });
    });

    it('writes nothing for an empty body and returns the current profile', async () => {
      const profile = await service.updateProfile('user-1', {});

      expect(prisma.user.update).not.toHaveBeenCalled();
      expect(profile.name).toBe('Budi Santoso');
    });
  });
});
