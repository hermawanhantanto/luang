/** An app the user limits, as GET /api/apps returns it. */
export type TrackedApp = {
  id: string;
  packageName: string;
  label: string;
  limitMinutes: number;
  isActive: boolean;
};

/** Where today's per-app minutes came from; 'unavailable' when reading them failed. */
export type UsageSource = 'device' | 'no-access' | 'mock' | 'unavailable';

/** Today's foreground minutes per Android package, plus where they came from. */
export type TodayUsageSnapshot = {
  source: UsageSource;
  minutesByPackage: Record<string, number>;
};

/** How close an app is to its daily limit. */
export type LimitStatus = 'safe' | 'warn' | 'over';

/** One "Batas hari ini" row, ready to render. */
export type LimitRowModel = {
  id: string;
  packageName: string;
  label: string;
  usedMinutes: number;
  limitMinutes: number;
  percent: number;
  status: LimitStatus;
};
