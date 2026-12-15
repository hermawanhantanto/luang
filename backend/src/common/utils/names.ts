/** Lower-cased with single spaces, so "Baca  Buku" matches "baca buku". */
export function normalizeName(name: string): string {
  const normalized = name.trim().toLowerCase().replace(/\s+/g, ' ');
  return normalized;
}
