import type { DurationValues } from './schemas';

/** Minutes from a preset chip, or from the custom hours and minutes fields. */
export function resolveDurationMinutes(values: DurationValues): number {
  if (values.duration !== 'custom') {
    const preset = Number(values.duration);
    return preset;
  }
  const minutes = Number(values.customHours || 0) * 60 + Number(values.customMinutes || 0);
  return minutes;
}
