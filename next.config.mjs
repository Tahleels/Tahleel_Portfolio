// Security headers carried over from the old vercel.json, with the CSP widened only as far
// as Next.js needs: its hydration scripts and styles are inline. No third-party scripts load.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "connect-src 'self' https://api.github.com",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // A stray lock file one folder up would otherwise be taken as the workspace root.
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  async headers() {
    // Browsers keep these files for a week: to change an image or video, give it a new file name.
    const longCache = "public, max-age=604800, s-maxage=31536000, stale-while-revalidate=604800";
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Content-Security-Policy", value: CSP },
        ],
      },
      { source: "/videos/:file*", headers: [{ key: "Cache-Control", value: longCache }] },
      { source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: longCache }] },
      { source: "/:file(.*\\.(?:png|jpe?g|webp|svg|ico))", headers: [{ key: "Cache-Control", value: longCache }] },
      {
        source: "/:file(.*\\.(?:pdf|json|xml|txt))",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
