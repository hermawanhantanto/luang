import { AWAKE_HOURS_PER_DAY } from '@src/users/users.constants.js';
import { remainingAwakeHours } from '@src/users/users.helpers.js';
import { todayIn } from '@src/common/utils/dates.js';

describe('remainingAwakeHours', () => {
  describe('happy path', () => {
    it('counts 16 awake hours for each day left until age 72', () => {
      const hours = remainingAwakeHours(
        new Date('2001-03-14'),
        new Date('2026-12-13'),
      );

      expect(hours).toBe(16_893 * AWAKE_HOURS_PER_DAY);
    });

    it('uses the age target when one is given', () => {
      const hours = remainingAwakeHours(
        new Date('2000-01-01'),
        new Date('2079-12-31'),
        80,
      );

      expect(hours).toBe(AWAKE_HOURS_PER_DAY);
    });
  });

  describe('edge cases', () => {
    it('returns 0 on the day the user reaches the life expectancy', () => {
      expect(
        remainingAwakeHours(new Date('1950-06-01'), new Date('2022-06-01')),
      ).toBe(0);
    });

    it('never goes below 0 for users past the life expectancy', () => {
      expect(
        remainingAwakeHours(new Date('1940-01-01'), new Date('2026-12-13')),
      ).toBe(0);
    });

    it('handles a 29 February birth date', () => {
      expect(
        remainingAwakeHours(new Date('2000-02-29'), new Date('2072-02-29')),
      ).toBe(0);
    });
  });
});

describe('todayIn', () => {
  it('uses the calendar date of the time zone, not UTC', () => {
    const lateUtc = new Date('2026-12-13T20:00:00Z');

    expect(todayIn('Asia/Jakarta', lateUtc)).toEqual(new Date('2026-12-14'));
    expect(todayIn('UTC', lateUtc)).toEqual(new Date('2026-12-13'));
  });
});
