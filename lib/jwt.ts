import jwt from "jsonwebtoken";

// Session helper: NoteVault issues its own JWT alongside the Supabase session.

// Secret is read from the environment and never hardcoded.
const JWT_SECRET = process.env.JWT_SECRET ?? "";

export interface SessionClaims {
  sub: string; // user id
  email: string;
  role: string;
}

/** Sign a short-lived session token (explicit algorithm + expiry). */
export function signSession(claims: SessionClaims): string {
  return jwt.sign(claims, JWT_SECRET, { algorithm: "HS256", expiresIn: "1h" });
}

/** Verify a session token, pinning the accepted algorithm. */
export function verifySession(token: string): SessionClaims | null {
  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] }) as SessionClaims;
  } catch {
    return null;
  }
}
