import { formatClock, formatLongDate, toLocalDateKey } from '@/lib/format';

describe('date formatters', () => {
  it('formats an Indonesian long date', () => {
    expect(formatLongDate(new Date(2026, 11, 14))).toBe('Senin, 14 Desember');
  });

  it('formats a clock time with a dot', () => {
    expect(formatClock('06:45')).toBe('06.45');
    expect(formatClock('21:05:00')).toBe('21.05');
  });

  it('builds a zero-padded local date key', () => {
    expect(toLocalDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
