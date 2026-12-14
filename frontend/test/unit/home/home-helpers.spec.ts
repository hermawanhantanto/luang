import {
  awakeMinutesSoFar,
  buildGreeting,
  buildSpendBreakdown,
  describeLifeLeft,
  formatLifeLeft,
  getDayPart,
} from '@/features/home/home.helpers';

const at = (hour: number, minute = 0) => new Date(2026, 11, 14, hour, minute);

describe('getDayPart', () => {
  it.each([
    [3, 'night'],
    [4, 'morning'],
    [10, 'morning'],
    [11, 'midday'],
    [15, 'afternoon'],
    [17, 'afternoon'],
    [18, 'night'],
    [23, 'night'],
  ])('at %i:00 is %s', (hour, expected) => {
    expect(getDayPart(at(hour))).toBe(expected);
  });
});

describe('buildGreeting', () => {
  it('uses the first name', () => {
    expect(buildGreeting('afternoon', 'Dimas Pratama')).toBe('Sore, Dimas');
  });

  it('falls back to the greeting word without a name', () => {
    expect(buildGreeting('morning', undefined)).toBe('Pagi');
    expect(buildGreeting('night', '   ')).toBe('Malam');
  });
});

describe('awakeMinutesSoFar', () => {
  it('is zero before the wake hour', () => {
    expect(awakeMinutesSoFar(at(5, 59))).toBe(0);
  });

  it('counts minutes since 06:00', () => {
    expect(awakeMinutesSoFar(at(13, 50))).toBe(470);
  });

  it('caps at 16 awake hours', () => {
    expect(awakeMinutesSoFar(at(23, 59))).toBe(960);
  });
});

describe('buildSpendBreakdown', () => {
  it('splits awake time into activities, app usage and the untracked rest', () => {
    expect(buildSpendBreakdown(at(13, 50), 215, 89)).toEqual({
      totalMinutes: 470,
      activityMinutes: 215,
      appUsageMinutes: 89,
      untrackedMinutes: 166,
    });
  });

  it('grows the total when tracked time exceeds awake time so far', () => {
    const spend = buildSpendBreakdown(at(7), 50, 40);
    expect(spend.totalMinutes).toBe(90);
    expect(spend.untrackedMinutes).toBe(0);
  });
});

describe('describeLifeLeft', () => {
  const today = new Date(2026, 11, 14);

  it('returns null without a birth date', () => {
    expect(describeLifeLeft(1000, null, today)).toBeNull();
    expect(describeLifeLeft(1000, 'not-a-date', today)).toBeNull();
  });

  it('turns remaining awake hours into years, months and the age they run to', () => {
    // 2001-03-14 + 72 years = 2073-03-14, which is 16892 days after 2026-12-14.
    const lifeLeft = describeLifeLeft(16892 * 16, '2001-03-14', today);
    expect(lifeLeft).toEqual({ years: 46, months: 2, targetAge: 72 });
    expect(formatLifeLeft(lifeLeft!)).toBe('Sekitar 46 tahun 2 bulan lagi, sampai usia 72');
  });

  it('reads naturally when less than a month is left', () => {
    const lifeLeft = describeLifeLeft(0, '1954-12-14', today);
    expect(formatLifeLeft(lifeLeft!)).toBe('Kurang dari sebulan lagi, sampai usia 72');
  });
});
