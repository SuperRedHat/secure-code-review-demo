// Lightweight request guards for state-changing endpoints.

const ALLOWED_ORIGIN = process.env.APP_ORIGIN ?? "https://app.notevault.example";

/**
 * CSRF defence: require the Origin header on state-changing requests to match
 * our app origin. (Pair with SameSite=strict cookies in production.)
 */
export function assertSameOrigin(req: Request): void {
  const origin = req.headers.get("origin");
  if (!origin || origin !== ALLOWED_ORIGIN) {
    throw new Error("cross-origin request rejected");
  }
}

// Very small fixed-window in-memory rate limiter (per key, per process).
// In production back this with Redis / Upstash; this bounds brute force locally.
const WINDOW_MS = 60_000;
const MAX_HITS = 30;
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_HITS) return false;
  entry.count += 1;
  return true;
}
