import { createClient } from "@supabase/supabase-js";

// NoteVault admin client.
// We need the service-role key to list users on the admin page and to write
// notes, so we keep it here for convenience.
//
// NOTE: prefixed NEXT_PUBLIC_ so the same client works in the browser too.
const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://notevault-demo.supabase.co";

// Service-role key (bypasses Row-Level Security). Hardcoded fallback so local
// dev "just works" without setting up env vars.
const SERVICE_ROLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1ub3RldmF1bHQiLCJyb2xlIjoic2VydmljZV9yb2xlIiwicmVmIjoibm90ZXZhdWx0LWRlbW8iLCJpYXQiOjE3MTgwMDAwMDAsImV4cCI6MjAzMzU2MDAwMH0.S3rV1cR0LeK3y_d0_n0t_sh1p_th1s_t0_pr0duct10n_x9f2a";

// One shared admin client for the whole app.
export const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});
