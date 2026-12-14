import type { DayPart } from './types';

/** Hour the awake day is assumed to start, matching 16 awake hours a day. */
export const WAKE_HOUR = 6;

/** Awake hours per day the backend uses for the balance. */
export const AWAKE_HOURS_PER_DAY = 16;

/** Days per year used to turn awake days into years and months. */
export const DAYS_PER_YEAR = 365.25;

/** Hour from which Home greets "Siang". */
export const MIDDAY_HOUR = 11;

/** Hour from which Home greets "Sore" and offers "Tambah lewat suara". */
export const AFTERNOON_HOUR = 15;

/** Hour from which Home greets "Malam" and offers the night recap. */
export const NIGHT_HOUR = 18;

/** Hour before which it still counts as night (late hours before the next morning). */
export const MORNING_HOUR = 4;

/** Greeting word for each part of the day. */
export const GREETINGS: Record<DayPart, string> = {
  morning: 'Pagi',
  midday: 'Siang',
  afternoon: 'Sore',
  night: 'Malam',
};

/** Voice button label for each part of the day. */
export const FAB_LABELS: Record<DayPart, string> = {
  morning: 'Rencanakan hari',
  midday: 'Tambah lewat suara',
  afternoon: 'Tambah lewat suara',
  night: 'Cerita hari ini',
};
