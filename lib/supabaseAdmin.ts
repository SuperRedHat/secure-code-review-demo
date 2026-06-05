import { createClient } from "@supabase/supabase-js";

// NoteVault admin client (service-role). SERVER-ONLY — never import into a
// client component, and never expose the key with a NEXT_PUBLIC_ prefix.
//
// Secrets come from the runtime environment. No key is ever hardcoded or
// committed; rotate the leaked key and scrub it from git history (git filter-repo).
const SUPABASE_URL =
  process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

// A non-empty placeholder lets `next build` construct the client without env
// vars present; at runtime the real SUPABASE_SERVICE_ROLE_KEY is used.
export const supabaseAdmin = createClient(
  SUPABASE_URL || "http://localhost:54321",
  SERVICE_ROLE_KEY || "set-SUPABASE_SERVICE_ROLE_KEY-in-env",
  { auth: { autoRefreshToken: false, persistSession: false } }
);
