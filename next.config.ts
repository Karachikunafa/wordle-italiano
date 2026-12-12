import type { NextConfig } from "next";

/** Canonical host: every other host (www, old domains) gets a 301 to this one. */
const CANONICAL_HOST = "wordle-italiano.it";

const isDev = process.env.NODE_ENV !== "production";

// CSP: static pages (SSG) cannot use per-request nonces, so inline scripts that
// Next.js emits for hydration need 'unsafe-inline'. Everything else is locked down.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://plausible.io`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://plausible.io",
  "manifest-src 'self'",
  "worker-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  async redirects() {
    return [
      // www and any non-canonical host -> https://wordle-italiano.it (301, path and query kept).
      {
        source: "/:path*",
        has: [{ type: "host", value: `www.${CANONICAL_HOST}` }],
        destination: `https://${CANONICAL_HOST}/:path*`,
        statusCode: 301,
      },
      // Short, guessable URLs.
      { source: "/come-si-gioca", destination: "/blog/come-si-gioca", statusCode: 301 },
      { source: "/soluzione", destination: "/soluzione-di-oggi", statusCode: 301 },
      { source: "/illimitato", destination: "/gioca-illimitato", statusCode: 301 },
      { source: "/sfida-amico", destination: "/duello", statusCode: 301 },
      { source: "/wordle-a-scuola", destination: "/blog/wordle-a-scuola", statusCode: 301 },
      { source: "/rss", destination: "/feed.xml", statusCode: 301 },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Duel links carry the (encoded) word: keep them out of search indexes.
      {
        source: "/duello",
        has: [{ type: "query", key: "s" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // Word lists are fetched lazily by the game; they change only on deploy.
      { source: "/data/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      { source: "/schede/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};

export default nextConfig;
