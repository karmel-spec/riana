import Link from "next/link";
import { getViewer } from "@/lib/session";
import { searchBinder, type SearchHit } from "@/lib/search";
import { PageHeader, Empty } from "@/components/ui";
import { inBriefView } from "@/lib/brief-pages";
import { OpenInFull } from "./open-in-full";

export const metadata = { title: "Search" };

/** Bolds the query inside a snippet. */
function Mark({ text, q }: { text: string; q: string }) {
  if (!text) return null;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<mark className="rounded bg-brass-tint px-0.5 text-ink">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; in?: string }> }) {
  const v = await getViewer();
  const { q = "", in: scope } = await searchParams;
  const journalsOnly = scope === "journals";
  const query = q.trim();
  const all = query ? await searchBinder(v, query) : [];
  const hits = journalsOnly ? all.filter((h) => h.href.startsWith("/journals")) : all;

  // In the Brief view, results on pages it doesn't have are summarised apart, with a way into the Full view.
  const parent = v.brief;
  const here = parent ? hits.filter((h) => inBriefView(h.href)) : hits;
  const elsewhere = parent ? hits.filter((h) => !inBriefView(h.href)) : [];
  const byGroup = (list: SearchHit[]) => {
    const m = new Map<string, SearchHit[]>();
    for (const h of list) m.set(h.group, [...(m.get(h.group) ?? []), h]);
    return m;
  };
  const groups = byGroup(here);
  const fullGroups = byGroup(elsewhere);
  const sections = new Set(hits.map((h) => h.group)).size;

  return (
    <>
      <PageHeader title={journalsOnly ? "Search the journals" : "Search"}
        intro={query ? `${hits.length} match${hits.length === 1 ? "" : "es"} for “${query}” across ${sections} section${sections === 1 ? "" : "s"}.` : "Type a name, a company, a medication, an address or any word. Everything you can see is searched at once."} />

      <form action="/search" role="search" className="mb-7 flex max-w-[640px] gap-3">
        {journalsOnly && <input type="hidden" name="in" value="journals" />}
        <input type="search" name="q" defaultValue={query} placeholder="Search names, accounts, medications, documents…" autoFocus={!query}
          className="min-h-[48px] flex-1 rounded-xl border border-rule bg-paper px-4 text-[1.05rem]" aria-label="Search" />
        <button className="btn-primary min-h-[48px]">Search</button>
      </form>

      {query.length > 0 && query.length < 2 && <Empty>Type at least two letters.</Empty>}
      {query.length >= 2 && hits.length === 0 && <Empty>Nothing matched “{query}”. Try a shorter word, a last name, or a company name.</Empty>}

      <div className="flex flex-col gap-5">
        {[...groups.entries()].map(([group, list]) => (
          <section key={group} className="card">
            <h2 className="mb-3 text-[1.25rem] font-semibold">{group} <span className="text-[0.95rem] font-normal text-ink-soft">{list.length}</span></h2>
            <ul className="divide-y divide-rule-soft">
              {list.map((h, i) => (
                <li key={i} className="py-3 first:pt-0 last:pb-0">
                  <Link href={h.href} className="font-semibold text-evergreen"><Mark text={h.title} q={query} /></Link>
                  {h.detail && <div className="text-[0.9rem] text-ink-soft">{h.detail}</div>}
                  {h.matched && <div className="mt-0.5 text-[0.95rem]"><Mark text={h.matched} q={query} /></div>}
                </li>
              ))}
            </ul>
          </section>
        ))}

        {fullGroups.size > 0 && (
          <section aria-labelledby="in-full" className="card border-brass-deep/40 bg-brass-tint/40">
            <h2 id="in-full" className="text-[1.35rem] font-semibold">Also found in the Full view</h2>
            <p className="mt-1 text-ink-soft">These pages aren’t in this view. Here is what matched; open the Full view to see the whole page.</p>
            <ul className="mt-4 flex flex-col gap-5">
              {[...fullGroups.entries()].map(([group, list]) => (
                <li key={group} className="border-t border-rule-soft pt-4 first:border-t-0 first:pt-0">
                  <div className="text-[1.15rem] font-semibold">{group} <span className="text-[0.95rem] font-normal text-ink-soft">{list.length} {list.length === 1 ? "match" : "matches"}</span></div>
                  <ul className="mt-1 flex flex-col gap-1">
                    {list.slice(0, 3).map((h, i) => (
                      <li key={i}>
                        <span className="font-semibold"><Mark text={h.title} q={query} /></span>
                        {h.detail && <span className="text-ink-soft"> · {h.detail}</span>}
                        {h.matched && <div className="text-[0.95rem] text-ink-soft"><Mark text={h.matched} q={query} /></div>}
                      </li>
                    ))}
                    {list.length > 3 && <li className="text-[0.95rem] text-ink-soft">and {list.length - 3} more</li>}
                  </ul>
                  <div className="mt-2"><OpenInFull href={list[0].href} label={`Open ${group} in the Full view`} /></div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
