"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { JournalPage } from "@/lib/types";
import { doubts, segments } from "@/lib/journals/markup";
import { ChevronLeft, ChevronRight } from "@/components/icons";

const fmt = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** A line of as-written text with struck-out, inserted, unsure and unreadable words shown as such. */
function Marked({ line }: { line: string }) {
  return (
    <>
      {segments(line).map((s, i) =>
        s.kind === "struck" ? <s key={i} className="text-ink-soft">{s.text}</s>
        : s.kind === "inserted" ? <sup key={i} className="text-evergreen">{s.text}</sup>
        : s.kind === "unsure" ? <span key={i} className="underline decoration-brass-deep decoration-dotted underline-offset-4" title="We are not sure of this word">{s.text}</span>
        : s.kind === "illegible" ? <span key={i} className="rounded bg-brass-tint px-1 text-[0.85em] text-ink-soft">unreadable</span>
        : <span key={i}>{s.text}</span>)}
    </>
  );
}

export function PageReader({ slug, page, contents, big, canEdit }: { slug: string; page: JournalPage; contents: { seq: number; label: string }[]; big: boolean; canEdit: boolean }) {
  const router = useRouter();
  const [scan, setScan] = useState<"clean" | "original">(page.clean_path ? "clean" : "original");
  const [text, setText] = useState<"reading" | "written">("reading");
  const [zoom, setZoom] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const spot = useRef<{ fx: number; fy: number } | null>(null);
  // After enlarging, bring the place that was clicked to the middle of the viewer.
  useEffect(() => {
    const el = view.current; const s = spot.current;
    if (!zoom || !el || !s) return;
    el.scrollLeft = s.fx * el.scrollWidth - el.clientWidth / 2;
    el.scrollTop = s.fy * el.scrollHeight - el.clientHeight / 2;
    spot.current = null;
  }, [zoom]);
  const last = contents.at(-1)?.seq ?? page.seq;
  const prev = page.seq > 1 ? page.seq - 1 : null;
  const next = page.seq < last ? page.seq + 1 : null;
  const go = (n: number | null) => { if (n) router.push(`/journals/${slug}/${n}`); };

  // Arrow keys turn the page, unless the reader is typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowRight" && next) router.push(`/journals/${slug}/${next}`);
      if (e.key === "ArrowLeft" && prev) router.push(`/journals/${slug}/${prev}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, slug, next, prev]);

  const original = page.drive_file_id ? `https://drive.google.com/thumbnail?id=${page.drive_file_id}&sz=w1600` : null;
  const src = scan === "clean" && page.clean_path ? `/journals/scan/${page.id}` : original;
  const body = text === "reading" ? page.text_reading : page.text_written;
  const unsure = doubts(page.text_written ?? "");
  const tab = (on: boolean) => `min-h-[44px] rounded-lg px-4 font-semibold ${on ? "bg-paper text-evergreen shadow-sm" : "text-ink-soft"}`;
  const turn = `flex min-h-[52px] items-center gap-1 rounded-xl border border-rule bg-paper px-4 font-semibold text-evergreen no-underline disabled:opacity-40 ${big ? "text-[1.15rem]" : ""}`;

  // On a phone: Previous and Next side by side, the page menu on its own line underneath.
  const pager = (
    <div className="grid grid-cols-2 items-center gap-3 sm:flex sm:flex-wrap sm:justify-between">
      <button type="button" onClick={() => go(prev)} disabled={!prev} className={turn}><ChevronLeft size={22} /> Previous</button>
      <label className="order-last col-span-2 flex min-w-0 items-center gap-2 text-ink-soft sm:order-none">
        <span className="shrink-0">Page</span>
        <select value={page.seq} onChange={(e) => go(Number(e.target.value))} className="field min-h-[48px] min-w-0 flex-1 sm:w-auto sm:flex-none" aria-label="Go to page">
          {contents.map((c) => <option key={c.seq} value={c.seq}>{c.seq}{c.label ? ` · ${c.label}` : ""}</option>)}
        </select>
        <span className="shrink-0 whitespace-nowrap">of {last}</span>
      </label>
      <button type="button" onClick={() => go(next)} disabled={!next} className={`${turn} justify-self-end`}>Next <ChevronRight size={22} /></button>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <h1 className={`font-semibold leading-tight ${big ? "text-[2rem]" : "text-[1.7rem]"}`}>{page.entry_date ? fmt(page.entry_date) : page.date_written ?? `Page ${page.seq}`}</h1>
      {pager}

      <div className="grid items-start gap-5 md:grid-cols-2">
        <section aria-label="The page" className="card flex flex-col gap-3 p-4">
          {page.clean_path && original && (
            <div role="tablist" aria-label="Which picture" className="grid grid-cols-2 gap-1 rounded-xl bg-parchment p-1">
              <button type="button" role="tab" aria-selected={scan === "clean"} onClick={() => setScan("clean")} className={tab(scan === "clean")}>Cleaned up</button>
              <button type="button" role="tab" aria-selected={scan === "original"} onClick={() => setScan("original")} className={tab(scan === "original")}>Original photo</button>
            </div>
          )}
          {src ? (
            <div ref={view} role="button" tabIndex={0} aria-label={zoom ? "Enlarged page: drag to move around, click to shrink" : "Enlarge the page"}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setZoom((z) => !z); } }}
              onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, left: view.current?.scrollLeft ?? 0, top: view.current?.scrollTop ?? 0, moved: false }; if (zoom) e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={(e) => {
                const d = drag.current; const el = view.current;
                if (!d || !el || !zoom) return;
                const dx = e.clientX - d.x, dy = e.clientY - d.y;
                if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true;
                el.scrollLeft = d.left - dx; el.scrollTop = d.top - dy;
              }}
              onPointerUp={(e) => {
                const d = drag.current; drag.current = null;
                if (!d || d.moved) return;        // a drag moves the page; only a plain click zooms
                const el = view.current; const box = el?.getBoundingClientRect();
                const fx = box ? (e.clientX - box.left) / box.width : 0.5, fy = box ? (e.clientY - box.top) / box.height : 0.5;
                setZoom((z) => { if (!z) spot.current = { fx, fy }; return !z; });
              }}
              onPointerCancel={() => { drag.current = null; }}
              className={`block w-full touch-pan-x touch-pan-y select-none overflow-auto rounded-xl border border-rule bg-white ${zoom ? "max-h-[85vh] cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a private signed link or a Drive thumbnail; the image optimizer can't fetch either */}
              <img src={src} alt={`Journal page ${page.seq}, ${scan === "clean" ? "cleaned scan" : "original photo"}`} draggable={false} className={zoom ? "w-[220%] max-w-none" : "w-full"} />
            </div>
          ) : <p className="rounded-xl border border-dashed border-rule px-4 py-10 text-center text-ink-soft">No picture of this page yet.</p>}
          <p className="flex flex-wrap justify-between gap-2 text-[0.85rem] text-ink-soft">
            <span>{zoom ? "Drag to move around. Click to shrink." : "Tap the page to enlarge it."}</span>
            {page.drive_file_id && <a href={`https://drive.google.com/file/d/${page.drive_file_id}/view`} target="_blank" rel="noreferrer" className="font-semibold text-evergreen">Open the original photo ↗</a>}
          </p>
        </section>

        <section aria-label="The typed text" className="card flex flex-col gap-3 p-5">
          <div role="tablist" aria-label="Which text" className="grid grid-cols-2 gap-1 rounded-xl bg-parchment p-1">
            <button type="button" role="tab" aria-selected={text === "reading"} onClick={() => setText("reading")} className={tab(text === "reading")}>Easy to read</button>
            <button type="button" role="tab" aria-selected={text === "written"} onClick={() => setText("written")} className={tab(text === "written")}>As written</button>
          </div>
          {body ? (
            <div className={`font-serif leading-relaxed ${big ? "text-[1.3rem]" : "text-[1.15rem]"}`}>
              {text === "reading"
                ? body.split(/\n{2,}/).map((para, i) => <p key={i} className="mb-4 last:mb-0"><Marked line={para.replace(/\n/g, " ")} /></p>)
                : body.split("\n").map((line, i) => <div key={i} className="min-h-[1.2em]"><Marked line={line} /></div>)}
            </div>
          ) : <p className="text-ink-soft">This page has not been typed up yet.</p>}

          {(page.people.length > 0 || page.places.length > 0) && (
            <dl className="mt-2 grid gap-2 border-t border-rule-soft pt-3 text-[0.95rem]">
              {page.people.length > 0 && <div><dt className="font-semibold text-ink-soft">People</dt><dd>{page.people.join(" · ")}</dd></div>}
              {page.places.length > 0 && <div><dt className="font-semibold text-ink-soft">Places</dt><dd>{page.places.join(" · ")}</dd></div>}
            </dl>
          )}
          {!page.reviewed && body && (
            <p className="rounded-xl bg-brass-tint px-4 py-3 text-[0.9rem]">
              Read from the handwriting by Claude; not yet checked by a person.{unsure > 0 && ` ${unsure} word${unsure === 1 ? " is" : "s are"} marked as unsure (dotted underline) or unreadable.`}
            </p>
          )}
          {canEdit && page.notes && <p className="text-[0.85rem] text-ink-soft">Note: {page.notes}</p>}
        </section>
      </div>

      {pager}
      <Link href={`/journals/${slug}`} className="self-center font-semibold text-evergreen">All pages in this journal</Link>
    </div>
  );
}
