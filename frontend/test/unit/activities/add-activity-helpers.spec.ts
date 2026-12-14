import { ADD_ACTIVITY_DEFAULTS } from '@/features/activities/add-activity.defaults';
import {
  buildCreateActivityPayload,
  describeCreatedActivity,
  describeRepeatHint,
  isoWeekday,
  maskTimeInput,
  nextRepeatDay,
} from '@/features/activities/add-activity.helpers';
import type { AddActivityFormValues } from '@/features/activities/schemas';

const values = (overrides: Partial<AddActivityFormValues>): AddActivityFormValues => ({
  ...ADD_ACTIVITY_DEFAULTS,
  name: ' Baca buku ',
  ...overrides,
});

describe('buildCreateActivityPayload', () => {
  it('sends a one-off activity with the preset minutes and no optional fields', () => {
    expect(buildCreateActivityPayload(values({}))).toEqual({ name: 'Baca buku', plannedMinutes: 30, isPrio: false });
  });

  it('adds start time, star, custom minutes and repeat days when set', () => {
    const payload = buildCreateActivityPayload(
      values({
        duration: 'custom',
        customHours: '1',
        customMinutes: '30',
        plannedTime: '06:45',
        isPrio: true,
        repeat: true,
        repeatPreset: 'weekdays',
      }),
    );
    expect(payload).toEqual({
      name: 'Baca buku',
      plannedMinutes: 90,
      plannedTime: '06:45',
      isPrio: true,
      repeatDays: [1, 2, 3, 4, 5],
    });
  });

  it('leaves repeat days out when Ulangi is off, even with a preset chosen', () => {
    expect(buildCreateActivityPayload(values({ repeatPreset: 'weekend' }))).not.toHaveProperty('repeatDays');
  });
});

describe('repeat days', () => {
  it('maps Sunday to ISO weekday 7', () => {
    expect(isoWeekday(new Date(2026, 11, 13))).toBe(7);
    expect(isoWeekday(new Date(2026, 11, 14))).toBe(1);
  });

  it('finds the next scheduled day, wrapping to next week', () => {
    expect(nextRepeatDay([6, 7], 1)).toBe(6);
    expect(nextRepeatDay([1, 2, 3, 4, 5], 6)).toBe(1);
  });

  it('explains whether the routine shows up today', () => {
    expect(describeRepeatHint([1, 2, 3, 4, 5], 1)).toBe('Hari ini juga masuk daftar, lalu muncul sendiri di tiap jadwalnya.');
    expect(describeRepeatHint([6, 7], 1)).toBe('Hari ini bukan jadwalnya, jadi belum masuk daftar. Muncul pertama hari Sabtu.');
  });
});

describe('describeCreatedActivity', () => {
  const activity = { id: 'a', name: 'Baca buku' };
  const routine = (days: number[]) => ({ id: 'r', daysOfWeek: days });

  it('confirms a one-off activity', () => {
    expect(describeCreatedActivity({ activity, routine: null }, values({}), 1)).toBe('Baca buku ditambahkan');
  });

  it('confirms a routine that also starts today', () => {
    const result = describeCreatedActivity(
      { activity, routine: routine([1, 2, 3, 4, 5]) },
      values({ repeat: true, repeatPreset: 'weekdays' }),
      1,
    );
    expect(result).toBe('Baca buku ditambahkan, berulang hari kerja');
  });

  it('says when a routine that skips today first appears', () => {
    const result = describeCreatedActivity(
      { activity: null, routine: routine([6, 7]) },
      values({ repeat: true, repeatPreset: 'weekend' }),
      1,
    );
    expect(result).toBe('Baca buku jadi rutinitas Weekend. Muncul pertama hari Sabtu.');
  });
});

describe('maskTimeInput', () => {
  it.each([
    ['0', '0'],
    ['06', '06'],
    ['064', '06:4'],
    ['0645', '06:45'],
    ['06:45', '06:45'],
    ['06:459', '06:45'],
    ['ab12', '12'],
  ])('%s -> %s', (raw, masked) => {
    expect(maskTimeInput(raw)).toBe(masked);
  });
});
