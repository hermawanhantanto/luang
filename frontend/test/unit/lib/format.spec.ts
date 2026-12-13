import { formatDuration, formatIndonesianNumber } from '@/lib/format';

describe('format utilities', () => {
  it('formats numbers using Indonesian dot thousand separators', () => {
    expect(formatIndonesianNumber(270280)).toBe('270.280');
    expect(formatIndonesianNumber(1000)).toBe('1.000');
    expect(formatIndonesianNumber(999)).toBe('999');
    expect(formatIndonesianNumber(0)).toBe('0');
  });

  it('clamps negative numbers to zero and rounds decimals', () => {
    expect(formatIndonesianNumber(-50)).toBe('0');
    expect(formatIndonesianNumber(270279.6)).toBe('270.280');
  });

  it('formats durations into concise Indonesian units', () => {
    expect(formatDuration(0)).toBe('0m');
    expect(formatDuration(35)).toBe('35m');
    expect(formatDuration(60)).toBe('1j');
    expect(formatDuration(195)).toBe('3j 15m');
    expect(formatDuration(-10)).toBe('0m');
  });
});
