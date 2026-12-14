/** Part of the day that sets the greeting and the voice button. */
export type DayPart = 'morning' | 'midday' | 'afternoon' | 'night';

/** Today's awake minutes split into activities, app usage and the untracked rest. */
export type SpendBreakdown = {
  totalMinutes: number;
  activityMinutes: number;
  appUsageMinutes: number;
  untrackedMinutes: number;
};

/** Remaining life shown under the balance: years and months left, and the age they run to. */
export type LifeLeft = {
  years: number;
  months: number;
  targetAge: number;
};
