import { describe, expect, it } from "vitest";
import { groupByStage, isSlug, paragraphs, slugify } from "./initiatives";
import { isPreviewPath } from "./preview";

describe("slugify", () => {
  it("makes readable web addresses from names", () => {
    expect(slugify("Comfort Cares")).toBe("comfort-cares");
    expect(slugify("A Mother’s Embrace")).toBe("a-mothers-embrace");
    expect(slugify("  Comfort Healthcare Legacy!! ")).toBe("comfort-healthcare-legacy");
    expect(slugify("Écoles & Libraries")).toBe("ecoles-and-libraries");
  });
  it("produces valid slugs", () => {
    for (const name of ["Comfort Beyond Borders", "x".repeat(200), "Seeds of Hope (2027)"]) {
      expect(isSlug(slugify(name))).toBe(true);
    }
  });
  it("rejects anything that is not a slug", () => {
    for (const bad of ["", "Upper", "a--b", "-a", "a-", "a/b", "../x", "a b", null, 3]) {
      expect(isSlug(bad)).toBe(false);
    }
  });
});

describe("groupByStage", () => {
  it("orders groups ongoing, upcoming, completed and drops empty ones", () => {
    const items = [
      { id: 1, stage: "completed" as const },
      { id: 2, stage: "ongoing" as const },
      { id: 3, stage: "completed" as const },
    ];
    expect(groupByStage(items)).toEqual([
      { stage: "ongoing", items: [items[1]] },
      { stage: "completed", items: [items[0], items[2]] },
    ]);
  });
});

describe("paragraphs", () => {
  it("splits at blank lines and joins wrapped lines", () => {
    expect(paragraphs("One\nline.\n\n  Two.  \n\n\n")).toEqual(["One line.", "Two."]);
    expect(paragraphs(null)).toEqual([]);
  });
});

describe("isPreviewPath", () => {
  it("allows the editable pages, initiatives and projects", () => {
    for (const path of [
      "/",
      "/legacy",
      "/initiatives",
      "/initiatives/comfort-cares",
      "/initiatives/comfort-cares/projects/new-ward",
    ]) {
      expect(isPreviewPath(path)).toBe(true);
    }
  });
  it("refuses anything else, including off-site redirects", () => {
    for (const path of [
      "",
      "//evil.example",
      "https://evil.example",
      "/initiatives/",
      "/initiatives/Comfort",
      "/initiatives/a/projects",
      "/initiatives/a/other/b",
      "/initiatives/a/projects/b/c",
      "/admin",
      "/initiatives/../admin",
    ]) {
      expect(isPreviewPath(path)).toBe(false);
    }
  });
});
