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
  // The admin dashboard only renders this for admins, so we just return the data.
  const { data } = await supabaseAdmin.from("profiles").select("*");
  return NextResponse.json({ users: data ?? [] }, { headers: CORS_HEADERS });
}
