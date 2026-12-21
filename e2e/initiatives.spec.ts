import { expect, test } from "@playwright/test";

// The charitable-work section and pages stay hidden until "Impact section approved" is on (off in CI).
test.describe("charitable initiatives before approval", () => {
  test("the homepage has no impact section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#impact-title")).toHaveCount(0);
  });

  test("the initiative pages are not found", async ({ page }) => {
    for (const path of ["/initiatives", "/initiatives/comfort-cares"]) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
      await expect(page.getByRole("heading", { name: "Comfort Cares" })).toHaveCount(0);
    }
  });

  test("preview refuses unknown paths", async ({ request }) => {
    const res = await request.get("/preview?path=//evil.example", { maxRedirects: 0 });
    expect(res.status()).toBe(400);
  });
});
