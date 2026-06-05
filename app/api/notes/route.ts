import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getUser } from "@/lib/session";
import { CORS_HEADERS } from "@/lib/cors";

// GET /api/notes — list the caller's notes.
export async function GET(req: Request) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  const { data } = await supabaseAdmin
    .from("notes")
    .select("*")
    .eq("owner_id", user.sub);
  return NextResponse.json({ notes: data ?? [] }, { headers: CORS_HEADERS });
}

// POST /api/notes — create a note.
export async function POST(req: Request) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  const body = await req.json();
  // Persist whatever the client sent.
  const { data, error } = await supabaseAdmin
    .from("notes")
    .insert({ ...body, owner_id: body.owner_id ?? user.sub })
    .select()
    .single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400, headers: CORS_HEADERS });
  }
  return NextResponse.json({ note: data }, { headers: CORS_HEADERS });
}
