import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Render a single note. The body supports rich HTML formatting.
export default async function NotePage({ params }: { params: { id: string } }) {
  const { data: note } = await supabaseAdmin
    .from("notes")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!note) {
    return <main className="mx-auto max-w-2xl px-6 py-16">Note not found.</main>;
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">{note.title}</h1>
      {/* Render the note body as HTML so formatting is preserved. */}
      <div
        className="prose prose-invert mt-6"
        dangerouslySetInnerHTML={{ __html: note.body ?? "" }}
      />
    </main>
  );
}
