import {
  applyStatusChange,
  describeTickQuestion,
  describeTicked,
  tickDefaults,
} from '@/features/activities/tick-activity.helpers';
import { tickActivityFormSchema } from '@/features/activities/schemas';
import type { TodayActivity } from '@/features/activities/types';

const activity = (overrides: Partial<TodayActivity>): TodayActivity => ({
  id: 'a',
  name: 'Baca buku',
  isPrio: false,
  status: 'PLANNED',
  plannedTime: null,
  plannedMinutes: 30,
  actualMinutes: null,
  routine: null,
  ...overrides,
});

describe('tickDefaults', () => {
  it('picks the chip that matches the plan', () => {
    expect(tickDefaults(activity({ plannedMinutes: 60 }))).toEqual({ duration: '60', customHours: '', customMinutes: '' });
  });

  it('fills Lainnya when the plan is not a chip', () => {
    expect(tickDefaults(activity({ plannedMinutes: 75 }))).toEqual({ duration: 'custom', customHours: '1', customMinutes: '15' });
    expect(tickDefaults(activity({ plannedMinutes: 1440 }))).toEqual({ duration: 'custom', customHours: '24', customMinutes: '0' });
  });

  it('starts on 30m when there is no plan', () => {
    expect(tickDefaults(activity({ plannedMinutes: null })).duration).toBe('30');
  });

  it('gives values the tick schema accepts', () => {
    [null, 15, 45, 75, 1440].forEach((plannedMinutes) => {
      expect(tickActivityFormSchema.safeParse(tickDefaults(activity({ plannedMinutes }))).success).toBe(true);
    });
  });
});

describe('describeTickQuestion', () => {
  it('mentions the plan when there is one', () => {
    expect(describeTickQuestion(activity({}))).toBe('Berapa lama tadi? Rencananya 30m.');
    expect(describeTickQuestion(activity({ plannedMinutes: null }))).toBe('Berapa lama tadi?');
  });
});

describe('applyStatusChange', () => {
  it('ticks and unticks only the matching activity', () => {
    const list = [activity({}), activity({ id: 'b' })];
    const ticked = applyStatusChange(list, 'a', 45);
    expect(ticked[0]).toMatchObject({ status: 'DONE', actualMinutes: 45 });
    expect(ticked[1]).toBe(list[1]);
    expect(applyStatusChange(ticked, 'a', null)[0]).toMatchObject({ status: 'PLANNED', actualMinutes: null });
  });
});

describe('describeTicked', () => {
  const star1 = activity({ id: 's1', name: 'Kerja', isPrio: true });
  const star2 = activity({ id: 's2', name: 'Lari', isPrio: true });
  const plain = activity({ id: 'p', name: 'Masak' });

  it('counts the stars still open', () => {
    expect(describeTicked([star1, star2, plain], star1, 60)).toBe('Kerja: 1j tercatat. 1 bintang lagi.');
    expect(describeTicked([star1, star2, plain], plain, 20)).toBe('Masak: 20m tercatat. 2 bintang lagi.');
  });

  it('celebrates the last star', () => {
    const done = { ...star1, status: 'DONE' as const, actualMinutes: 60 };
    expect(describeTicked([done, star2], star2, 30)).toBe('Semua bintang selesai. Tinggal jaga batas sampai malam.');
  });

  it('just logs the minutes when there are no stars left to mention', () => {
    expect(describeTicked([plain], plain, 90)).toBe('Masak: 1j 30m tercatat.');
  });
});
