import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSection } from "@/lib/session";
import * as data from "@/lib/data";
import { Empty, PageHeader, SectionCard } from "@/components/ui";
import { subjectName } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ volume: string }> }) {
  const { volume } = await params;
  return { title: `Journal · ${volume}` };
}

const fmt = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** One journal volume: what it is, then its contents by date, each line opening that page in the reader. */
export default async function JournalVolumePage({ params }: { params: Promise<{ volume: string }> }) {
  const { volume: slug } = await params;
  const v = await requireSection("family_history");
  const vol = (await data.getJournalVolumes(v)).find((x) => x.slug === slug);
  if (!vol) notFound();
  const pages = await data.getJournalPages(v, vol.id);
  await data.logView(v, "family_history", "journal_volume");
  const parent = v.brief;
  const unchecked = pages.filter((p) => !p.reviewed).length;

  return (
    <>
      <PageHeader eyebrow={parent ? undefined : `Journals · ${vol.author === "both" ? "Shared" : subjectName(vol.author)}`} title={vol.title}
        intro={vol.period ?? undefined}
        actions={pages.length > 0 ? <><Link href={`/journals/${vol.slug}/1`} className="btn-primary no-underline">Read page by page</Link><Link href={`/journals/${vol.slug}/transcript`} className="btn-secondary no-underline">Whole transcript</Link></> : undefined} />

      {(vol.intro || (!parent && vol.source_note)) && (
        <div className={`mb-6 grid gap-6 ${!parent && vol.intro && vol.source_note ? "lg:grid-cols-2" : ""}`}>
          {vol.intro && <SectionCard title="About this journal"><p className="whitespace-pre-line">{vol.intro}</p></SectionCard>}
          {!parent && vol.source_note && (
            <SectionCard title="Source note">
              <p className="whitespace-pre-line text-ink-soft">{vol.source_note}</p>
              {vol.drive_folder && <a href={vol.drive_folder} target="_blank" rel="noreferrer" className="font-semibold text-evergreen">Original photos in Drive ↗</a>}
            </SectionCard>
          )}
        </div>
      )}

      {!parent && unchecked > 0 && (
        <p role="note" className="mb-6 rounded-2xl border border-brass-deep/40 bg-brass-tint px-5 py-4">
          The typed text was read from the handwriting by Claude and has not been checked by a person on {unchecked} of {pages.length} pages. Compare with the scan before quoting it.
        </p>
      )}

      <section className="card">
        <h2 className={`mb-3 font-semibold ${parent ? "text-[1.5rem]" : "text-[1.35rem]"}`}>Pages</h2>
        {pages.length === 0 ? <Empty>No pages have been added to this journal yet.</Empty> : (
          <ol className="divide-y divide-rule-soft">
            {pages.map((p) => (
              <li key={p.id}>
                <Link href={`/journals/${vol.slug}/${p.seq}`} className="flex items-baseline gap-4 py-3 text-ink no-underline hover:bg-evergreen-tint/40">
                  <span className="w-12 shrink-0 text-right font-semibold text-ink-soft">{p.seq}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`font-semibold ${parent ? "text-[1.2rem]" : ""}`}>{p.entry_date ? fmt(p.entry_date) : p.date_written ?? "Undated"}</span>
                    {p.summary && <span className="block text-ink-soft">{p.summary}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
