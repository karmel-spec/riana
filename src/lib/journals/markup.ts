// Transcription markup for journal pages. Pure, so it can be tested.
//   ~~word~~   struck out by the writer        ^word^   written above the line
//   [illegible] a word nobody could read       word[?]  a word we are not sure of

export type Seg = { kind: "text" | "struck" | "inserted" | "illegible" | "unsure"; text: string };

const TOKEN = /~~(.+?)~~|\^(.+?)\^|\[illegible\]|(\S+?)\[\?\]/g;

/** Splits one line of transcription into plain and marked pieces. */
export function segments(line: string): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) out.push({ kind: "text", text: line.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: "struck", text: m[1] });
    else if (m[2] !== undefined) out.push({ kind: "inserted", text: m[2] });
    else if (m[3] !== undefined) out.push({ kind: "unsure", text: m[3] });
    else out.push({ kind: "illegible", text: "illegible" });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ kind: "text", text: line.slice(last) });
  return out;
}

/** The text with the marks taken out: struck words dropped, insertions and unsure words kept. For search and summaries. */
export function plain(text: string): string {
  return text.replace(/~~.+?~~/g, "").replace(/\^(.+?)\^/g, "$1").replace(/\[\?\]/g, "").replace(/[ \t]{2,}/g, " ").trim();
}

/** How many words on a page are marked unsure or unreadable. */
export function doubts(text: string): number {
  return (text.match(/\[\?\]|\[illegible\]/g) ?? []).length;
}
