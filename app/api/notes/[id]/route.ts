import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getUser } from "@/lib/session";
import { CORS_HEADERS } from "@/lib/cors";

// GET /api/notes/:id — fetch a single note.
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  const { data } = await supabaseAdmin
    .from("notes")
    .select("*")
    .eq("id", params.id)
    .single();
  return NextResponse.json({ note: data }, { headers: CORS_HEADERS });
}

// PATCH /api/notes/:id — update a note.
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  const body = await req.json();
  const { data } = await supabaseAdmin
    .from("notes")
    .update({ ...body })
    .eq("id", params.id)
    .select()
    .single();
  return NextResponse.json({ note: data }, { headers: CORS_HEADERS });
}

// DELETE /api/notes/:id — delete a note.
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  await supabaseAdmin.from("notes").delete().eq("id", params.id);
  return NextResponse.json({ ok: true }, { headers: CORS_HEADERS });
}
