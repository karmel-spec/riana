"use client";

import { useState, type ReactNode } from "react";
import { Play } from "@/components/icons";

/**
 * Square picture tiles with a short title underneath, for the Photos, Journals and Books pages.
 * A tile is either a link (opens in a new tab) or a button (plays a slideshow here).
 */

export function CoverRow({ label, children, big }: { label?: string; children: ReactNode; big?: boolean }) {
  return (
    <section className="mb-8">
      {label && <h2 className={`mb-3 font-semibold ${big ? "text-[1.5rem]" : "text-[1.25rem]"}`}>{label}</h2>}
      {/* Scrolls sideways; the edge padding lets the last tile clear the screen edge on a phone. */}
      <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">{children}</ul>
    </section>
  );
}

export function CoverGrid({ label, children, big }: { label?: string; children: ReactNode; big?: boolean }) {
  return (
    <section className="mb-8">
      {label && <h2 className={`mb-3 font-semibold ${big ? "text-[1.5rem]" : "text-[1.25rem]"}`}>{label}</h2>}
      <ul className={`grid gap-5 ${big ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"}`}>{children}</ul>
    </section>
  );
}

type TileProps = {
  title: string;
  sub?: string | null;
  src?: string | null;        // the cover picture; a plain square with the icon when missing or broken
  icon: ReactNode;
  big?: boolean;
  play?: boolean;             // a play badge on the cover
  inRow?: boolean;            // fixed width, for a sideways-scrolling row
  extra?: ReactNode;          // e.g. a Remove button, under the title
};

export function CoverLink({ href, ...p }: TileProps & { href?: string | null }) {
  const body = <TileBody {...p} />;
  return (
    <li className={tileWidth(p)}>
      {href
        ? <a href={href} target="_blank" rel="noreferrer" className="group block text-ink no-underline" aria-label={`${p.title} (opens in a new tab)`}>{body}</a>
        : <div className="text-ink">{body}</div>}
      {p.extra}
    </li>
  );
}

export function CoverButton({ onClick, ...p }: TileProps & { onClick: () => void }) {
  return (
    <li className={tileWidth(p)}>
      <button type="button" onClick={onClick} className="group block w-full text-left text-ink" aria-label={`Play ${p.title}`}><TileBody {...p} /></button>
      {p.extra}
    </li>
  );
}

function tileWidth({ inRow, big }: TileProps) {
  return inRow ? `shrink-0 snap-start ${big ? "w-[180px]" : "w-[150px]"}` : "min-w-0";
}

function TileBody({ title, sub, src, icon, big, play }: TileProps) {
  const [broken, setBroken] = useState(false);
  const picture = src && !broken;
  return (
    <>
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-rule bg-evergreen-tint transition group-hover:border-evergreen-mid group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-evergreen">
        {picture
          // eslint-disable-next-line @next/next/no-img-element -- covers come from Google or private signed links; the image optimizer can't fetch them
          ? <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
          : <div className="flex h-full w-full items-center justify-center text-evergreen">{icon}</div>}
        {play && (
          <span className={`absolute bottom-2 right-2 flex items-center justify-center rounded-full bg-paper/95 text-evergreen shadow ${big ? "h-12 w-12" : "h-10 w-10"}`}>
            <Play size={big ? 24 : 20} />
          </span>
        )}
      </div>
      <div className={`mt-2 font-semibold leading-snug ${big ? "text-[1.2rem]" : "text-[1.02rem]"}`}>{title}</div>
      {sub && <div className="text-[0.9rem] text-ink-soft">{sub}</div>}
    </>
  );
}
