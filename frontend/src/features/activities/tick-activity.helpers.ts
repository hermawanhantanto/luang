import { formatDuration } from '@/lib/format';
import { DEFAULT_DURATION_MINUTES, DURATION_PRESETS } from './constants';
import type { TickActivityFormValues } from './schemas';
import type { TodayActivity } from './types';

/** Tick sheet starts on the planned duration: its chip, or "Lainnya" filled with hours and minutes. */
export function tickDefaults(activity: TodayActivity): TickActivityFormValues {
  const planned = activity.plannedMinutes ?? DEFAULT_DURATION_MINUTES;
  if ((DURATION_PRESETS as readonly number[]).includes(planned)) {
    const preset: TickActivityFormValues = {
      duration: String(planned) as TickActivityFormValues['duration'],
      customHours: '',
      customMinutes: '',
    };
    return preset;
  }
  const custom: TickActivityFormValues = {
    duration: 'custom',
    customHours: String(Math.floor(planned / 60)),
    customMinutes: String(planned % 60),
  };
  return custom;
}

/** Question under the activity name: how long it took, and the plan when there is one. */
export function describeTickQuestion(activity: TodayActivity): string {
  if (!activity.plannedMinutes) {
    return 'Berapa lama tadi?';
  }
  const question = `Berapa lama tadi? Rencananya ${formatDuration(activity.plannedMinutes)}.`;
  return question;
}

/** Marks one activity done with its minutes, or back to planned, inside today's list. */
export function applyStatusChange(
  activities: TodayActivity[],
  id: string,
  actualMinutes: number | null,
): TodayActivity[] {
  const updated = activities.map((activity) =>
    activity.id === id
      ? { ...activity, status: actualMinutes === null ? ('PLANNED' as const) : ('DONE' as const), actualMinutes }
      : activity,
  );
  return updated;
}

/** Toast after ticking: minutes logged, how many stars are left, or that every star is done. */
export function describeTicked(activities: TodayActivity[], ticked: TodayActivity, actualMinutes: number): string {
  const after = applyStatusChange(activities, ticked.id, actualMinutes);
  const starred = after.filter((activity) => activity.isPrio);
  const starsLeft = starred.filter((activity) => activity.status !== 'DONE').length;
  if (ticked.isPrio && starsLeft === 0) {
    return 'Semua bintang selesai. Tinggal jaga batas sampai malam.';
  }
  const logged = `${ticked.name}: ${formatDuration(actualMinutes)} tercatat.`;
  if (starsLeft > 0) {
    const withStars = `${logged} ${starsLeft} bintang lagi.`;
    return withStars;
  }
  return logged;
}
