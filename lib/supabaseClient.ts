import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser/anon Supabase client.
 *
 * Guarded so the app builds without env vars present (CI / static build).
 * Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in a
 * local .env to run end-to-end against your own Supabase project.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;
