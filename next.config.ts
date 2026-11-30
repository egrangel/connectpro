import type { NextConfig } from "next";

const baseSecurityHeaders = [
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const productionSecurityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "img-src 'self' data: blob: https:",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
    ].join("; "),
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  allowedDevOrigins: ["179.109.207.101"],
  // Listing photos are uploaded at full size (often 1600px PNGs). next/image
  // resizes and re-encodes them per viewport so a 96px thumbnail is not a 400 KB
  // download. Only our own Blob store and local /public files are optimized;
  // anything else an admin pastes is served as-is (see src/lib/images.ts).
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
    // Uploads get a fresh random URL, so a long cache never serves a stale photo.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    serverActions: {
      // Photo uploads (up to 10 MB each, multiple per form) go through server
      // actions; the default limit is 1 MB. Note: Vercel itself caps request
      // bodies at ~4.5 MB, so keep individual uploads under that in production.
      bodySizeLimit: "11mb",
    },
  },
  async headers() {
    return [
      {
        // Bundled branding art (logo, default banners). Not fingerprinted, so a
        // day of freshness plus a week of background revalidation.
        source: "/branding/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/:path*",
        headers:
          process.env.NODE_ENV === "production"
            ? [...baseSecurityHeaders, ...productionSecurityHeaders]
            : baseSecurityHeaders,
      },
    ];
  },
};

export default nextConfig;