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
