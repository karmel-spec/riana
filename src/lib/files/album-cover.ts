// Cover pictures for album and journal tiles. Pure helpers so they can be tested;
// the fetch that uses them lives in album-cover-fetch.ts.

/** The size Google is asked for: a square crop, big enough for a sharp tile on a phone. */
const SQUARE = "=w480-h480-c";

/**
 * The words under a tile: the title without a trailing note in brackets or after a dash
 * ("Rich's journals (Drive folder)" → "Rich's journals", "Diana's blog (Blogger) — full history" → "Diana's blog").
 */
export function shortTitle(title: string): string {
  const t = title.replace(/\s+[—–]\s+.*$/, "").replace(/\s*\([^)]*\)\s*$/, "").trim();
  return t || title.trim();
}

/** True for a Google Photos share link (photos.app.goo.gl or photos.google.com). */
export function isGooglePhotosLink(url: string): boolean {
  return /^https:\/\/(photos\.app\.goo\.gl|photos\.google\.com)\//i.test(url.trim());
}

/**
 * The cover from a shared album's page: its og:image, resized to a square tile.
 * Only Google's own image host is accepted, so a page can't point the tile anywhere else.
 */
export function coverFromHtml(html: string): string | null {
  const m = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
    ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  if (!m) return null;
  const src = m[1].replace(/&amp;/g, "&");
  if (!/^https:\/\/lh\d\.googleusercontent\.com\//.test(src)) return null;
  return src.replace(/=[^/=]*$/, "") + SQUARE;
}
