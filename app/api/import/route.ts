import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getUser } from "@/lib/session";
import { fetchRemote } from "@/lib/fetchUrl";
import { CORS_HEADERS } from "@/lib/cors";

// POST /api/import — import a note from a remote URL.
export async function POST(req: Request) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  const { url, title } = await req.json();
  // Fetch the URL the user gave us and store it as a note.
  const content = await fetchRemote(url);
  const { data } = await supabaseAdmin
    .from("notes")
    .insert({ owner_id: user.sub, title: title ?? "Imported note", body: content })
    .select()
    .single();
  return NextResponse.json({ note: data }, { headers: CORS_HEADERS });
}
