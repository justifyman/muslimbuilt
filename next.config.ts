import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/** Uploads may be served from Supabase Storage; the browser must be allowed to load (and PUT) them. */
const supabase = (() => {
  try {
    return process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : "";
  } catch {
    return "";
  }
})();

// Next.js needs inline scripts for hydration (a nonce-based policy would make
// every page dynamic). This policy still blocks framing, plugins, foreign
// scripts, and images/media from anywhere but us and our storage.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  `media-src 'self' blob: ${supabase}`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabase}${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
]
  .map((d) => d.trim())
  .join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  // The sidebar's "New post" button lives in the bottom-left corner; keep the dev badge clear of it.
  devIndicators: { position: "bottom-right" },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    // Pages here are per-request (sessions, live data) and their titles come from
    // route params, so the dev-only instant-navigation check would flag every
    // detail page. Validate only segments that opt in with \`export const instant\`.
    instantInsights: { validationLevel: "manual-warning" },
  },
  serverExternalPackages: ["sharp", "postgres"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The directory is the home page now; old links keep working, filters included (query strings pass through).
  async redirects() {
    return [{ source: "/directory", destination: "/", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Uploaded files carry their own, stricter policy (see /api/files).
      { source: "/((?!api/files/).*)", headers: [{ key: "Content-Security-Policy", value: csp }] },
    ];
  },
};

export default nextConfig;
