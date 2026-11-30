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
  const cover = pages.find((p) => p.clean_path);

  return (
    <>
      {/* Which journal these pages come from: its cover (the first scanned page) beside its name. */}
      <nav aria-label="Where you are" className="mb-4 flex items-center gap-4 text-[0.95rem]">
        {cover && (
          <Link href={`/journals/${vol.slug}/${cover.seq}`} aria-label={`See the cover of ${vol.title}`} title="See the cover"
            className="block h-[92px] w-[69px] shrink-0 overflow-hidden rounded-lg border border-rule bg-evergreen-tint transition hover:border-evergreen-mid">
            {/* eslint-disable-next-line @next/next/no-img-element -- a private signed link; the image optimizer can't fetch it */}
            <img src={`/journals/scan/${cover.id}`} alt="" className="h-full w-full object-cover object-top" />
          </Link>
        )}
        <div className="min-w-0">
          <Link href="/journals" className="font-semibold text-evergreen">Journals</Link> <span className="text-ink-soft">›</span>{" "}
          <Link href={`/journals/${vol.slug}`} className="font-semibold text-evergreen">{vol.title}</Link>
          {cover && cover.seq !== page.seq && <div className="mt-1"><Link href={`/journals/${vol.slug}/${cover.seq}`} className="text-evergreen">See the cover</Link></div>}
        </div>
      </nav>
      <PageReader key={page.id} slug={vol.slug} page={page} big={v.brief} canEdit={canWrite(v, "family_history") && !v.brief}
        contents={pages.map((p) => ({ seq: p.seq, label: p.entry_date ?? p.date_written ?? "" }))} />
    </>
  );
}
