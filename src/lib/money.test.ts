import { describe, expect, it } from "vitest";
import {
  allowsDecimals,
  DEFAULT_CURRENCY,
  formatMoney,
  fromMinor,
  isCurrency,
  limitsFor,
  minorExponent,
  niceRound,
  OFFERED_CURRENCIES,
  presetAmounts,
  sumMoney,
  toMinor,
} from "./money";

describe("money", () => {
  it("formats USD and GBP whole amounts without decimals", () => {
    expect(formatMoney({ amountMinor: 100000, currency: "USD" })).toBe("$1,000");
    expect(formatMoney({ amountMinor: 2000, currency: "GBP" })).toBe("£20");
  });

  it("keeps decimals for fractional amounts", () => {
    expect(formatMoney({ amountMinor: 2050, currency: "USD" })).toBe("$20.50");
  });

  it("rejects non-integer minor units", () => {
    expect(() => formatMoney({ amountMinor: 10.5, currency: "USD" })).toThrow();
  });

  it("converts to minor units without float drift (USD by default)", () => {
    expect(toMinor(19.99)).toBe(1999);
    expect(toMinor(0.1 + 0.2)).toBe(30);
    expect(() => toMinor(Number.NaN)).toThrow();
  });

  it("offers USD, GBP, EUR, GHS and NGN, with USD the default", () => {
    expect(OFFERED_CURRENCIES).toEqual(["USD", "GBP", "EUR", "GHS", "NGN"]);
    expect(DEFAULT_CURRENCY).toBe("USD");
  });

  it("validates currency codes", () => {
    expect(isCurrency("USD")).toBe(true);
    expect(isCurrency("GBP")).toBe(true);
    expect(isCurrency("EUR")).toBe(true);
    expect(isCurrency("XYZ")).toBe(false);
    expect(isCurrency("usd")).toBe(false);
    expect(isCurrency(undefined)).toBe(false);
  });

  it("never sums mixed currencies", () => {
    expect(
      sumMoney(
        [
          { amountMinor: 500, currency: "USD" },
          { amountMinor: 250, currency: "USD" },
        ],
        "USD",
      ),
    ).toEqual({ amountMinor: 750, currency: "USD" });
    expect(() =>
      sumMoney(
        [
          { amountMinor: 500, currency: "USD" },
          { amountMinor: 250, currency: "GBP" },
        ],
        "USD",
      ),
    ).toThrow(/Cannot sum GBP/);
  });

  it("uses the PRD presets for the dollar and currencies of similar value", () => {
    for (const c of ["USD", "GBP", "EUR", "CAD", "AUD"])
      expect(presetAmounts(c)).toEqual([20, 50, 100, 250, 500, 1000]);
  });

  it("gives other currencies rounded, rising presets of similar value", () => {
    for (const c of ["NGN", "JPY", "GHS", "INR", "IDR", "KWD", "VND"]) {
      const p = presetAmounts(c);
      expect(p).toHaveLength(6);
      for (let i = 1; i < p.length; i++) expect(p[i], c).toBeGreaterThan(p[i - 1]);
      for (const v of p) expect([1, 2, 2.5, 5]).toContain(v / 10 ** Math.floor(Math.log10(v)));
    }
    expect(presetAmounts("JPY")).toEqual([2500, 10000, 20000, 50000, 100000, 200000]);
    expect(presetAmounts("KWD")).toEqual([5, 20, 25, 100, 200, 250]);
    // Stripe's 8-digit cap (₦999,999.99) leaves out the larger naira suggestions.
    // …with smaller round amounts added below, so there are still six.
    expect(presetAmounts("NGN")).toEqual([10000, 20000, 25000, 100000, 200000, 500000]);
    expect(presetAmounts("IDR")).toEqual([20000, 25000, 50000, 100000, 200000, 250000]);
  });

  it("rounds to nice numbers", () => {
    expect(niceRound(30000)).toBe(25000);
    expect(niceRound(76500)).toBe(100000);
    expect(niceRound(0.3)).toBe(1);
  });

  it("follows Stripe's minor units per currency", () => {
    expect(minorExponent("USD")).toBe(2);
    expect(minorExponent("JPY")).toBe(0);
    expect(minorExponent("KWD")).toBe(3);
    expect(toMinor(500, "JPY")).toBe(500);
    expect(toMinor(1.5, "KWD")).toBe(1500);
    expect(fromMinor(1500, "KWD")).toBe(1.5);
    expect(formatMoney({ amountMinor: 500, currency: "JPY" })).toBe("¥500");
    const plain = (s: string) => s.replace(/\s/g, " ");
    expect(plain(formatMoney({ amountMinor: 1500, currency: "KWD" }))).toBe("KWD 1.500");
    expect(plain(formatMoney({ amountMinor: 2000000, currency: "NGN" }))).toBe("₦20,000");
  });

  it("allows cents only where the currency has them", () => {
    expect(allowsDecimals("USD")).toBe(true);
    expect(allowsDecimals("JPY")).toBe(false);
    expect(allowsDecimals("KWD")).toBe(false);
    expect(allowsDecimals("HUF")).toBe(false);
  });

  it("scales the dollar limits into each currency, within Stripe's maximum", () => {
    expect(limitsFor("GBP", { min: 1, max: 10_000 })).toEqual({ min: 1, max: 10_000 });
    expect(limitsFor("NGN", { min: 1, max: 10_000 })).toEqual({ min: 2000, max: 999_999 });
    // 8 digits of minor units: IDR 999,999.99 at most.
    expect(limitsFor("IDR", { min: 1, max: 10_000 }).max).toBe(999_999);
  });
});
