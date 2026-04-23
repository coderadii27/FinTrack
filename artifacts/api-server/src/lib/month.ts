export function currentMonthKey(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function monthKeyOf(dateStr: string): string {
  // YYYY-MM-DD -> YYYY-MM
  return dateStr.slice(0, 7);
}

export function monthBounds(monthKey: string): { start: string; end: string } {
  // returns inclusive start (YYYY-MM-01) and exclusive end (next month -01)
  const [y, m] = monthKey.split("-").map(Number);
  const start = `${y}-${String(m).padStart(2, "0")}-01`;
  const ny = m === 12 ? y + 1 : y;
  const nm = m === 12 ? 1 : m + 1;
  const end = `${ny}-${String(nm).padStart(2, "0")}-01`;
  return { start, end };
}
