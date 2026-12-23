import { describe, expect, it } from "vitest";
import { isPreset, isValidAmount, parseHonorPrefill } from "./honor";

const q = (s: string) => new URLSearchParams(s);
const both = ["GBP", "EUR"] as const;

describe("parseHonorPrefill", () => {
  it("defaults to the first offered currency with no amount", () => {
    expect(parseHonorPrefill(q(""), both)).toEqual({ currency: "GBP", amount: null });
  });

  it("accepts a valid currency and amount", () => {
    expect(parseHonorPrefill(q("currency=gbp&amount=250"), both)).toEqual({ currency: "GBP", amount: 250 });
  });

  it("uses the visitor's own currency when the URL names none", () => {
    expect(parseHonorPrefill(q(""), ["USD", "GHS"], undefined, "GHS")).toEqual({ currency: "GHS", amount: null });
    expect(parseHonorPrefill(q("currency=USD"), ["USD", "GHS"], undefined, "GHS").currency).toBe("USD");
    expect(parseHonorPrefill(q(""), ["USD"], undefined, "GHS").currency).toBe("USD");
  });

  it("checks the amount against that currency's limits", () => {
    expect(parseHonorPrefill(q("currency=NGN&amount=50000"), ["USD", "NGN"]).amount).toBe(50000);
    expect(parseHonorPrefill(q("currency=NGN&amount=50"), ["USD", "NGN"]).amount).toBeNull();
  });

  it("falls back to the first offered currency when the currency is unsupported or disabled", () => {
    expect(parseHonorPrefill(q("currency=USD&amount=50"), both).currency).toBe("GBP");
    expect(parseHonorPrefill(q("currency=GBP&amount=50"), ["USD"]).currency).toBe("USD");
  });

  it("drops zero, negative, fractional-looking, over-limit and junk amounts", () => {
    for (const amount of ["0", "-5", "12.5", "99999999", "abc", "1e3", "50000"]) {
      expect(parseHonorPrefill(q(`amount=${amount}`), both).amount).toBeNull();
    }
  });
});

describe("amount rules", () => {
  it("validates custom amounts", () => {
    expect(isValidAmount(1)).toBe(true);
    expect(isValidAmount(19.99)).toBe(true);
    expect(isValidAmount(0)).toBe(false);
    expect(isValidAmount(10_001)).toBe(false);
    expect(isValidAmount(1.234)).toBe(false);
    expect(isValidAmount(500.5, { min: 1, max: 100_000 }, "JPY")).toBe(false);
    expect(isValidAmount(500, { min: 1, max: 100_000 }, "JPY")).toBe(true);
  });

  it("recognises presets", () => {
    expect(isPreset("USD", 100)).toBe(true);
    expect(isPreset("GBP", 75)).toBe(false);
    expect(isPreset("USD", null)).toBe(false);
  });
});
