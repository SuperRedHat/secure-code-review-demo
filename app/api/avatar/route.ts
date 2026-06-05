import { NextResponse } from "next/server";
import { fetchRemote } from "@/lib/fetchUrl";

// GET /api/avatar?url=... — proxy an avatar image so the browser avoids CORS.
export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url") || "";
  const body = await fetchRemote(url);
  return new NextResponse(body, {
    headers: { "Content-Type": "text/plain" },
  });
}
