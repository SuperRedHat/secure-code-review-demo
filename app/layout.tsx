import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NoteVault — secure-code-review-demo",
  description:
    "A deliberately-vulnerable AI-generated Next.js + Supabase app used to demonstrate a secure code review (read-only, advisory).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
