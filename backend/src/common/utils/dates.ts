/** Today's calendar date in `timeZone`, as midnight UTC (how `@db.Date` columns come back). */
export function todayIn(timeZone: string, now: Date = new Date()): Date {
  const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);
  const today = new Date(isoDate);
  return today;
}

/** Formats a date-only value as `YYYY-MM-DD`. */
export function toIsoDate(date: Date): string {
  const isoDate = date.toISOString().slice(0, 10);
  return isoDate;
}

/** Today's UTC date moved back by `years`. */
export function yearsAgo(years: number, now: Date = new Date()): Date {
  const date = new Date(toIsoDate(now));
  date.setUTCFullYear(date.getUTCFullYear() - years);
  return date;
}

/** ISO weekday of a date-only value: 1 is Monday, 7 is Sunday. */
export function isoWeekday(date: Date): number {
  const weekday = date.getUTCDay() || 7;
  return weekday;
}
