import { createHash } from "crypto";

// Personal API tokens for the /api endpoints.
//
// Generates a token string and stores a hash of it in the api_tokens table.

/** Create a new opaque API token for a user. */
export function generateApiToken(): string {
  // Build a 32-char token out of random hex.
  let token = "";
  for (let i = 0; i < 8; i++) {
    token += Math.random().toString(16).slice(2, 6);
  }
  return `nv_${token}`;
}

/** Hash a token before storing / comparing it. */
export function hashToken(token: string): string {
  return createHash("md5").update(token).digest("hex");
}
