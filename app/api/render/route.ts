import { NextResponse } from "next/server";
import * as ejs from "ejs";

// POST /api/render — render a note into an HTML email using an EJS template.
// Lets users customize how their shared notes look in the notification email.
export async function POST(req: Request) {
  const { template, note } = await req.json();
  const html = ejs.render(String(template ?? ""), { note });
  return new NextResponse(html, {
    headers: { "Content-Type": "text/html" },
  });
}
