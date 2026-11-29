import { requireSection, canWrite } from "@/lib/session";
import * as data from "@/lib/data";
import { notFound } from "next/navigation";
import { CollapsibleCard, Empty, PageHeader } from "@/components/ui";
import { AddAlbumButton } from "../../history/media-client";
import { fmtDate, subjectName } from "@/lib/format";
import { Book, Heart, Mic, People, Tag } from "@/components/icons";
import type { CollectionCategory } from "@/lib/types";
import { AddCollectionButton, RemoveCollectionButton } from "../collections-client";
import { BinderTiles } from "../slideshow";
import { UploadFile } from "@/components/upload-file";
import { PHOTO_TAG, photoGroups } from "@/lib/files/slideshow";
import { CoverGrid, CoverLink, CoverRow } from "@/components/cover-tiles";
import { albumCovers } from "@/lib/files/album-cover-fetch";
import { shortTitle } from "@/lib/files/album-cover";
import { driveFileId } from "@/lib/links";

const TABS: Record<string, { title: string; parentTitle: string; intro: string; parentIntro: string; categories: CollectionCategory[]; defaultCategory: CollectionCategory; soon?: string }> = {
  books: { title: "Mom’s books", parentTitle: "Your books", intro: "The books Mom wrote, compiled or treasured. Tap a cover to open it.", parentIntro: "", categories: ["book"], defaultCategory: "book" },
  photos: { title: "Photos", parentTitle: "Photos", intro: "Tap an album to open it, or a binder photo group to play it full screen.", parentIntro: "", categories: ["photos"], defaultCategory: "photos" },
  "love-letters": { title: "Love letters", parentTitle: "Your love letters", intro: "The letters Rich and Diana wrote each other, and the ones worth keeping from family and friends: where each is kept, and a link if it has been scanned.", parentIntro: "Your love letters, and where they are.", categories: ["love_letter"], defaultCategory: "love_letter", soon: "The letters are still being gathered and scanned. They will appear here as each one is added." },
  interviews: { title: "Interviews", parentTitle: "Your interviews", intro: "Recorded conversations with Rich and Diana: life-story interviews, voice memos and videos, with a link to listen or watch and a note on what each one covers.", parentIntro: "Recordings of you telling your stories. Tap a link to listen.", categories: ["interview"], defaultCategory: "interview", soon: "The recorded interviews are still to come. Each one will appear here with a link to listen or watch." },
  imemories: { title: "iMemories & digital history", parentTitle: "Home movies", intro: "Home movies and photos digitized through iMemories, plus the digital family history archive: scanned documents and genealogy files kept online.", parentIntro: "The home movies and the family archive. Tap a link to open it.", categories: ["imemories", "digital_history", "other"], defaultCategory: "imemories", soon: "The home movies are still being digitized through iMemories. Links to watch them will appear here when they are ready." },
  ancestors: { title: "Ancestors", parentTitle: "Your parents and grandparents", intro: "Papers and keepsakes from the generations before Rich and Diana: wills, certificates, letters and photos, kept under the person they belonged to.", parentIntro: "Things kept from your parents and grandparents.", categories: ["ancestor"], defaultCategory: "ancestor" },
};

export async function generateMetadata({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  return { title: TABS[tab]?.title ?? "Collections" };
}

const GROUPS: { key: CollectionCategory; title: string; blurb: string }[] = [
  { key: "book", title: "Mom’s books", blurb: "The books she wrote, compiled or treasured, and where each one is kept." },
  { key: "photos", title: "Photos", blurb: "Albums, boxes and shared collections, physical or online." },
  { key: "imemories", title: "iMemories", blurb: "Home movies and photos digitized through iMemories, with the links to watch them." },
  { key: "digital_history", title: "Digital family history", blurb: "Scanned documents, genealogy files and archives kept online." },
  { key: "love_letter", title: "Love letters", blurb: "Letters between Rich and Diana, and keepsake letters from family, with where the originals are kept." },
  { key: "interview", title: "Interviews", blurb: "Life-story interviews, voice memos and videos, and what each one covers." },
  { key: "other", title: "Other keepsakes", blurb: "Anything that doesn’t fit above." },
];

export default async function CollectionsPage({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  const t = TABS[tab]; if (!t) notFound();
  const v = await requireSection("family_history");
  const items = (await data.getCollections(v)).filter((i) => t.categories.includes(i.category));
  const [albums, photos] = tab === "photos" ? await Promise.all([data.getSharedAlbums(v), data.getSlideshowPhotos(v)]) : [[], []];
  // Album tiles: the family's photo albums. Widow Book and Health Directives albums are papers, not pictures.
  const albumTiles = [
    ...albums.filter((a) => !/widow\s*book|health\s*directive/i.test(`${a.title} ${a.note ?? ""}`))
      .sort((a, b) => Number(/^Shared album/i.test(a.title)) - Number(/^Shared album/i.test(b.title)))
      .map((a) => ({ key: a.id, title: shortTitle(a.title), url: a.url as string | null, where: null as string | null, removable: null as { id: string; title: string } | null })),
    ...(tab === "photos" ? items : []).map((i) => ({ key: i.id, title: shortTitle(i.title), url: i.url, where: i.url ? null : i.location, removable: { id: i.id, title: i.title } })),
  ];
  const tileTab = tab === "photos" || tab === "books";
  const covers = tileTab ? await albumCovers([...albumTiles, ...items].map((t) => t.url).filter((u): u is string => !!u)) : {};
  const coverFor = (url: string | null) => {
    if (!url) return null;
    const drive = driveFileId(url);
    return drive ? `https://drive.google.com/thumbnail?id=${drive}&sz=w480` : covers[url] ?? null;
  };
  const photoTags = [...new Set(["Family", ...photoGroups(photos).map((g) => g.name).filter((n) => !n.includes("→") && n !== "Added in the app")])];
  await data.logView(v, "family_history", "collections");
  const parent = v.brief;
  // The Ancestors page is foldered by person; every other page by kind of item.
  const people = [...new Set(items.filter((i) => i.category === "ancestor").map((i) => i.person?.trim() || "Not yet named"))].sort();
  const sections = tab === "ancestors"
    ? people.map((p) => ({ key: p, title: p, blurb: "", icon: People, list: items.filter((i) => (i.person?.trim() || "Not yet named") === p) }))
    : GROUPS.filter((g) => t.categories.includes(g.key)).map((g) => ({ key: g.key as string, title: g.title, blurb: g.blurb, icon: g.key === "book" ? Book : g.key === "love_letter" ? Heart : g.key === "interview" ? Mic : Tag, list: items.filter((i) => i.category === g.key) }));
  const canEdit = canWrite(v, "family_history") && !parent;

  return (
    <>
      <PageHeader eyebrow={parent ? undefined : "Section 16 · Collections"} title={parent ? t.parentTitle : t.title}
        intro={parent ? t.parentIntro : t.intro}
        actions={canEdit ? <AddCollectionButton defaultCategory={t.defaultCategory} people={people} /> : undefined} />

      {t.soon && (
        <div role="note" className={`mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-brass-deep/40 bg-brass-tint px-5 py-4 ${parent ? "text-[1.15rem]" : ""}`}>
          <span className="pill bg-brass text-ink">Coming soon</span>
          <span>{t.soon}</span>
        </div>
      )}

      {tab === "photos" && (
        <>
          {albumTiles.length > 0 && (
            <CoverRow label="Albums" big={parent}>
              {albumTiles.map((a) => (
                <CoverLink key={a.key} inRow big={parent} href={a.url} title={a.title} sub={a.where} src={coverFor(a.url)} icon={<Tag size={44} />}
                  extra={canEdit && a.removable ? <RemoveCollectionButton id={a.removable.id} title={a.removable.title} /> : undefined} />
              ))}
            </CoverRow>
          )}
          {photos.length > 0 && <CoverRow label="In the binder" big={parent}><BinderTiles photos={photos} big={parent} /></CoverRow>}
          {albumTiles.length === 0 && photos.length === 0 && <Empty>No albums or photos yet.</Empty>}
          {canEdit && (
            <CollapsibleCard title="Add photos or an album" className="mb-6">
              <div className="flex flex-col gap-4">
                <UploadFile section="family_history" label="Add a photo to the binder" back="/collections/photos"
                  notes={photoTags.map((t) => ({ label: t, value: `${PHOTO_TAG.prefix}${t}${PHOTO_TAG.suffix}` }))} newTab={PHOTO_TAG} />
                <div><AddAlbumButton /></div>
              </div>
            </CollapsibleCard>
          )}
        </>
      )}

      {tab === "books" && (items.length === 0 ? <Empty>No books recorded yet.</Empty> : (
        <CoverGrid big={parent}>
          {items.map((i) => (
            <CoverLink key={i.id} big={parent} href={i.url} title={shortTitle(i.title)} sub={i.url ? null : i.location} src={coverFor(i.url)} icon={<Book size={44} />}
              extra={canEdit ? <RemoveCollectionButton id={i.id} title={i.title} /> : undefined} />
          ))}
        </CoverGrid>
      ))}

      {tileTab ? null : items.length === 0 ? (t.soon ? null :<Empty>{tab === "ancestors" ? "Nothing filed here yet. Add an item and name the person it belonged to; each person gets their own folder." : "Nothing recorded yet."}</Empty>) : (
        <div className="flex flex-col gap-6">
          {sections.map((g) => {
            const { list, icon: Icon } = g;
            if (list.length === 0) return null;
            return (
              <section key={g.key} className="card">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-evergreen-tint text-evergreen"><Icon size={22} /></div>
                  <div>
                    <h2 className="text-[1.35rem] font-semibold leading-tight">{g.title}</h2>
                    {!parent && g.blurb && <div className="text-[0.9rem] text-ink-soft">{g.blurb}</div>}
                  </div>
                </div>
                <ul className="divide-y divide-rule-soft">
                  {list.map((i) => (
                    <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <div className={`font-semibold ${parent ? "text-[1.3rem]" : "text-[1.1rem]"}`}>{i.title}</div>
                        <div className="text-[0.95rem] text-ink-soft">{i.owner === "both" ? "Both" : subjectName(i.owner)}{i.period && ` · ${i.period}`}{i.location && ` · ${i.location}`}</div>
                        {i.note && <div className="whitespace-pre-line text-[0.95rem] text-ink-soft">{i.note}</div>}
                        {!parent && <div className="text-[0.8rem] text-ink-soft">Added {fmtDate(i.created_at, { year: "numeric" })}{i.added_by_name && ` by ${i.added_by_name}`}</div>}
                      </div>
                      <div className="flex items-center gap-2">
                        {i.url && <a href={i.url} target="_blank" rel="noreferrer" className="btn-secondary px-4 text-[0.95rem]">Open ↗</a>}
                        {canEdit && <RemoveCollectionButton id={i.id} title={i.title} />}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
