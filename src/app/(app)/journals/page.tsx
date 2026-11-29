import Link from "next/link";
import { requireSection, canWrite } from "@/lib/session";
import * as data from "@/lib/data";
import { Empty, PageHeader } from "@/components/ui";
import { subjectName } from "@/lib/format";
import { Book } from "@/components/icons";
import { AddJournalButton, RemoveJournalButton } from "./journals-client";
import { driveFileId } from "@/lib/links";
import { CoverGrid, CoverLink } from "@/components/cover-tiles";
import { albumCovers } from "@/lib/files/album-cover-fetch";
import { shortTitle } from "@/lib/files/album-cover";

export const metadata = { title: "Journals" };

export default async function JournalsPage() {
  const v = await requireSection("family_history");
  const [journals, volumes, bookCovers] = await Promise.all([data.getJournals(v), data.getJournalVolumes(v), data.getJournalCovers(v)]);
  await data.logView(v, "family_history", "journals");
  const parent = v.brief;
  const canEdit = canWrite(v, "family_history") && !parent;
  const covers = await albumCovers(journals.map((j) => j.url));
  // A Drive file shows its first page; a Google Photos album its own cover; anything else a plain book tile.
  const coverFor = (url: string) => {
    const drive = driveFileId(url);
    return drive ? `https://drive.google.com/thumbnail?id=${drive}&sz=w480` : covers[url] ?? null;
  };
  const byAuthor = (["diana", "rich", "both"] as const).map((a) => ({ a, list: journals.filter((j) => j.author === a) })).filter((g) => g.list.length > 0);

  return (
    <>
      <PageHeader eyebrow={parent ? undefined : "Section 16 · Journals"} title={parent ? "Your journals" : "Journals & blogs"}
        intro={parent ? undefined : "Journals, blogs and diaries kept over the years. Tap a cover to open it."}
        actions={canEdit ? <AddJournalButton /> : undefined} />

      {volumes.length > 0 && (
        <form action="/search" role="search" className="mb-7 flex max-w-[640px] gap-3">
          <input type="hidden" name="in" value="journals" />
          <input type="search" name="q" placeholder="Search the journals: a name, a place, a word…" aria-label="Search the journals" className="min-h-[48px] flex-1 rounded-xl border border-rule bg-paper px-4 text-[1.05rem]" />
          <button className="btn-primary min-h-[48px]">Search</button>
        </form>
      )}

      {volumes.length > 0 && (
        <section className="mb-8">
          <h2 className={`mb-3 font-semibold ${parent ? "text-[1.5rem]" : "text-[1.25rem]"}`}>Diana’s journals, page by page</h2>
          <ul className={`grid gap-5 ${parent ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"}`}>
            {volumes.map((vol) => (
              <li key={vol.id} className="min-w-0">
                <Link href={`/journals/${vol.slug}`} className="group block text-ink no-underline" aria-label={`Open ${vol.title}`}>
                  <span className="block aspect-[3/4] w-full overflow-hidden rounded-2xl border border-rule bg-evergreen-tint transition group-hover:border-evergreen-mid">
                    {bookCovers[vol.id]
                      // eslint-disable-next-line @next/next/no-img-element -- a private signed link; the image optimizer can't fetch it
                      ? <img src={`/journals/scan/${bookCovers[vol.id]}`} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                      : <span className="flex h-full w-full items-center justify-center text-evergreen"><Book size={44} /></span>}
                  </span>
                  <span className={`mt-2 block font-semibold leading-snug ${parent ? "text-[1.2rem]" : "text-[1.02rem]"}`}>{vol.title}</span>
                </Link>
                <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem]">
                  <Link href={`/journals/${vol.slug}/1`} className="font-semibold text-evergreen">Page by page</Link>
                  <Link href={`/journals/${vol.slug}/transcript`} className="font-semibold text-evergreen">Whole transcript</Link>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {journals.length === 0 ? <Empty>No journals linked yet.</Empty> : byAuthor.map(({ a, list }) => (
        <CoverGrid key={a} label={a === "both" ? "Shared" : subjectName(a)} big={parent}>
          {list.map((j) => (
            <CoverLink key={j.id} big={parent} href={j.url} title={shortTitle(j.title)} sub={j.period} src={coverFor(j.url)} icon={<Book size={44} />}
              extra={canEdit ? <RemoveJournalButton id={j.id} title={j.title} /> : undefined} />
          ))}
        </CoverGrid>
      ))}
    </>
  );
}
