import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("site shell", () => {
  test("homepage hero shows PRD copy and CTAs", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Forever Comfort" })).toBeVisible();
    await expect(page.getByText("In Loving Memory of Comfort Kwaw", { exact: true })).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "Forever Comfort", exact: true })
        .getByRole("img", { name: /Portrait of Comfort Kwaw/ }),
    ).toBeVisible();

    const main = page.getByRole("region", { name: "Forever Comfort", exact: true });
    await expect(main.getByRole("link", { name: "Discover Her Story" })).toHaveAttribute("href", "/her-life");
    await expect(main.getByRole("link", { name: "Share a Memory" })).toHaveAttribute("href", "/tributes#share");
    await expect(main.getByRole("link", { name: "Honor Her Legacy" })).toHaveAttribute("href", "/honor");
  });

  test("header shows the agreed navigation and primary button", async ({ page, isMobile }) => {
    await page.goto("/");
    const banner = page.getByRole("banner");
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    const nav = banner.getByRole("navigation", { name: "Main" }).filter({ visible: true });
    await expect(nav.getByRole("link")).toHaveText([
      "Home",
      "Her Life & Story",
      "Her Legacy",
      "The Memorial Fund",
      "Tributes & Memories",
      "Memorial Gallery",
      "Contact Us",
      ...(isMobile ? ["Contributor sign-in", "Honor Her Legacy"] : []),
    ]);
    // The client wants the "Her Legacy" menu item to open the Honor Her Legacy page.
    await expect(nav.getByRole("link", { name: "Her Legacy", exact: true })).toHaveAttribute("href", "/honor");
    if (!isMobile)
      await expect(banner.getByRole("link", { name: "Honor Her Legacy" })).toHaveAttribute("href", "/honor");
  });

  test("renamed pages redirect to their new addresses", async ({ page }) => {
    await page.goto("/memories");
    await expect(page).toHaveURL(/\/tributes$/);
    await page.goto("/payment-information");
    await expect(page).toHaveURL(/\/contribution-policy$/);
    await page.goto("/letters");
    await expect(page).toHaveURL(/\/her-life$/);
  });

  test("footer has the client's links and no placeholder email", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    for (const name of [
      "Home",
      "Her Story",
      "Her Legacy",
      "Memorial Fund",
      "Tributes",
      "Gallery",
      "Contribute",
      "Contact",
    ]) {
      await expect(footer.getByRole("link", { name, exact: true })).toBeVisible();
    }
    for (const name of [
      "Privacy Policy",
      "Terms of Use",
      "Contribution Policy",
      "Accessibility",
      "Contributor account",
    ]) {
      await expect(footer.getByRole("navigation", { name: "Legal" }).getByRole("link", { name })).toBeVisible();
    }
    await expect(footer).toContainText("A Life of Love. A Legacy That Lives On.");
    await expect(footer).toContainText("Established in loving memory of Comfort Kwaw.");
    await expect(footer).toContainText("Forever Loved. Forever Remembered.");
    await expect(footer).toContainText(`© ${new Date().getFullYear()}`);
    await expect(footer.locator('a[href^="mailto:"]')).toHaveCount(0);
  });

  test("the logo returns to the home page from any page", async ({ page, isMobile }) => {
    for (const route of ["/legacy", "/honor", "/this-page-does-not-exist"]) {
      await page.goto(route);
      await page
        .getByRole("banner")
        .getByRole("link", { name: /Memorial Fund home/ })
        .click();
      await expect(page).toHaveURL(/\/$/);
    }
    for (const route of ["/her-life", "/contact"]) {
      await page.goto(route);
      await page
        .getByRole("contentinfo")
        .getByRole("link", { name: /Memorial Fund home/ })
        .click();
      await expect(page).toHaveURL(/\/$/);
    }
    // On the home page it scrolls back to the top and closes the mobile menu.
    await page.goto("/#share");
    await page.evaluate(() => window.scrollTo(0, 2000));
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("banner")
      .getByRole("link", { name: /Memorial Fund home/ })
      .click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page).toHaveURL(/\/$/);
    if (isMobile) await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  });

  test("Home is marked as the current page", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    await expect(
      page.getByRole("link", { name: "Home", exact: true }).and(page.locator("[aria-current=page]")).first(),
    ).toBeVisible();
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });

  test("unknown routes show the memorial 404", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("This page could not be found. Please return to the memorial homepage.")).toBeVisible();
  });

  test("homepage has no detectable accessibility violations", async ({ page }) => {
    // Scan the settled page: mid-animation opacity would skew contrast results.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

test.describe("mobile menu", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "mobile only"));

  test("opens, closes with Escape and returns focus", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    const menuLink = page.getByRole("banner").getByRole("link", { name: "Her Life & Story" });
    await expect(menuLink).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
    await expect(menuLink).toBeHidden();
  });
});
