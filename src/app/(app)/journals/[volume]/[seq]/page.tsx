import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSection, canWrite } from "@/lib/session";
import * as data from "@/lib/data";
import { PageReader } from "./page-reader";

export const metadata = { title: "Journal page" };

/** The reader: one journal page, scan on the left and typed text on the right, with the pages either side a tap away. */
export default async function JournalPageView({ params }: { params: Promise<{ volume: string; seq: string }> }) {
  const { volume: slug, seq: raw } = await params;
  const seq = Number(raw);
  if (!Number.isInteger(seq) || seq < 1) notFound();
  const v = await requireSection("family_history");
  const vol = (await data.getJournalVolumes(v)).find((x) => x.slug === slug);
  if (!vol) notFound();
  const [page, pages] = await Promise.all([data.getJournalPage(v, vol.id, seq), data.getJournalPages(v, vol.id)]);
  if (!page) notFound();
  await data.logView(v, "family_history", "journal_page");

  return (
    <>
      <nav aria-label="Where you are" className="mb-3 text-[0.95rem]">
        <Link href="/journals" className="font-semibold text-evergreen">Journals</Link> <span className="text-ink-soft">›</span>{" "}
        <Link href={`/journals/${vol.slug}`} className="font-semibold text-evergreen">{vol.title}</Link>
      </nav>
      <PageReader key={page.id} slug={vol.slug} page={page} big={v.brief} canEdit={canWrite(v, "family_history") && !v.brief}
        contents={pages.map((p) => ({ seq: p.seq, label: p.entry_date ?? p.date_written ?? "" }))} />
    </>
  );
}
