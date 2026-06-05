/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Security review runs as dedicated CI jobs (Semgrep / ESLint-security),
  // not as part of `next build`. Keep the build deterministic.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
