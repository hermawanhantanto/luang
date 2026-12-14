import { DAY_NAMES, REPEAT_PRESETS } from './constants';
import type { AddActivityFormValues, CreateActivityPayload } from './schemas';
import type { CreatedActivity } from './types';

/** ISO weekday (1 = Monday ... 7 = Sunday) of a date on the phone's clock. */
export function isoWeekday(date: Date): number {
  const weekday = date.getDay() === 0 ? 7 : date.getDay();
  return weekday;
}

/** First day of `days` after today, wrapping to next week. */
export function nextRepeatDay(days: readonly number[], today: number): number {
  const next = days.find((day) => day > today) ?? days[0];
  return next;
}

/** Hint under the repeat options: whether today's list gets it, or when it first appears. */
export function describeRepeatHint(days: readonly number[], today: number): string {
  if (days.includes(today)) {
    return 'Hari ini juga masuk daftar, lalu muncul sendiri di tiap jadwalnya.';
  }
  const hint = `Hari ini bukan jadwalnya, jadi belum masuk daftar. Muncul pertama hari ${DAY_NAMES[nextRepeatDay(days, today)]}.`;
  return hint;
}

/** Planned minutes from a preset chip, or from the custom hours and minutes fields. */
export function resolvePlannedMinutes(values: AddActivityFormValues): number {
  if (values.duration !== 'custom') {
    const preset = Number(values.duration);
    return preset;
  }
  const minutes = Number(values.customHours || 0) * 60 + Number(values.customMinutes || 0);
  return minutes;
}

/** Turns validated form values into the POST /api/activities body. */
export function buildCreateActivityPayload(values: AddActivityFormValues): CreateActivityPayload {
  const payload: CreateActivityPayload = {
    name: values.name.trim(),
    plannedMinutes: resolvePlannedMinutes(values),
    isPrio: values.isPrio,
    ...(values.plannedTime ? { plannedTime: values.plannedTime } : {}),
    ...(values.repeat ? { repeatDays: [...REPEAT_PRESETS[values.repeatPreset].days] } : {}),
  };
  return payload;
}

/** Toast after saving: added today, added as a repeating routine, or a routine that starts later. */
export function describeCreatedActivity(
  created: CreatedActivity,
  values: AddActivityFormValues,
  today: number,
): string {
  const name = values.name.trim();
  if (!created.routine) {
    return `${name} ditambahkan`;
  }
  const preset = REPEAT_PRESETS[values.repeatPreset];
  if (created.activity) {
    const repeating = `${name} ditambahkan, berulang ${preset.label.toLowerCase()}`;
    return repeating;
  }
  const later = `${name} jadi rutinitas ${preset.label}. Muncul pertama hari ${DAY_NAMES[nextRepeatDay(created.routine.daysOfWeek, today)]}.`;
  return later;
}

/** Keeps only digits and inserts the colon, so typing 0645 shows 06:45. */
export function maskTimeInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  const masked = digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
  return masked;
}
