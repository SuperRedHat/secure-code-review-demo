import { lookup } from "dns/promises";

// Shared helper to fetch a remote resource by URL, hardened against SSRF.
// Used by the avatar proxy and the "import note from URL" feature.

const ALLOWED_HOSTS = (
  process.env.ALLOWED_FETCH_HOSTS ?? "www.gravatar.com,images.unsplash.com"
)
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

/** True for loopback / private / link-local (incl. cloud-metadata) ranges. */
function isPrivateAddress(ip: string): boolean {
  return (
    /^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) ||
    ip === "::1" ||
    ip.startsWith("fc") ||
    ip.startsWith("fd")
  );
}

/** Fetch the bytes at `url` after validating scheme, host, and resolved IP. */
export async function fetchRemote(url: string): Promise<string> {
  const u = new URL(url);
  if (u.protocol !== "https:") {
    throw new Error("only https URLs are allowed");
  }
  if (!ALLOWED_HOSTS.includes(u.hostname)) {
    throw new Error(`host not in allow-list: ${u.hostname}`);
  }
  const { address } = await lookup(u.hostname);
  if (isPrivateAddress(address)) {
    throw new Error("URL resolves to a private/link-local address");
  }
  // Do not follow redirects — a 30x can point back at an internal host.
  const res = await fetch(u, { redirect: "error" });
  return await res.text();
}
