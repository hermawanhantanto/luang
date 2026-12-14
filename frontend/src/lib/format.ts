/** Formats a non-negative integer with Indonesian dot thousand separators (e.g. 270.280). */
export function formatIndonesianNumber(value: number): string {
  const rounded = Math.max(0, Math.round(value));
  const digits = String(rounded);
  const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return formatted;
}

/** Formats minutes into concise Indonesian duration text (e.g. 35m, 1j, 3j 15m). */
export function formatDuration(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(minutes));
  if (safeMinutes < 60) {
    const result = `${safeMinutes}m`;
    return result;
  }
  const hours = Math.floor(safeMinutes / 60);
  const remaining = safeMinutes % 60;
  const result = remaining > 0 ? `${hours}j ${remaining}m` : `${hours}j`;
  return result;
}

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

/** Formats a date as Indonesian weekday, day and month (e.g. Senin, 14 Desember). */
export function formatLongDate(date: Date): string {
  const formatted = `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
  return formatted;
}

/** Local calendar date as YYYY-MM-DD, used to key "today" queries. */
export function toLocalDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const key = `${date.getFullYear()}-${month}-${day}`;
  return key;
}

/** Turns an HH:MM time into the Indonesian dotted form (e.g. 06:45 -> 06.45). */
export function formatClock(time: string): string {
  const formatted = time.slice(0, 5).replace(':', '.');
  return formatted;
}
