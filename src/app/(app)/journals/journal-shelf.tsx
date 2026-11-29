"use client";

import Link from "next/link";
import { useState } from "react";
import { Book } from "@/components/icons";

export type ShelfBook = { id: string; slug: string; title: string; years: number[]; cover: string | null };

/** Diana's journals in year order: pick a year from the menu, or scroll the covers sideways; a cover opens the reader. */
export function JournalShelf({ books, big }: { books: ShelfBook[]; big?: boolean }) {
  const [year, setYear] = useState("all");
  const years = [...new Set(books.flatMap((b) => b.years))].sort((a, b) => a - b);
  const shown = year === "all" ? books : books.filter((b) => b.years.includes(Number(year)));
  const span = (b: ShelfBook) => b.years.length === 0 ? "No date" : b.years.length === 1 ? String(b.years[0]) : `${b.years[0]}–${b.years[b.years.length - 1]}`;

  return (
    <section className="mb-8">
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className={`font-semibold ${big ? "text-[1.5rem]" : "text-[1.25rem]"}`}>Diana’s journals</h2>
        {years.length > 0 && (
          <label className="flex items-center gap-2 text-[1.05rem]">
            <span className="text-ink-soft">Year</span>
            <select value={year} onChange={(e) => setYear(e.target.value)} className="min-h-[48px] rounded-xl border border-rule bg-paper px-3 text-[1.05rem] font-semibold">
              <option value="all">All years</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
        )}
      </div>

      {/* Scrolls sideways; the edge padding lets the last cover clear the screen edge on a phone. */}
      <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
        {shown.map((b) => (
          <li key={b.id} className={`shrink-0 snap-start ${big ? "w-[200px]" : "w-[170px]"}`}>
            <Link href={`/journals/${b.slug}/1`} className="group block text-ink no-underline" aria-label={`Read ${b.title}`}>
              <span className="block aspect-[3/4] w-full overflow-hidden rounded-2xl border border-rule bg-evergreen-tint transition group-hover:border-evergreen-mid">
                {b.cover
                  // eslint-disable-next-line @next/next/no-img-element -- a private signed link; the image optimizer can't fetch it
                  ? <img src={b.cover} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                  : <span className="flex h-full w-full items-center justify-center text-evergreen"><Book size={44} /></span>}
              </span>
              <span className="mt-2 block text-[0.95rem] font-semibold text-evergreen">{span(b)}</span>
              <span className={`block font-semibold leading-snug ${big ? "text-[1.2rem]" : "text-[1.02rem]"}`}>{b.title}</span>
            </Link>
            <Link href={`/journals/${b.slug}/transcript`} className="mt-1 inline-block text-[0.95rem] font-semibold text-evergreen">Whole transcript</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
