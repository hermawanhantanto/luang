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
