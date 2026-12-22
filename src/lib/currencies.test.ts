import { describe, expect, it } from "vitest";
import { ALL_CURRENCIES, APPROX_PER_USD, currencyForCountry } from "./currencies";

describe("currencies", () => {
  it("knows each code once, all upper-case ISO codes with a positive rate", () => {
    expect(new Set(ALL_CURRENCIES).size).toBe(ALL_CURRENCIES.length);
    for (const c of ALL_CURRENCIES) {
      expect(c).toMatch(/^[A-Z]{3}$/);
      expect(APPROX_PER_USD[c]).toBeGreaterThan(0);
    }
  });

  it("maps a visitor's country to its currency, if enabled", () => {
    expect(currencyForCountry("GH", ALL_CURRENCIES)).toBe("GHS");
    expect(currencyForCountry("ng", ALL_CURRENCIES)).toBe("NGN");
    expect(currencyForCountry("DE", ALL_CURRENCIES)).toBe("EUR");
    expect(currencyForCountry("SN", ALL_CURRENCIES)).toBe("XOF");
    expect(currencyForCountry("GB", ALL_CURRENCIES)).toBe("GBP");
    expect(currencyForCountry("EC", ALL_CURRENCIES)).toBe("USD");
  });

  it("gives no default for unknown countries or currencies the fund does not offer", () => {
    expect(currencyForCountry("GH", ["USD", "GBP"])).toBeNull();
    expect(currencyForCountry("ZZ", ALL_CURRENCIES)).toBeNull();
    expect(currencyForCountry(null, ALL_CURRENCIES)).toBeNull();
  });
});
