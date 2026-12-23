import { describe, expect, it } from "vitest";
import {
  isCurrencyRefusal,
  newAccessToken,
  newReceiptRef,
  nextStatus,
  refundStatus,
  tokensMatch,
  validateHonorAmount,
} from "./rules";

const both = ["USD", "GBP"] as const;
const limits = { min: 1, max: 10_000 };

describe("validateHonorAmount", () => {
  it("accepts presets and custom amounts, in minor units", () => {
    expect(validateHonorAmount("USD", "50", both, limits)).toEqual({ ok: true, amountMinor: 5000, currency: "USD" });
    expect(validateHonorAmount("GBP", "1000", both, limits)).toEqual({
      ok: true,
      amountMinor: 100000,
      currency: "GBP",
    });
    expect(validateHonorAmount("USD", "19.99", both, limits)).toEqual({ ok: true, amountMinor: 1999, currency: "USD" });
    expect(validateHonorAmount("USD", "7.5", both, limits)).toMatchObject({ amountMinor: 750 });
  });

  it("rejects zero, negative, over-limit, malformed and unsupported values (PRD §16.2)", () => {
    for (const bad of ["0", "-5", "0.5", "10000.01", "abc", "1e3", "12.345", "", " ", "NaN", "Infinity", "1,000"]) {
      expect(validateHonorAmount("USD", bad, both, limits).ok, bad).toBe(false);
    }
  });

  it("rejects currencies that are unknown or switched off", () => {
    expect(validateHonorAmount("EUR", "50", both, limits)).toMatchObject({ ok: false, field: "currency" });
    expect(validateHonorAmount("GBP", "50", ["USD"], limits)).toMatchObject({ ok: false, field: "currency" });
  });

  it("uses Stripe's minor units for each currency", () => {
    const all = ["USD", "JPY", "KWD", "NGN"] as const;
    expect(validateHonorAmount("JPY", "10000", all, limits)).toEqual({ ok: true, amountMinor: 10000, currency: "JPY" });
    expect(validateHonorAmount("KWD", "25", all, limits)).toEqual({ ok: true, amountMinor: 25000, currency: "KWD" });
    expect(validateHonorAmount("NGN", "25000", all, limits)).toEqual({
      ok: true,
      amountMinor: 2500000,
      currency: "NGN",
    });
    // Whole amounts only where Stripe's currency has no cents.
    expect(validateHonorAmount("JPY", "500.5", all, limits).ok).toBe(false);
    expect(validateHonorAmount("KWD", "1.25", all, limits).ok).toBe(false);
  });

  it("scales the dollar limits into other currencies, within Stripe's maximum", () => {
    const all = ["USD", "NGN"] as const;
    expect(validateHonorAmount("NGN", "500", all, limits)).toMatchObject({ ok: false, field: "amount" });
    expect(validateHonorAmount("NGN", "2000000", all, limits)).toMatchObject({ ok: false, field: "amount" });
    expect(validateHonorAmount("NGN", "750000", all, limits).ok).toBe(true);
  });

  it("uses the configured limits", () => {
    expect(validateHonorAmount("USD", "5", both, { min: 10, max: 500 }).ok).toBe(false);
    expect(validateHonorAmount("USD", "750", both, { min: 10, max: 500 }).ok).toBe(false);
    expect(validateHonorAmount("USD", "20", both, { min: 10, max: 500 }).ok).toBe(true);
  });
});

describe("ledger transitions", () => {
  it("moves forward only", () => {
    expect(nextStatus("requires_payment", "processing")).toBe("processing");
    expect(nextStatus("processing", "succeeded")).toBe("succeeded");
    expect(nextStatus("succeeded", "processing")).toBe("succeeded");
    expect(nextStatus("succeeded", "failed")).toBe("succeeded");
    expect(nextStatus("refunded", "succeeded")).toBe("refunded");
  });

  it("allows a retry after a failed attempt", () => {
    expect(nextStatus("failed", "processing")).toBe("processing");
    expect(nextStatus("failed", "succeeded")).toBe("succeeded");
  });

  it("returns from a closed dispute", () => {
    expect(nextStatus("succeeded", "disputed")).toBe("disputed");
    expect(nextStatus("disputed", "succeeded")).toBe("succeeded");
  });

  it("derives refund status from cumulative refunds", () => {
    expect(refundStatus(5000, 0)).toBe("succeeded");
    expect(refundStatus(5000, 1000)).toBe("partially_refunded");
    expect(refundStatus(5000, 5000)).toBe("refunded");
  });
});

describe("references", () => {
  it("creates readable receipt references and long tokens", () => {
    expect(newReceiptRef()).toMatch(/^CK-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
    expect(newReceiptRef()).not.toBe(newReceiptRef());
    expect(newAccessToken().length).toBeGreaterThanOrEqual(32);
  });

  it("compares tokens safely", () => {
    const t = newAccessToken();
    expect(tokensMatch(t, t)).toBe(true);
    expect(tokensMatch(t, `${t}x`)).toBe(false);
    expect(tokensMatch(t, null)).toBe(false);
  });
});

describe("isCurrencyRefusal", () => {
  it("recognises a currency Stripe does not accept, and nothing else", () => {
    expect(
      isCurrencyRefusal({ type: "StripeInvalidRequestError", param: "currency", message: "Invalid currency: ghs" }),
    ).toBe(true);
    expect(isCurrencyRefusal({ type: "StripeInvalidRequestError", param: "amount", message: "Invalid integer" })).toBe(
      false,
    );
    expect(isCurrencyRefusal({ type: "StripeConnectionError", message: "network" })).toBe(false);
    expect(isCurrencyRefusal(null)).toBe(false);
  });
});
