import type { MetadataRoute } from "next";

/**
 * Pages with published content. Sections still being prepared (her-life,
 * letters, memorial-fund, other-ways-to-give, faq) are noindex and join this
 * list once the family publishes them.
 */
const PAGES = [
  "",
  "/legacy",
  "/honor",
  "/tributes",
  "/gallery",
  "/contact",
  "/contribution-policy",
  "/privacy",
  "/terms",
  "/accessibility",
];

/** Public pages only (no account, confirmation or receipt pages). */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SERVER_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
  return PAGES.map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly", priority: path === "" ? 1 : 0.7 }));
}
