/**
 * The years a journal covers, read from its period ("2006", "March 2006 – January 2007") or, failing that, its title.
 * A span counts every year in it, so a 2006–2008 journal is found under 2007 too. Parts joined by a comma or "and"
 * are separate spans: "1992–1995 and 2006" skips the years in between.
 */
export function yearsOf(period: string | null | undefined, title = ""): number[] {
  const found = (s: string) => [...s.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)].map((m) => Number(m[1]));
  const text = found(period ?? "").length > 0 ? period ?? "" : title;
  const years = new Set<number>();
  for (const part of text.split(/[,;]|\band\b/i)) {
    const ys = found(part);
    if (ys.length === 0) continue;
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) years.add(y);
  }
  return [...years].sort((a, b) => a - b);
}
