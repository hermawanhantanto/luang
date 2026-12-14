import {
  calculateAgeYears,
  calculateRemainingAwakeHours,
  formatRemainingYearsMonths,
  validateBirthDateParts,
} from '@/features/onboarding/life-hours';

describe('life-hours utilities', () => {
  const fixedToday = new Date(Date.UTC(2026, 11, 13));

  it('validates and normalizes valid DD/MM/YYYY birth dates', () => {
    expect(validateBirthDateParts('14', '3', '2001', fixedToday)).toEqual({
      ok: true,
      isoDate: '2001-03-14',
    });
    expect(validateBirthDateParts('5', '04', '2000', fixedToday)).toEqual({
      ok: true,
      isoDate: '2000-04-05',
    });
  });

  it('rejects incomplete, impossible, future, too-young, and too-old dates', () => {
    expect(validateBirthDateParts('', '03', '2001', fixedToday).ok).toBe(false);
    expect(validateBirthDateParts('31', '02', '2001', fixedToday)).toEqual({
      ok: false,
      message: 'Tanggal ini tidak ada di kalender. Cek lagi tanggal lahirmu.',
    });
    expect(validateBirthDateParts('14', '03', '2031', fixedToday)).toEqual({
      ok: false,
      message: 'Tahun 2031 belum datang. Cek lagi tahun lahirmu.',
    });
    expect(validateBirthDateParts('14', '03', '2020', fixedToday)).toEqual({
      ok: false,
      message: 'Usia minimal 13 tahun untuk memakai Luang.',
    });
    expect(validateBirthDateParts('14', '03', '1890', fixedToday)).toEqual({
      ok: false,
      message: 'Tahun lahir maksimal 120 tahun yang lalu.',
    });
  });

  it('computes remaining awake hours matching backend 16h/day math and clamps at 0', () => {
    const hours = calculateRemainingAwakeHours('2001-03-14', fixedToday, 72);
    expect(hours).toBeGreaterThan(265_000);
    expect(hours).toBeLessThan(275_000);
    expect(calculateRemainingAwakeHours('1950-01-01', fixedToday, 72)).toBe(0);
  });

  it('computes age in completed years and formats remaining years/months', () => {
    expect(calculateAgeYears('2001-03-14', fixedToday)).toBe(25);
    expect(calculateAgeYears('2001-12-20', fixedToday)).toBe(24);
    expect(formatRemainingYearsMonths('2001-03-14', fixedToday, 72)).toMatch(
      /46 tahun \d+ bulan/,
    );
  });
});
