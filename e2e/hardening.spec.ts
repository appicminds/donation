import { expect, test } from "@playwright/test";
import pg from "pg";

/** M6: security headers, private-page caching, robots and health stay in place. */
test.describe("hardening", () => {
  test.beforeEach(({ isMobile }) => test.skip(isMobile, "desktop only"));

  test("public pages send the security headers", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'self'");
    expect(h["content-security-policy"]).toContain("object-src 'none'");
    expect(h["content-security-policy"]).toContain("https://js.stripe.com");
    expect(h["x-frame-options"]).toBe("SAMEORIGIN");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"]).toContain("camera=()");
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("personal pages are never cached", async ({ request }) => {
    for (const path of ["/account", "/honor/confirmation?ref=x&t=y", "/honor/receipt?ref=x&t=y"]) {
      expect((await request.get(path)).headers()["cache-control"], path).toContain("no-store");
    }
  });

  test("scripts from another recent build are served, and unknown ones are not", async ({ request }) => {
    test.skip(!process.env.DATABASE_URL, "needs database");
    expect((await request.get("/api/health")).ok()).toBe(true); // shares this build's files
    const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
    await db.connect();
    const file = "chunks/e2e-other-build.js";
    try {
      expect((await db.query("select 1 from build_assets where path like 'chunks/%.js'")).rowCount).toBeGreaterThan(0);
      await db.query("insert into build_assets (path, content) values ($1, $2) on conflict do nothing", [
        file,
        Buffer.from("self.e2e=1"),
      ]);
      const res = await request.get(`/_next/static/${file}`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("javascript");
      expect(res.headers()["cache-control"]).toContain("immutable");
      expect(await res.text()).toBe("self.e2e=1");
    } finally {
      await db.query("delete from build_assets where path = $1", [file]);
      await db.end();
    }
    const missing = await request.get("/_next/static/chunks/e2e-nowhere.js");
    expect(missing.status()).toBe(404);
    expect(missing.headers()["cache-control"]).not.toContain("immutable");
  });

  test("robots keeps private areas out of search engines", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    for (const path of ["/admin", "/api", "/account", "/honor/confirmation", "/honor/receipt"]) {
      expect(robots).toContain(`Disallow: ${path}`);
    }
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain("/account");
    expect(sitemap).toContain("/legacy");
  });

  test("health check reports without leaking configuration", async ({ request }) => {
    const res = await request.get("/api/health");
    const body = await res.json();
    expect(Object.keys(body).sort()).toEqual(["database", "ms", "ok"]);
    expect(["up", "not-configured"]).toContain(body.database);
    expect(res.headers()["cache-control"]).toContain("no-store");
  });
});
