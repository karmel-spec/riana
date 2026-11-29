/**
 * The pages the Brief view's menu offers (keep in step with ITEMS in components/shell/parent-nav.tsx).
 * A search result anywhere else belongs to the Full view.
 */
export const BRIEF_PAGES = ["/", "/contacts", "/calendar", "/collections/photos", "/riana", "/passwords", "/wishes", "/history", "/journals", "/collections/books", "/collections/imemories", "/search"];

/** True when a link (with or without an #anchor) opens a page the Brief view has. */
export function inBriefView(href: string): boolean {
  const path = href.split(/[?#]/)[0] || "/";
  return BRIEF_PAGES.includes(path) || path.startsWith("/journals/");
}
