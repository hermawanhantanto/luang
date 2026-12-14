import {
  activityMinutes,
  describeActivityMeta,
  formatRepeatDays,
  getStarProgress,
  sumDoneMinutes,
} from '@/features/activities/activities.helpers';
import type { TodayActivity } from '@/features/activities/types';

const activity = (overrides: Partial<TodayActivity>): TodayActivity => ({
  id: 'x',
  name: 'Kerja',
  isPrio: false,
  status: 'PLANNED',
  plannedTime: null,
  plannedMinutes: null,
  actualMinutes: null,
  routine: null,
  ...overrides,
});

describe('formatRepeatDays', () => {
  it.each([
    [[1, 2, 3, 4, 5, 6, 7], 'Tiap hari'],
    [[5, 4, 3, 2, 1], 'Hari kerja'],
    [[6, 7], 'Weekend'],
    [[3, 1], 'Sen, Rab'],
  ])('%j -> %s', (days, expected) => {
    expect(formatRepeatDays(days)).toBe(expected);
  });
});

describe('describeActivityMeta', () => {
  it('joins time, plan and repeat for a planned routine activity', () => {
    const meta = describeActivityMeta(
      activity({ plannedTime: '06:45', plannedMinutes: 30, routine: { id: 'r', daysOfWeek: [1, 2, 3, 4, 5] } }),
    );
    expect(meta).toBe('06.45 · Rencana 30m · Hari kerja');
  });

  it('shows recorded time once done', () => {
    expect(describeActivityMeta(activity({ status: 'DONE', actualMinutes: 95, plannedMinutes: 60 }))).toBe(
      'Tercatat 1j 35m',
    );
  });

  it('is empty when there is nothing to say', () => {
    expect(describeActivityMeta(activity({}))).toBe('');
  });
});

describe('totals', () => {
  const list = [
    activity({ id: 'a', isPrio: true, status: 'DONE', actualMinutes: 60, plannedMinutes: 30 }),
    activity({ id: 'b', isPrio: true, plannedMinutes: 45 }),
    activity({ id: 'c', status: 'DONE', actualMinutes: 35 }),
    activity({ id: 'd', isPrio: true }),
  ];

  it('sums only done minutes', () => {
    expect(sumDoneMinutes(list)).toBe(95);
  });

  it('counts starred progress', () => {
    expect(getStarProgress(list)).toEqual({ done: 1, total: 3 });
  });

  it('shows actual minutes when done and planned minutes otherwise', () => {
    expect(activityMinutes(list[0])).toBe(60);
    expect(activityMinutes(list[1])).toBe(45);
  });
});
