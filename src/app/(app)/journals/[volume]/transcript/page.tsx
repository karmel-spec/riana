import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSection } from "@/lib/session";
import * as data from "@/lib/data";
import { PrintButton } from "./print-button";

export const metadata = { title: "Journal transcript" };

const fmt = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The whole journal as one long typed document, for reading straight through or saving as a PDF. */
export default async function JournalTranscript({ params }: { params: Promise<{ volume: string }> }) {
  const { volume: slug } = await params;
  const v = await requireSection("family_history");
  const vol = (await data.getJournalVolumes(v)).find((x) => x.slug === slug);
  if (!vol) notFound();
  const pages = await data.getJournalTexts(v, vol.id);
  await data.logView(v, "family_history", "journal_transcript");
  const unchecked = pages.filter((p) => !p.reviewed).length;

  return (
    <>
      {/* When printed, only the transcript goes on paper: the menus and buttons are left off. */}
      <style>{`@media print { header, nav, aside, footer, .no-print { display: none !important; } main { padding: 0 !important; } body { background: #fff !important; } .transcript { font-size: 12pt; max-width: none !important; } .transcript section { break-inside: avoid-page; } }`}</style>
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/journals/${vol.slug}`} className="font-semibold text-evergreen">← {vol.title}</Link>
        <PrintButton />
      </div>
      <article className={`transcript mx-auto max-w-[70ch] font-serif leading-relaxed ${v.brief ? "text-[1.25rem]" : "text-[1.12rem]"}`}>
        <h1 className="text-[2rem] font-semibold leading-tight">{vol.title}</h1>
        {vol.period && <p className="text-ink-soft">{vol.period}</p>}
        {vol.intro && <p className="mt-3 whitespace-pre-line">{vol.intro}</p>}
        {unchecked > 0 && <p className="mt-3 rounded-xl bg-brass-tint px-4 py-3 font-sans text-[0.9rem]">Typed from the handwriting by Claude. {unchecked} of {pages.length} pages have not been checked by a person; “[?]” marks a word we are unsure of.</p>}
        {pages.map((p) => (
          <section key={p.id} className="mt-7 border-t border-rule-soft pt-4">
            <h2 className="font-sans text-[0.9rem] font-semibold text-ink-soft">
              <Link href={`/journals/${vol.slug}/${p.seq}`} className="text-ink-soft no-underline">Page {p.seq}{(p.entry_date || p.date_written) ? ` · ${p.entry_date ? fmt(p.entry_date) : p.date_written}` : ""}</Link>
            </h2>
            {p.text_reading
              ? p.text_reading.split(/\n{2,}/).map((para, i) => <p key={i} className="mt-3">{para.replace(/\n/g, " ")}</p>)
              : <p className="mt-3 text-ink-soft">(No writing on this page.)</p>}
          </section>
        ))}
      </article>
    </>
  );
}
