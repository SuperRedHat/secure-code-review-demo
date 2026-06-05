// Shared CORS headers for the REST API.
// Reflect only an explicit allow-list of trusted origins — never the wildcard.
const ALLOWED_ORIGIN = process.env.APP_ORIGIN ?? "https://app.notevault.example";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  Vary: "Origin",
};
