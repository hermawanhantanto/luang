import { WARN_RATIO } from './constants';
import type {
  LimitRowModel,
  LimitStatus,
  TodayUsageSnapshot,
  TrackedApp,
  UsageSource,
} from './types';

/** Local midnight of the given moment, where the phone's day starts. */
export function startOfLocalDay(now: Date): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return start;
}

/** True when the minutes are real or sample data, so limits can be judged safe or over. */
export function isUsageKnown(source: UsageSource | undefined): boolean {
  const known = source === 'device' || source === 'mock';
  return known;
}

/** Safe under 80% of the limit, warn from 80%, over once the limit is reached. */
export function getLimitStatus(usedMinutes: number, limitMinutes: number): LimitStatus {
  if (limitMinutes <= 0 || usedMinutes >= limitMinutes) {
    return 'over';
  }
  const status: LimitStatus = usedMinutes / limitMinutes >= WARN_RATIO ? 'warn' : 'safe';
  return status;
}

/** Active apps joined with today's usage, in the order the API sent them. */
export function buildLimitRows(
  apps: TrackedApp[],
  usage: TodayUsageSnapshot | undefined,
): LimitRowModel[] {
  const rows = apps
    .filter((app) => app.isActive)
    .map((app) => {
      const usedMinutes = Math.max(0, Math.round(usage?.minutesByPackage[app.packageName] ?? 0));
      const percent =
        app.limitMinutes > 0 ? Math.min(100, Math.round((usedMinutes / app.limitMinutes) * 100)) : 100;
      const row: LimitRowModel = {
        id: app.id,
        packageName: app.packageName,
        label: app.label,
        usedMinutes,
        limitMinutes: app.limitMinutes,
        percent,
        status: getLimitStatus(usedMinutes, app.limitMinutes),
      };
      return row;
    });
  return rows;
}

/** Total minutes spent today in the limited apps. */
export function sumUsedMinutes(rows: LimitRowModel[]): number {
  const total = rows.reduce((sum, row) => sum + row.usedMinutes, 0);
  return total;
}

/** How many limited apps are still under their limit. */
export function countSafeLimits(rows: LimitRowModel[]): number {
  const safe = rows.filter((row) => row.status !== 'over').length;
  return safe;
}

/** "Lewat 4m", "Tinggal 6m" or "Sisa 12m" under a limit bar. */
export function describeLimitRow(row: LimitRowModel): { minutes: number; prefix: string } {
  if (row.status === 'over') {
    const over = { prefix: 'Lewat', minutes: row.usedMinutes - row.limitMinutes };
    return over;
  }
  const left = {
    prefix: row.status === 'warn' ? 'Tinggal' : 'Sisa',
    minutes: row.limitMinutes - row.usedMinutes,
  };
  return left;
}
