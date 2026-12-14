/** ISO weekdays (1 = Monday) of a routine that repeats on weekdays. */
export const WEEKDAYS = [1, 2, 3, 4, 5];

/** ISO weekdays of a routine that repeats on weekends. */
export const WEEKEND_DAYS = [6, 7];

/** Short Indonesian day names indexed by ISO weekday. */
export const SHORT_DAY_NAMES: Record<number, string> = {
  1: 'Sen',
  2: 'Sel',
  3: 'Rab',
  4: 'Kam',
  5: 'Jum',
  6: 'Sab',
  7: 'Min',
};

/** Planned-duration chips on the add form, in minutes. */
export const DURATION_PRESETS = [15, 30, 60, 120] as const;

/** Duration picked when the add form opens. */
export const DEFAULT_DURATION_MINUTES = 30;

/** Longest planned duration the backend accepts (24 hours). */
export const MAX_PLANNED_MINUTES = 1440;

/** Longest activity name the backend accepts. */
export const MAX_ACTIVITY_NAME_LENGTH = 100;

/** Repeat schedules offered when "Ulangi" is on. */
export const REPEAT_PRESETS = {
  daily: { label: 'Tiap hari', days: [1, 2, 3, 4, 5, 6, 7] },
  weekdays: { label: 'Hari kerja', days: [1, 2, 3, 4, 5] },
  weekend: { label: 'Weekend', days: [6, 7] },
} as const;

/** Full Indonesian day names indexed by ISO weekday. */
export const DAY_NAMES: Record<number, string> = {
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
  7: 'Minggu',
};

/** Start time typed as HH:MM, 00:00 to 23:59. */
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Digits only, or empty. */
export const WHOLE_NUMBER_PATTERN = /^\d*$/;
