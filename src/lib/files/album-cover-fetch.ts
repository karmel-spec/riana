import "server-only";
import { coverFromHtml, isGooglePhotosLink } from "./album-cover";

/**
 * The cover picture of a shared Google Photos album, read from the album's own share page
 * and cached for a day. Null for anything that isn't a Google Photos link, or when the page
 * can't be read; the tile then shows a plain colored square instead.
 */
export async function albumCover(url: string): Promise<string | null> {
  if (!isGooglePhotosLink(url)) return null;
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; family-binder)" },
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return coverFromHtml(await res.text());
  } catch {
    return null;
  }
}

/** Covers for many links at once, keyed by link. */
export async function albumCovers(urls: string[]): Promise<Record<string, string | null>> {
  const unique = [...new Set(urls)];
  const covers = await Promise.all(unique.map(albumCover));
  return Object.fromEntries(unique.map((u, i) => [u, covers[i]]));
}
