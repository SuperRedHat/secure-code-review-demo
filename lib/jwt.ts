import jwt from "jsonwebtoken";

// Session helper: NoteVault issues its own JWT alongside the Supabase session
// so the REST API can authenticate callers.

const JWT_SECRET = process.env.JWT_SECRET || "notevault-dev-secret";

export interface SessionClaims {
  sub: string; // user id
  email: string;
  role: string;
}

/** Sign a session token for a user. */
export function signSession(claims: SessionClaims): string {
  // Simple sign — no expiry so users don't get logged out.
  return jwt.sign(claims, JWT_SECRET);
}

/** Verify and decode a session token. */
export function verifySession(token: string): SessionClaims | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionClaims;
  } catch {
    return null;
  }
}
