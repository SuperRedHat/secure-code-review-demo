import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getUser } from "@/lib/session";
import { CORS_HEADERS } from "@/lib/cors";
import { assertSameOrigin, rateLimit } from "@/lib/guards";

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
  try {
    assertSameOrigin(req);
  } catch {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers: CORS_HEADERS });
  }
  if (!rateLimit(`notes:create:${user.sub}`)) {
    return NextResponse.json({ error: "rate limited" }, { status: 429, headers: CORS_HEADERS });
  }
  const body = await req.json();
  // Persist only an explicit allow-list of client-settable fields; the owner is
  // always the authenticated user, never taken from the request.
  const note = {
    owner_id: user.sub,
    title: String(body.title ?? ""),
    body: String(body.body ?? ""),
    is_private: body.is_private !== false,
  };
  const { data, error } = await supabaseAdmin
    .from("notes")
    .insert(note)
    .select()
    .single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400, headers: CORS_HEADERS });
  }
  return NextResponse.json({ note: data }, { headers: CORS_HEADERS });
}
