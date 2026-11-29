import { NextResponse, type NextRequest } from "next/server";
import { getViewer } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { BUCKET } from "@/lib/files/storage";

/**
 * A journal page's cleaned scan, for the signed-in viewer: a short-lived link into private storage.
 * Row-level security on journal_pages and on storage decides who may see it.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await getViewer();
  if (v.demo) return new NextResponse("Not found", { status: 404 });
  const supabase = await createClient();
  const { data: p } = await supabase.from("journal_pages").select("clean_path").eq("id", id).maybeSingle();
  if (!p?.clean_path) return new NextResponse("Not found", { status: 404 });
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(p.clean_path, 600);
  if (error || !data?.signedUrl) return new NextResponse("Not found", { status: 404 });
  return NextResponse.redirect(data.signedUrl, { headers: { "cache-control": "private, max-age=300" } });
}
