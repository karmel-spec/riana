import { NextResponse, type NextRequest } from "next/server";
import { getViewer, canWrite } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { BUCKET } from "@/lib/files/storage";

/**
 * Stores the cleaned scan for one journal page (form fields: volume = slug, file = a JPEG named like the page's photo).
 * Only people who may edit Family History. The page is matched by file name, so a batch can be sent one file at a time.
 */
export async function POST(req: NextRequest) {
  const v = await getViewer();
  if (v.demo || !canWrite(v, "family_history")) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const form = await req.formData();
  const slug = String(form.get("volume") ?? "");
  const file = form.get("file");
  if (!/^[a-z0-9-]+$/.test(slug) || !(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Send a volume and a file." }, { status: 400 });
  if (file.type !== "image/jpeg" || file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "Cleaned scans are JPEGs under 8 MB." }, { status: 400 });
  const stem = file.name.replace(/\.[^.]+$/, "");
  if (!/^[\w() -]+$/.test(stem)) return NextResponse.json({ error: "Unexpected file name." }, { status: 400 });

  const supabase = await createClient();
  const { data: vol } = await supabase.from("journal_volumes").select("id").eq("slug", slug).maybeSingle();
  if (!vol) return NextResponse.json({ error: "No such volume." }, { status: 404 });
  const { data: page } = await supabase.from("journal_pages").select("id").eq("volume_id", vol.id).ilike("file_name", `${stem}.%`).maybeSingle();
  if (!page) return NextResponse.json({ error: `No page named ${stem} in this volume.` }, { status: 404 });

  const key = `family_history/journals/${slug}/${stem.replace(/[^\w-]+/g, "_")}.jpg`;
  const up = await supabase.storage.from(BUCKET).upload(key, Buffer.from(await file.arrayBuffer()), { contentType: "image/jpeg", upsert: true });
  if (up.error) return NextResponse.json({ error: up.error.message }, { status: 500 });
  const { error } = await supabase.from("journal_pages").update({ clean_path: key }).eq("id", page.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, page: page.id });
}
