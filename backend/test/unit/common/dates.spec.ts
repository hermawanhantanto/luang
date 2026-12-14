import { isoWeekday, todayIn } from '@src/common/utils/dates.js';

describe('isoWeekday', () => {
  it.each([
    ['2026-12-14', 1],
    ['2026-12-18', 5],
    ['2026-12-19', 6],
    ['2026-12-20', 7],
  ])('returns the ISO weekday of %s', (date, weekday) => {
    expect(isoWeekday(new Date(date))).toBe(weekday);
  });
});

describe('todayIn', () => {
  it('uses the date in the given time zone, not UTC', () => {
    const lateSundayUtc = new Date('2026-12-13T18:00:00Z');

    expect(todayIn('Asia/Jakarta', lateSundayUtc)).toEqual(
      new Date('2026-12-14'),
    );
  });
});
