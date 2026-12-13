import {
  AWAKE_HOURS_PER_DAY,
  DEFAULT_LIFE_EXPECTANCY_YEARS,
} from './users.constants.js';

const MS_PER_DAY = 86_400_000;

/**
 * Awake hours left from `today` until the user turns `lifeExpectancyYears`.
 * Both dates are date-only values at midnight UTC. Never below 0.
 */
export function remainingAwakeHours(
  dateOfBirth: Date,
  today: Date,
  lifeExpectancyYears: number = DEFAULT_LIFE_EXPECTANCY_YEARS,
): number {
  const end = new Date(dateOfBirth);
  end.setUTCFullYear(end.getUTCFullYear() + lifeExpectancyYears);

  const daysLeft = Math.round((end.getTime() - today.getTime()) / MS_PER_DAY);
  const hours = Math.max(0, daysLeft) * AWAKE_HOURS_PER_DAY;
  return hours;
}
