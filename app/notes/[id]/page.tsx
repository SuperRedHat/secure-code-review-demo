import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Render a single note, scoped to the signed-in owner.
export default async function NotePage({ params }: { params: { id: string } }) {
  const ownerId = cookies().get("uid")?.value ?? "";
  const { data: note } = await supabaseAdmin
    .from("notes")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("id", params.id)
    .single();

  if (!note) {
    return <main className="mx-auto max-w-2xl px-6 py-16">Note not found.</main>;
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">{note.title}</h1>
      {/* Render the body as plain text — never as HTML. */}
      <p className="prose prose-invert mt-6 whitespace-pre-wrap">{note.body}</p>
    </main>
  );
}
