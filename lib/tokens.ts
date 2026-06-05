import { randomBytes, createHash } from "crypto";

// Personal API tokens for the /api endpoints.

/** Create a new opaque API token using a cryptographically secure RNG. */
export function generateApiToken(): string {
  return `nv_${randomBytes(24).toString("hex")}`;
}

/**
 * Hash a token before storing / comparing it.
 * The token is high-entropy random, so a fast SHA-256 is appropriate here
 * (use argon2id / bcrypt for low-entropy secrets such as passwords).
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
