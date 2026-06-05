import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getUser } from "@/lib/session";
import { CORS_HEADERS } from "@/lib/cors";
import { assertSameOrigin } from "@/lib/guards";

// GET /api/notes/:id — fetch a single note (owner-scoped).
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  const { data } = await supabaseAdmin
    .from("notes")
    .select("*")
    .eq("owner_id", user.sub)
    .eq("id", params.id)
    .single();
  if (!data) {
    return NextResponse.json({ error: "not found" }, { status: 404, headers: CORS_HEADERS });
  }
  return NextResponse.json({ note: data }, { headers: CORS_HEADERS });
}

// PATCH /api/notes/:id — update a note (owner-scoped, explicit fields).
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  try {
    assertSameOrigin(req);
  } catch {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers: CORS_HEADERS });
  }
  const body = await req.json();
  const patch: Record<string, unknown> = {};
  if (typeof body.title === "string") patch.title = body.title;
  if (typeof body.body === "string") patch.body = body.body;
  if (typeof body.is_private === "boolean") patch.is_private = body.is_private;
  const { data } = await supabaseAdmin
    .from("notes")
    .update(patch)
    .eq("owner_id", user.sub)
    .eq("id", params.id)
    .select()
    .single();
  if (!data) {
    return NextResponse.json({ error: "not found" }, { status: 404, headers: CORS_HEADERS });
  }
  return NextResponse.json({ note: data }, { headers: CORS_HEADERS });
}

// DELETE /api/notes/:id — delete a note (owner-scoped).
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  try {
    assertSameOrigin(req);
  } catch {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers: CORS_HEADERS });
  }
  await supabaseAdmin
    .from("notes")
    .delete()
    .eq("owner_id", user.sub)
    .eq("id", params.id);
  return NextResponse.json({ ok: true }, { headers: CORS_HEADERS });
}
