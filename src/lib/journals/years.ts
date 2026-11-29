/**
 * The years a journal covers, read from its period ("2006", "March 2006 – January 2007") or, failing that, its title.
 * A span counts every year in it, so a 2006–2008 journal is found under 2007 too.
 */
export function yearsOf(period: string | null | undefined, title = ""): number[] {
  const found = (s: string) => [...s.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)].map((m) => Number(m[1]));
  const ys = found(period ?? "");
  const list = ys.length > 0 ? ys : found(title);
  if (list.length === 0) return [];
  const lo = Math.min(...list), hi = Math.max(...list);
  return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
}
