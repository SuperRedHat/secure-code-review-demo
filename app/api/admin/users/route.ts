import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getUser } from "@/lib/session";
import { CORS_HEADERS } from "@/lib/cors";

// GET /api/admin/users — admin-only: list all users.
export async function GET(req: Request) {
  const user = getUser(req);
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: CORS_HEADERS });
  }
  // Enforce the admin role on the SERVER, from the database — never trust the UI.
  const { data: me } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.sub)
    .single();
  if (!me || me.role !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers: CORS_HEADERS });
  }
  const { data } = await supabaseAdmin.from("profiles").select("*");
  return NextResponse.json({ users: data ?? [] }, { headers: CORS_HEADERS });
}
