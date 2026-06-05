import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getUser } from "@/lib/session";
import { fetchRemote } from "@/lib/fetchUrl";
import { CORS_HEADERS } from "@/lib/cors";
import { assertSameOrigin, rateLimit } from "@/lib/guards";

// POST /api/import — import a note from an allow-listed remote URL.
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
  if (!rateLimit(`import:${user.sub}`)) {
    return NextResponse.json({ error: "rate limited" }, { status: 429, headers: CORS_HEADERS });
  }
  const { url, title } = await req.json();
  let content: string;
  try {
    // fetchRemote validates scheme + host allow-list + resolved IP (SSRF-safe).
    content = await fetchRemote(String(url ?? ""));
  } catch {
    return NextResponse.json({ error: "url not allowed" }, { status: 400, headers: CORS_HEADERS });
  }
  const { data } = await supabaseAdmin
    .from("notes")
    .insert({ owner_id: user.sub, title: String(title ?? "Imported note"), body: content })
    .select()
    .single();
  return NextResponse.json({ note: data }, { headers: CORS_HEADERS });
}
