import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator } from "@playwright/test";

const routes = [
  "/",
  "/legacy",
  "/honor",
  "/her-life",
  "/tributes",
  "/gallery",
  "/memorial-fund",
  "/contact",
  "/privacy",
  "/terms",
  "/contribution-policy",
  "/other-ways-to-give",
  "/faq",
  "/accessibility",
];

test.describe("every public page", () => {
  for (const route of routes) {
    test(`${route} loads with one h1 and no accessibility violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    });
  }
});

test.describe("homepage sections", () => {
  test("appear in the agreed order, with the purpose section held back", async ({ page }) => {
    await page.goto("/");
    const headings = await page.locator("main h1, main h2").allTextContents();
    expect(headings).toEqual([
      "Forever Comfort",
      "The Life of Comfort Kwaw",
      "The Legacy She Left Behind",
      "The Comfort Kwaw Memorial Fund",
      "Honor Her Legacy",
      "To My Mother, With Love",
      "A Message from the Kwaw Family",
      "Memories That Live Forever",
      "A Life Remembered Through Moments",
      "Remember Her. Celebrate Her. Continue Her Legacy.",
    ]);
    await expect(page.getByText("How Contributions Support Her Legacy")).toHaveCount(0);
  });

  test("shows no invented testimonials", async ({ page }) => {
    await page.goto("/");
    // Without approved memories the section shows only the invitation and the form.
    await expect(page.getByRole("link", { name: "Read all memories" })).toHaveCount(0);
  });

  test("Share Your Memory carries the visitor's details to the Tributes page", async ({ page }) => {
    await page.goto("/");
    const form = page.getByRole("form", { name: "Share Your Memory" });
    await form.getByLabel("Full Name").fill("Ama");
    await form.getByLabel("Country").fill("Ghana");
    await form.getByLabel("Relationship to Comfort Kwaw").selectOption("Former student");
    await form.getByLabel("Your Tribute or Memory").fill("She always made time for us.");
    await expect(form.getByText("28 / 2000 characters")).toBeVisible();
    await form.getByLabel("Remain Anonymous Publicly").uncheck();
    await form.getByRole("button", { name: "Share Your Memory" }).click();
    await expect(page).toHaveURL(
      /\/tributes\?name=Ama&country=Ghana&relationship=Former\+student&message=She\+always\+made\+time\+for\+us\.&anonymous=off#share$/,
    );
    // The share strip's pop-up opens with the details filled in.
    test.skip(
      !(await page.getByRole("button", { name: "Share Your Memory" }).isVisible()),
      "memories are switched off",
    );
    const dialog = page.getByRole("dialog", { name: "Share Your Memory" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Full Name")).toHaveValue("Ama");
    await expect(dialog.getByLabel("Country")).toHaveValue("Ghana");
    await expect(dialog.getByLabel("Relationship to Comfort Kwaw")).toHaveValue("Former student");
    await expect(dialog.getByLabel("Your Tribute or Memory")).toHaveValue("She always made time for us.");
    await expect(dialog.getByLabel("Remain Anonymous Publicly")).not.toBeChecked();
  });

  test("honor picker carries currency and amount to the Honor page", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("section", { has: page.getByRole("heading", { name: "Honor Her Legacy" }) });
    await chooseCurrency(section.getByLabel("Currency"), "EUR");
    await section.getByText("€250").click();
    await section.getByRole("link", { name: "Honor Her Legacy" }).click();
    await expect(page).toHaveURL(/\/honor\?currency=EUR&amount=250$/);
    await expect(page.getByRole("radio", { name: "€250", exact: true })).toBeChecked();
    await expect(page.getByText("EUR · One-time contribution")).toBeVisible();
  });

  test("honor picker offers Another and how often, and carries both to the Honor page", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("section", { has: page.getByRole("heading", { name: "Honor Her Legacy" }) });
    const amounts = section.getByRole("group", { name: "Choose an amount" });
    await expect(amounts.getByRole("radio")).toHaveCount(6);
    await expect(section.getByLabel("Enter your amount")).toHaveCount(0);
    await expect(async () => {
      await amounts.getByText("Another").click();
      await expect(section.getByLabel("Enter your amount")).toBeFocused({ timeout: 500 });
    }).toPass();
    const link = section.getByRole("link", { name: "Honor Her Legacy" });
    await expect(link).toHaveAttribute("href", /amount=other$/);
    await section.getByLabel("Enter your amount").fill("75");

    const often = section.getByRole("group", { name: "How often would you like to give?" });
    test.skip(!(await often.isVisible()), "recurring giving is switched off");
    await expect(often.getByRole("radio", { name: "One time" })).toBeChecked();
    await often.getByText("Quarterly").click();
    await expect(section.getByText("every 3 months")).toBeVisible();
    await expect(section.getByRole("radio", { name: "Honor Her Memory" })).toBeChecked();
    await section.getByText("Continue Her Legacy").click();
    await link.click();
    await expect(page).toHaveURL(/\/honor\?currency=USD&amount=75&frequency=quarterly&purpose=continue_legacy$/);
    await expect(page.getByRole("radio", { name: "Continue Her Legacy" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Another" })).toBeChecked();
    await expect(page.getByLabel("Enter your amount (USD)")).toHaveValue("75");
    await expect(page.getByRole("radio", { name: "Quarterly" })).toBeChecked();
    await expect(page.getByText("USD · Quarterly contribution")).toBeVisible();
  });

  test("honor picker switches to the visitor's own currency", async ({ browser }) => {
    const context = await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": "NG" } });
    const page = await context.newPage();
    await page.goto("/");
    const section = page.locator("section", { has: page.getByRole("heading", { name: "Honor Her Legacy" }) });
    await expect(section.getByLabel("Currency")).toContainText("NGN");
    await expect(section.getByRole("radio", { name: "₦25,000", exact: true })).toBeChecked();
    await context.close();
  });
});

/** Pick from the site's own dropdown (a combobox button and its list). */
async function chooseCurrency(select: Locator, code: string) {
  await select.click();
  await select.page().getByRole("option", { name: code }).click();
  await expect(select).toContainText(code);
}

test.describe("Honor page", () => {
  test("offers only USD, GBP, EUR, GHS and NGN, by keyboard too", async ({ page }) => {
    await page.goto("/honor");
    const select = page.getByLabel("Choose your currency");
    await expect(select).toContainText("USD");
    // The keys do nothing until the page has hydrated.
    await expect(async () => {
      await select.press("Home");
      await expect(select).toHaveAttribute("aria-expanded", "true", { timeout: 250 });
    }).toPass();
    await expect(page.getByRole("option")).toHaveText([/^USD/, /^GBP/, /^EUR/, /^GHS/, /^NGN/]);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("option")).toHaveCount(0);
    await expect(select).toContainText("USD");
    await page.keyboard.press("n");
    await page.keyboard.press("Enter");
    await expect(select).toContainText("NGN");
    await expect(select).toBeFocused();
    // Anything else, such as an old Canadian Dollar link, falls back to the default.
    await page.goto("/honor?currency=CAD");
    await expect(select).toContainText("USD");
  });

  test("switching currency updates amounts and summary", async ({ page }) => {
    await page.goto("/honor");
    await expect(page.getByRole("radio", { name: "$50", exact: true })).toBeChecked();
    await chooseCurrency(page.getByLabel("Choose your currency"), "EUR");
    await expect(page.getByRole("radio", { name: "€50", exact: true })).toBeChecked();
    await expect(page.getByLabel("Enter your amount (EUR)")).toHaveCount(0);
    await expect(page.getByText("EUR · One-time contribution")).toBeVisible();
  });

  test("rejects invalid custom amounts with an accessible error", async ({ page }) => {
    await page.goto("/honor");
    const input = page.getByLabel("Enter your amount (USD)");
    await expect(async () => {
      await page.getByText("Another", { exact: true }).click();
      await expect(input).toBeFocused({ timeout: 500 });
    }).toPass();
    await input.fill("20000");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText(/Please enter an amount between \$1 and \$10,000/)).toBeVisible();
    await input.fill("75");
    await expect(input).not.toHaveAttribute("aria-invalid");
    await expect(page.locator("[aria-live=polite]").getByText("$75")).toBeVisible();
    // Picking a suggestion puts the box away again.
    await page.getByText("$100", { exact: true }).click();
    await expect(input).toHaveCount(0);
    await expect(page.locator("[aria-live=polite]").getByText("$100")).toBeVisible();
  });

  test("gives once by default, or monthly, quarterly or yearly", async ({ page }) => {
    await page.goto("/honor?frequency=weekly");
    const often = page.getByRole("group", { name: "How often would you like to give?" });
    await expect(page.getByRole("radio", { name: "$50", exact: true })).toBeChecked();
    test.skip(!(await often.isVisible()), "recurring giving is switched off");
    await expect(often.getByRole("radio")).toHaveCount(4);
    await expect(often.getByRole("radio", { name: "One time" })).toBeChecked();
    for (const f of ["Monthly", "Quarterly", "Yearly"]) {
      await expect(async () => {
        await often.getByText(f).click();
        await expect(page.getByText(`USD · ${f} contribution`)).toBeVisible({ timeout: 500 });
      }).toPass();
      // Still indigo under the pointer: the hover white would hide its white label.
      await expect(often.getByText(f)).toHaveCSS("background-color", "rgb(37, 37, 128)");
    }
  });

  test("ignores tampered prefill values", async ({ page }) => {
    await page.goto("/honor?currency=XYZ&amount=-5");
    await expect(page.getByRole("radio", { name: "$50", exact: true })).toBeChecked();
  });

  test("preselects the visitor's own currency, which they can change", async ({ browser }) => {
    // On Vercel the edge sets this header from the visitor's IP address.
    const context = await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": "GH" } });
    const page = await context.newPage();
    await page.goto("/honor");
    const select = page.getByLabel("Choose your currency");
    await expect(select).toContainText("GHS");
    await expect(page.getByRole("radio", { name: /^GH₵/ })).toHaveCount(5);
    await chooseCurrency(select, "EUR");
    await expect(page.getByRole("radio", { name: "€50", exact: true })).toBeChecked();
    await expect(page.getByText("EUR · One-time contribution")).toBeVisible();
    // A currency in the link wins over the location.
    await page.goto("/honor?currency=NGN&amount=20000");
    await expect(select).toContainText("NGN");
    await context.close();
  });

  test("shows either the not-open notice or the secure checkout, never both", async ({ page }) => {
    await page.goto("/honor");
    const notOpen = page.getByText("Contributions are not open yet");
    const progress = page.getByRole("list", { name: "Checkout progress" });
    await expect(notOpen.or(progress)).toBeVisible();
    if (await notOpen.isVisible()) {
      await expect(page.getByRole("button", { name: "Continue to Secure Payment" })).toBeDisabled();
      await expect(progress).toHaveCount(0);
    } else {
      await expect(page.getByRole("button", { name: "Continue to Secure Payment" })).toBeEnabled();
    }
  });
});

test.describe("gallery page", () => {
  test("puts the share strip first, then family photos, then photos from loved ones", async ({ page }) => {
    await page.goto("/gallery");
    const headings = await page.locator("main h2").allTextContents();
    expect(headings.filter((h) => h !== "Share a Photograph")).toEqual([
      "Have a photograph of Comfort?",
      "Family Photographs",
      "Memories From Loved Ones",
    ]);
    await expect(
      page
        .getByRole("region", { name: "Family Photographs" })
        .getByRole("button", { name: /Portrait of Comfort Kwaw/ }),
    ).toBeVisible();
    // No form on the page itself: it lives in the pop-up.
    await expect(page.getByRole("form", { name: "Share a Photograph" })).toBeHidden();
  });

  test("the share button opens the photo form in a pop-up, Escape closes it", async ({ page }) => {
    await page.goto("/gallery");
    const open = page.getByRole("button", { name: "Share Your Photos" });
    test.skip(!(await open.isVisible()), "photo sharing is switched off");
    await open.click();
    const dialog = page.getByRole("dialog", { name: "Share a Photograph" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("form", { name: "Share a Photograph" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();

    await page.goto("/gallery#share");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/gallery$/);
  });
});

test.describe("tributes page", () => {
  test("puts the share strip first; its button opens the memory form in a pop-up", async ({ page }) => {
    await page.goto("/tributes");
    const headings = await page.locator("main h2").allTextContents();
    expect(headings.filter((h) => h !== "Share Your Memory")).toEqual([
      "Have a memory of Comfort?",
      "Tributes From Loved Ones",
    ]);
    const open = page.getByRole("button", { name: "Share Your Memory" });
    test.skip(!(await open.isVisible()), "memory sharing is switched off");
    await open.click();
    const dialog = page.getByRole("dialog", { name: "Share Your Memory" });
    await expect(dialog.getByRole("form", { name: "Share Your Memory" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });
});

test.describe("gallery lightbox", () => {
  test("opens, closes with Escape and returns focus", async ({ page }) => {
    await page.goto("/gallery");
    const thumb = page.getByRole("button", { name: /Portrait of Comfort Kwaw/ });
    await thumb.click();
    const dialog = page.getByRole("dialog", { name: "Photo viewer" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close photo viewer" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(thumb).toBeFocused();
  });
});

test("the giving choices stay on one row inside the card on every phone", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  for (const path of ["/", "/honor"]) {
    await page.goto(path);
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 800 });
      for (const legend of ["How often would you like to give?", "What is your gift for?"]) {
        const group = page.getByRole("group", { name: legend });
        const m = await group.evaluate((el) => {
          const box = el.lastElementChild!.getBoundingClientRect();
          const labels = [...el.querySelectorAll("label")].map((l) => l.getBoundingClientRect());
          return {
            rows: new Set(labels.map((l) => Math.round(l.top))).size,
            spill: Math.max(...labels.map((l) => l.right)) - box.right,
            wider: box.right - el.parentElement!.getBoundingClientRect().right,
          };
        });
        expect(m.rows, `${path} ${width} ${legend}`).toBe(1);
        expect(m.spill, `${path} ${width} ${legend}`).toBeLessThanOrEqual(0);
        expect(m.wider, `${path} ${width} ${legend}`).toBeLessThanOrEqual(1);
      }
    }
  }
});
