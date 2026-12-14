import {
  buildLimitRows,
  countSafeLimits,
  describeLimitRow,
  getLimitStatus,
  isUsageKnown,
  startOfLocalDay,
  sumUsedMinutes,
} from '@/features/limits/limits.helpers';
import type { TrackedApp } from '@/features/limits/types';

const apps: TrackedApp[] = [
  { id: 'a', packageName: 'com.zhiliaoapp.musically', label: 'TikTok', limitMinutes: 30, isActive: true },
  { id: 'b', packageName: 'com.instagram.android', label: 'Instagram', limitMinutes: 45, isActive: true },
  { id: 'c', packageName: 'com.twitter.android', label: 'X', limitMinutes: 20, isActive: false },
];

describe('getLimitStatus', () => {
  it.each([
    [0, 30, 'safe'],
    [23, 30, 'safe'],
    [24, 30, 'warn'],
    [30, 30, 'over'],
    [34, 30, 'over'],
    [1, 0, 'over'],
  ])('%i of %i minutes is %s', (used, limit, expected) => {
    expect(getLimitStatus(used, limit)).toBe(expected);
  });
});

describe('buildLimitRows', () => {
  it('keeps active apps only and joins usage by package name', () => {
    const rows = buildLimitRows(apps, {
      source: 'device',
      minutesByPackage: { 'com.zhiliaoapp.musically': 34, 'com.instagram.android': 33 },
    });
    expect(rows.map((row) => row.label)).toEqual(['TikTok', 'Instagram']);
    expect(rows[0]).toMatchObject({ usedMinutes: 34, percent: 100, status: 'over' });
    expect(rows[1]).toMatchObject({ usedMinutes: 33, percent: 73, status: 'safe' });
  });

  it('treats missing usage as zero minutes', () => {
    const rows = buildLimitRows(apps, undefined);
    expect(rows.every((row) => row.usedMinutes === 0)).toBe(true);
  });

  it('sums and counts rows', () => {
    const rows = buildLimitRows(apps, {
      source: 'mock',
      minutesByPackage: { 'com.zhiliaoapp.musically': 34, 'com.instagram.android': 33 },
    });
    expect(sumUsedMinutes(rows)).toBe(67);
    expect(countSafeLimits(rows)).toBe(1);
  });
});

describe('describeLimitRow', () => {
  const base = { id: 'a', packageName: 'p', label: 'TikTok', percent: 0 };

  it('says how far over the limit is', () => {
    expect(describeLimitRow({ ...base, usedMinutes: 34, limitMinutes: 30, status: 'over' })).toEqual({
      prefix: 'Lewat',
      minutes: 4,
    });
  });

  it('says what is left when close or safe', () => {
    expect(describeLimitRow({ ...base, usedMinutes: 25, limitMinutes: 30, status: 'warn' }).prefix).toBe('Tinggal');
    expect(describeLimitRow({ ...base, usedMinutes: 10, limitMinutes: 30, status: 'safe' })).toEqual({
      prefix: 'Sisa',
      minutes: 20,
    });
  });
});

describe('isUsageKnown', () => {
  it('trusts real and sample data only', () => {
    expect(isUsageKnown('device')).toBe(true);
    expect(isUsageKnown('mock')).toBe(true);
    expect(isUsageKnown('no-access')).toBe(false);
    expect(isUsageKnown('unavailable')).toBe(false);
    expect(isUsageKnown(undefined)).toBe(false);
  });
});

describe('startOfLocalDay', () => {
  it('returns local midnight', () => {
    const start = startOfLocalDay(new Date(2026, 11, 14, 16, 41, 9));
    expect(start).toEqual(new Date(2026, 11, 14, 0, 0, 0, 0));
  });
});
