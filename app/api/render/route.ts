import { NextResponse } from "next/server";
import * as ejs from "ejs";

// POST /api/render — render a note into an HTML email.
// Uses a FIXED server-side template with auto-escaped (<%= %>) interpolation, so
// neither the template nor the note body can inject markup or execute code.
const TEMPLATE = "<h1><%= note.title %></h1>\n<div><%= note.body %></div>";

export async function POST(req: Request) {
  const { note } = await req.json();
  const html = ejs.render(TEMPLATE, {
    note: { title: String(note?.title ?? ""), body: String(note?.body ?? "") },
  });
  return new NextResponse(html, {
    headers: { "Content-Type": "text/html" },
  });
}
