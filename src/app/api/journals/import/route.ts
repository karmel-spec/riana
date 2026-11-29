import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getViewer } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const Page = z.object({
  seq: z.number().int().positive(), file_name: z.string().min(1).max(120), drive_file_id: z.string().max(120).nullable(),
  date_written: z.string().max(200).nullable(), entry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  text_written: z.string().max(20000).nullable(), text_reading: z.string().max(20000).nullable(),
  people: z.array(z.string().max(200)).max(60), places: z.array(z.string().max(200)).max(60),
  summary: z.string().max(1000).nullable(), confidence: z.enum(["high", "medium", "low"]).nullable(), notes: z.string().max(2000).nullable(),
});
const Body = z.object({
  volume: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/), title: z.string().min(1).max(200), author: z.enum(["rich", "diana", "both"]), period: z.string().max(60).nullable(),
    intro: z.string().max(4000).nullable(), source_note: z.string().max(4000).nullable(), drive_folder: z.string().url().nullable(), sort: z.number().int(),
  }),
  pages: z.array(Page).max(400),
});

/**
 * Super admins: load one transcribed journal volume (the book and its pages) in one request.
 * Pages already there, matched by photo name, are left alone, so a load can be repeated safely.
 */
export async function POST(req: NextRequest) {
  const v = await getViewer();
  if (v.demo || v.role !== "super_admin") return NextResponse.json({ error: "Super admins only." }, { status: 403 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message, path: parsed.error.issues[0].path }, { status: 400 });
  const { volume, pages } = parsed.data;
  const supabase = await createClient();
  const up = await supabase.from("journal_volumes").upsert({ ...volume, source: "import" }, { onConflict: "slug", ignoreDuplicates: true });
  if (up.error) return NextResponse.json({ error: up.error.message }, { status: 500 });
  const { data: vol } = await supabase.from("journal_volumes").select("id").eq("slug", volume.slug).single();
  if (!vol) return NextResponse.json({ error: "Volume not saved." }, { status: 500 });
  const ins = await supabase.from("journal_pages").upsert(pages.map((p) => ({ ...p, volume_id: vol.id, source: "import" })), { onConflict: "volume_id,file_name", ignoreDuplicates: true }).select("id");
  if (ins.error) return NextResponse.json({ error: ins.error.message }, { status: 500 });
  return NextResponse.json({ ok: true, volume: volume.slug, added: ins.data?.length ?? 0, sent: pages.length });
}
