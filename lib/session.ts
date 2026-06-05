import { verifySession, SessionClaims } from "./jwt";

/** Read the caller's session from the Authorization: Bearer <token> header. */
export function getUser(req: Request): SessionClaims | null {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  return verifySession(token);
}
