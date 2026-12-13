/** Default BPS Indonesia life expectancy in years (matches backend). */
export const DEFAULT_TARGET_AGE = 72;

/** Awake hours counted per day (24 minus 8 hours sleep, matches backend). */
export const AWAKE_HOURS_PER_DAY = 16;

/** Minimum accepted user age in years (matches backend). */
export const MIN_AGE_YEARS = 13;

/** Maximum accepted user age in years (matches backend). */
export const MAX_AGE_YEARS = 120;

const MS_PER_DAY = 86_400_000;

/** Result of parsing and validating three DD / MM / YYYY birth-date fields. */
export type BirthDateParseResult =
  | { ok: true; isoDate: string }
  | { ok: false; message: string };

/** Returns midnight UTC for the provided calendar date. */
function toUtcMidnight(year: number, monthIndex: number, day: number): Date {
  const date = new Date(Date.UTC(year, monthIndex, day));
  return date;
}

/** Returns today's date normalized to midnight UTC. */
export function getTodayUtc(now: Date = new Date()): Date {
  const today = toUtcMidnight(now.getFullYear(), now.getMonth(), now.getDate());
  return today;
}

/** Parses an ISO YYYY-MM-DD string into a UTC midnight Date. */
export function parseIsoUtcDate(isoDate: string): Date {
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const parsed = toUtcMidnight(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  return parsed;
}

/** Validates DD, MM, YYYY strings against calendar validity and backend age bounds. */
export function validateBirthDateParts(
  dayRaw: string,
  monthRaw: string,
  yearRaw: string,
  now: Date = new Date(),
): BirthDateParseResult {
  const day = Number(dayRaw.trim());
  const month = Number(monthRaw.trim());
  const year = Number(yearRaw.trim());

  if (!dayRaw.trim() || !monthRaw.trim() || yearRaw.trim().length !== 4) {
    return {
      ok: false,
      message: 'Isi tanggal, bulan, dan tahun lahirmu lengkap (contoh: 14 03 2001).',
    };
  }

  if (
    !Number.isInteger(day) ||
    !Number.isInteger(month) ||
    !Number.isInteger(year) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return {
      ok: false,
      message: 'Tanggal lahir tidak valid. Cek lagi tanggal dan bulannya.',
    };
  }

  const candidate = toUtcMidnight(year, month - 1, day);
  const calendarMatches =
    candidate.getUTCFullYear() === year &&
    candidate.getUTCMonth() === month - 1 &&
    candidate.getUTCDate() === day;

  if (!calendarMatches) {
    return {
      ok: false,
      message: 'Tanggal ini tidak ada di kalender. Cek lagi tanggal lahirmu.',
    };
  }

  const today = getTodayUtc(now);
  if (candidate > today) {
    return {
      ok: false,
      message: `Tahun ${year} belum datang. Cek lagi tahun lahirmu.`,
    };
  }

  const minAllowedBirth = toUtcMidnight(
    today.getUTCFullYear() - MIN_AGE_YEARS,
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  if (candidate > minAllowedBirth) {
    return {
      ok: false,
      message: `Usia minimal ${MIN_AGE_YEARS} tahun untuk memakai Luang.`,
    };
  }

  const maxAllowedBirth = toUtcMidnight(
    today.getUTCFullYear() - MAX_AGE_YEARS,
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  if (candidate < maxAllowedBirth) {
    return {
      ok: false,
      message: `Tahun lahir maksimal ${MAX_AGE_YEARS} tahun yang lalu.`,
    };
  }

  const paddedMonth = String(month).padStart(2, '0');
  const paddedDay = String(day).padStart(2, '0');
  const isoDate = `${year}-${paddedMonth}-${paddedDay}`;
  return { ok: true, isoDate };
}

/** Computes remaining awake hours matching backend UsersHelpers.remainingAwakeHours. */
export function calculateRemainingAwakeHours(
  isoBirthDate: string,
  now: Date = new Date(),
  targetAge: number = DEFAULT_TARGET_AGE,
): number {
  const birth = parseIsoUtcDate(isoBirthDate);
  const today = getTodayUtc(now);
  const end = new Date(birth);
  end.setUTCFullYear(end.getUTCFullYear() + targetAge);

  const daysLeft = Math.round((end.getTime() - today.getTime()) / MS_PER_DAY);
  const hours = Math.max(0, daysLeft) * AWAKE_HOURS_PER_DAY;
  return hours;
}

/** Computes completed age in whole years for the 72-year life grid. */
export function calculateAgeYears(
  isoBirthDate: string,
  now: Date = new Date(),
): number {
  const birth = parseIsoUtcDate(isoBirthDate);
  const today = getTodayUtc(now);

  let years = today.getUTCFullYear() - birth.getUTCFullYear();
  const hadBirthdayThisYear =
    today.getUTCMonth() > birth.getUTCMonth() ||
    (today.getUTCMonth() === birth.getUTCMonth() &&
      today.getUTCDate() >= birth.getUTCDate());

  if (!hadBirthdayThisYear) {
    years -= 1;
  }

  const safeYears = Math.max(0, years);
  return safeYears;
}

/** Formats remaining lifespan as Indonesian years and months (e.g. "46 tahun 2 bulan"). */
export function formatRemainingYearsMonths(
  isoBirthDate: string,
  now: Date = new Date(),
  targetAge: number = DEFAULT_TARGET_AGE,
): string {
  const birth = parseIsoUtcDate(isoBirthDate);
  const today = getTodayUtc(now);
  const end = new Date(birth);
  end.setUTCFullYear(end.getUTCFullYear() + targetAge);

  const totalDays = Math.max(
    0,
    Math.round((end.getTime() - today.getTime()) / MS_PER_DAY),
  );
  const totalMonths = Math.floor(totalDays / 30.4375);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years === 0) {
    const onlyMonths = `${months} bulan`;
    return onlyMonths;
  }
  if (months === 0) {
    const onlyYears = `${years} tahun`;
    return onlyYears;
  }
  const formatted = `${years} tahun ${months} bulan`;
  return formatted;
}
