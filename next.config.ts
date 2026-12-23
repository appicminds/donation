import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// HTTPS-only headers wherever the site is served over HTTPS: Vercel, or a server
// (e.g. Coolify) whose public address is https://. Never on plain-http localhost.
const httpsOnly = Boolean(process.env.VERCEL) || (process.env.NEXT_PUBLIC_SERVER_URL ?? "").startsWith("https://");

/**
 * Content Security Policy (M6). Without nonces, so pages stay statically
 * rendered: inline scripts are allowed (Next's bootstrap needs them), but
 * everything else is locked to this site, Stripe and Cloudflare Turnstile.
 * The site never renders visitor-supplied HTML (React escapes all output).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://js.stripe.com https://*.js.stripe.com https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  // Photos are always served by this site (/api/media/file/…), from disk or the private Blob store.
  "img-src 'self' data: blob: https://*.stripe.com",
  "font-src 'self' data:",
  "connect-src 'self' https://api.stripe.com https://*.stripe.com https://challenges.cloudflare.com",
  "frame-src 'self' https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // Only our own admin may frame the site (Payload Live Preview). Every other site stays blocked.
  "frame-ancestors 'self'",
  ...(httpsOnly ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Receipt links carry a secret token: never leak full URLs to other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://js.stripe.com"), interest-cohort=()',
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ...(httpsOnly ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
];

/**
 * /webmail: same lock-down, without third parties. Message bodies are shown in
 * sandboxed srcdoc iframes, which inherit this policy: remote images (often
 * trackers) can load only after the reader clicks "Display images" (the
 * iframe's own CSP blocks them until then). No caching, no referrers.
 */
const webmailCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https: http:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const webmailHeaders = [
  { key: "Content-Security-Policy", value: webmailCsp },
  ...securityHeaders.filter((h) => h.key !== "Content-Security-Policy" && h.key !== "Referrer-Policy"),
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Cache-Control", value: "private, no-store" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      // Pages renamed in the navigation revision. Old links keep working.
      { source: "/memories", destination: "/tributes", permanent: true },
      { source: "/payment-information", destination: "/contribution-policy", permanent: true },
      // Letters to Mummy is out of the client navigation; the son's letter now sits on Her Life & Story.
      { source: "/letters", destination: "/her-life", permanent: false },
      // Payload's create-user screen always asks for a password. Staff are added through
      // the invite form instead, which emails them a link to choose their own.
      { source: "/admin/collections/users/create", destination: "/admin/staff/new", permanent: false },
      // The 2-step screens only return to admin paths, so Webmail is reached through this one.
      { source: "/admin/webmail", destination: "/webmail/inbox", permanent: false },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      // Only files this build does not have reach this: see src/lib/buildAssets.ts.
      fallback: [{ source: "/_next/static/:path*", destination: "/api/build-assets/:path*" }],
    };
  },
  async headers() {
    return [
      { source: "/((?!webmail(?:/|$)).*)", headers: securityHeaders },
      { source: "/webmail", headers: webmailHeaders },
      { source: "/webmail/:path*", headers: webmailHeaders },
      // Personal pages: never cached by browsers or shared caches.
      {
        source: "/(account|honor/confirmation|honor/receipt)(.*)",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The public site and the Payload admin have separate root layouts.
    globalNotFound: true,
    // Visitor photos: 4 MB file limit plus multipart overhead. Vercel caps bodies at ~4.5 MB.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
  turbopack: {
    rules: {
      // Tailwind processes only our own CSS. Third-party CSS in node_modules
      // (Payload, plugin CSS modules) keeps its own handling.
      "*.css": {
        condition: { not: "foreign" },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
