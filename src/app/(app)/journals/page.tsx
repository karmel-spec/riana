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
  const journals = await data.getJournals(v);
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
