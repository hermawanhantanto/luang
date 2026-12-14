import {
  AFTERNOON_HOUR,
  AWAKE_HOURS_PER_DAY,
  DAYS_PER_YEAR,
  GREETINGS,
  MIDDAY_HOUR,
  MORNING_HOUR,
  NIGHT_HOUR,
  WAKE_HOUR,
} from './constants';
import type { DayPart, LifeLeft, SpendBreakdown } from './types';

/** Which part of the day it is on the phone's clock. */
export function getDayPart(now: Date): DayPart {
  const hour = now.getHours();
  if (hour >= MORNING_HOUR && hour < MIDDAY_HOUR) {
    return 'morning';
  }
  if (hour >= MIDDAY_HOUR && hour < AFTERNOON_HOUR) {
    return 'midday';
  }
  if (hour >= AFTERNOON_HOUR && hour < NIGHT_HOUR) {
    return 'afternoon';
  }
  return 'night';
}

/** "Sore, Dimas", or just "Sore" when the name is missing. */
export function buildGreeting(dayPart: DayPart, name: string | undefined): string {
  const firstName = name?.trim().split(/\s+/)[0];
  const greeting = firstName ? `${GREETINGS[dayPart]}, ${firstName}` : GREETINGS[dayPart];
  return greeting;
}

/** Awake minutes so far today, counted from the wake hour and capped at a full awake day. */
export function awakeMinutesSoFar(now: Date): number {
  const minutesSinceMidnight = now.getHours() * 60 + now.getMinutes();
  const awake = minutesSinceMidnight - WAKE_HOUR * 60;
  const capped = Math.min(Math.max(0, awake), AWAKE_HOURS_PER_DAY * 60);
  return capped;
}

/**
 * Splits today's awake time into done activities, limited-app usage and the
 * untracked rest. The total grows to cover the tracked minutes when they
 * exceed the awake time so far.
 */
export function buildSpendBreakdown(
  now: Date,
  activityMinutes: number,
  appUsageMinutes: number,
): SpendBreakdown {
  const tracked = activityMinutes + appUsageMinutes;
  const totalMinutes = Math.max(awakeMinutesSoFar(now), tracked);
  const breakdown: SpendBreakdown = {
    totalMinutes,
    activityMinutes,
    appUsageMinutes,
    untrackedMinutes: totalMinutes - tracked,
  };
  return breakdown;
}

function ageOn(dateOfBirth: Date, on: Date): number {
  const hadBirthday =
    on.getMonth() > dateOfBirth.getMonth() ||
    (on.getMonth() === dateOfBirth.getMonth() && on.getDate() >= dateOfBirth.getDate());
  const age = on.getFullYear() - dateOfBirth.getFullYear() - (hadBirthday ? 0 : 1);
  return age;
}

/**
 * Turns the backend's remaining awake hours into years and months left and
 * the age they last until. Returns null without a valid birth date.
 */
export function describeLifeLeft(
  remainingHours: number,
  dateOfBirth: string | null | undefined,
  today: Date,
): LifeLeft | null {
  if (!dateOfBirth) {
    return null;
  }
  const birth = new Date(`${dateOfBirth}T00:00:00`);
  if (Number.isNaN(birth.getTime())) {
    return null;
  }

  const daysLeft = Math.max(0, remainingHours) / AWAKE_HOURS_PER_DAY;
  const totalMonths = Math.floor((daysLeft / DAYS_PER_YEAR) * 12);
  const end = new Date(today);
  end.setDate(end.getDate() + Math.round(daysLeft));

  const lifeLeft: LifeLeft = {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    targetAge: ageOn(birth, end),
  };
  return lifeLeft;
}

/** "Sekitar 46 tahun 2 bulan lagi, sampai usia 72". */
export function formatLifeLeft(lifeLeft: LifeLeft): string {
  const parts = [
    lifeLeft.years > 0 ? `${lifeLeft.years} tahun` : null,
    lifeLeft.months > 0 ? `${lifeLeft.months} bulan` : null,
  ].filter(Boolean);
  const text =
    parts.length > 0
      ? `Sekitar ${parts.join(' ')} lagi, sampai usia ${lifeLeft.targetAge}`
      : `Kurang dari sebulan lagi, sampai usia ${lifeLeft.targetAge}`;
  return text;
}
