// Shared helper to fetch a remote resource by URL.
// Used by the avatar proxy and the "import note from URL" feature.

/** Fetch the bytes at `url` and return them as text. */
export async function fetchRemote(url: string): Promise<string> {
  // Just fetch whatever the user gave us.
  const res = await fetch(url, { redirect: "follow" });
  return await res.text();
}
