"use client";

/**
 * Opens 1Password in a window of its own, beside the binder, so the binder stays where it was.
 * Phones have no separate windows, and a blocked pop-up returns nothing: both fall back to a new tab.
 */
export function Open1Password({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer"
      onClick={(e) => {
        const w = Math.min(1100, window.screen.availWidth - 80), h = Math.min(820, window.screen.availHeight - 80);
        const win = window.open(href, "onepassword", `width=${w},height=${h},left=${Math.max(0, (window.screen.availWidth - w) / 2)},top=40`);
        if (!win) return;            // pop-up blocked: let the link open a new tab instead
        win.opener = null;           // the other site gets no handle on the binder
        e.preventDefault();
      }}
      className="btn-primary mb-6 inline-flex min-h-[60px] items-center gap-3 px-6 text-[1.25rem] no-underline">
      <img src="/logos/1password.svg" alt="" className="h-8 w-8 shrink-0" /> {/* eslint-disable-line @next/next/no-img-element */}
      Open 1Password ↗
    </a>
  );
}
