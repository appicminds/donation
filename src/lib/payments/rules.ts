import { randomBytes, timingSafeEqual } from "node:crypto";
import { MAX_MINOR } from "@/lib/currencies";
import {
  allowsDecimals,
  formatMoney,
  isCurrency,
  limitsFor,
  minorExponent,
  presetAmounts,
  toMinor,
  type Currency,
} from "@/lib/money";

/**
 * Payment rules (PRD §9). Pure functions shared by the checkout action, the
 * webhook and unit tests.
 */

export type AmountLimits = { min: number; max: number };

export type AmountCheck =
  { ok: true; amountMinor: number; currency: Currency } | { ok: false; field: "currency" | "amount"; message: string };

/**
 * Server-side amount validation (PRD §9.4, §16.2). The browser's amount is
 * never trusted. It must be an enabled currency and either a preset or a
 * custom value within the limits (set in USD, converted by limitsFor), with
 * cents only where the currency has them.
 */
export function validateHonorAmount(
  rawCurrency: unknown,
  rawAmount: unknown,
  enabled: readonly Currency[],
  usdLimits: AmountLimits,
): AmountCheck {
  if (!isCurrency(rawCurrency) || !enabled.includes(rawCurrency)) {
    return {
      ok: false,
      field: "currency",
      message:
        "This payment method is not available for the selected currency. Please choose another supported method or currency.",
    };
  }
  const currency = rawCurrency;
  const decimals = allowsDecimals(currency);
  const text = String(rawAmount ?? "").trim();
  if (!(decimals ? /^\d{1,9}(\.\d{1,2})?$/ : /^\d{1,9}$/).test(text)) {
    return {
      ok: false,
      field: "amount",
      message: decimals
        ? "Please enter an amount using numbers only, with no more than two decimal places."
        : "Please enter a whole amount using numbers only.",
    };
  }
  const [whole, frac = ""] = text.split(".");
  // Exact integer arithmetic: whole units and cents, then into Stripe's minor units for the currency.
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  const amountMinor = Math.round((cents * 10 ** minorExponent(currency)) / 100);
  const limits = limitsFor(currency, usdLimits);
  const preset = presetAmounts(currency).some((p) => toMinor(p, currency) === amountMinor);
  const inLimits = amountMinor >= toMinor(limits.min, currency) && amountMinor <= toMinor(limits.max, currency);
  if (!preset && !inLimits) {
    const fmt = (major: number) => formatMoney({ amountMinor: toMinor(major, currency), currency });
    return {
      ok: false,
      field: "amount",
      message: `Please enter an amount between ${fmt(limits.min)} and ${fmt(limits.max)}.`,
    };
  }
  if (amountMinor <= 0) return { ok: false, field: "amount", message: "Please enter an amount greater than zero." };
  if (amountMinor > MAX_MINOR) return { ok: false, field: "amount", message: "This amount is too large to process." };
  return { ok: true, amountMinor, currency };
}

export const PAYMENT_STATUSES = [
  "created",
  "requires_payment",
  "processing",
  "succeeded",
  "failed",
  "canceled",
  "partially_refunded",
  "refunded",
  "disputed",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/**
 * Ledger state machine. Webhooks can arrive late, twice or out of order, so a
 * transition is applied only if it moves the payment forward. For example,
 * "processing" never overwrites "succeeded", and a late failure never
 * overwrites a success.
 */
const RANK: Record<PaymentStatus, number> = {
  created: 0,
  requires_payment: 1,
  processing: 2,
  failed: 3,
  canceled: 3,
  succeeded: 4,
  partially_refunded: 5,
  refunded: 6,
  disputed: 7,
};

export function nextStatus(current: PaymentStatus, incoming: PaymentStatus): PaymentStatus {
  // A failed attempt can be retried on the same intent and then succeed.
  if (current === "failed" && (incoming === "processing" || incoming === "requires_payment")) return incoming;
  // A dispute that closes returns the payment to its refund state (computed by the caller).
  if (
    current === "disputed" &&
    (incoming === "succeeded" || incoming === "refunded" || incoming === "partially_refunded")
  ) {
    return incoming;
  }
  return RANK[incoming] > RANK[current] ? incoming : current;
}

/** Refund status from Stripe's cumulative refunded amount. */
export function refundStatus(amountMinor: number, refundedMinor: number): PaymentStatus {
  if (refundedMinor <= 0) return "succeeded";
  return refundedMinor >= amountMinor ? "refunded" : "partially_refunded";
}

/** Human-friendly receipt reference, e.g. CK-7F3K-9Q2M (no 0/O/1/I to avoid misreading). */
export function newReceiptRef(): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = randomBytes(8);
  const chars = [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
  return `CK-${chars.slice(0, 4)}-${chars.slice(4)}`;
}

/** Unguessable token that, together with the reference, unlocks the confirmation and receipt pages. */
export function newAccessToken(): string {
  return randomBytes(24).toString("base64url");
}

export function tokensMatch(expected: string | null | undefined, given: string | null | undefined): boolean {
  if (!expected || !given) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Stripe refused the currency itself (it is not enabled for the fund's account), so retrying cannot help. */
export function isCurrencyRefusal(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { type, param, message } = error as { type?: unknown; param?: unknown; message?: unknown };
  return type === "StripeInvalidRequestError" && (param === "currency" || /currency/i.test(String(message ?? "")));
}
