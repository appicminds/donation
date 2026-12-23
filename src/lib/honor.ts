import {
  allowsDecimals,
  DEFAULT_CURRENCY,
  isCurrency,
  isPresetAmount,
  limitsFor,
  type AmountLimits,
  type Currency,
} from "./money";

/**
 * Display-side limits for custom amounts. The authoritative values come from
 * the admin settings and are enforced server-side in M4 (PRD §8.2, §19:
 * limits still to be agreed by management and the processor).
 */
export const CUSTOM_AMOUNT_LIMITS = { min: 1, max: 10_000 } as const;

export type { AmountLimits };

export type HonorSelection = { currency: Currency; amount: number | null };

/**
 * Parse an Honor prefill from the URL (?currency=GBP&amount=50). Anything
 * invalid is dropped. This only pre-selects the UI. It is never trusted as a
 * charge amount; the server re-validates. Without a valid currency in the URL
 * the fallback applies (the visitor's own currency, from their location).
 */
export function parseHonorPrefill(
  params: { get(name: string): string | null },
  allowedCurrencies: readonly Currency[],
  usdLimits: AmountLimits = CUSTOM_AMOUNT_LIMITS,
  fallback: Currency = DEFAULT_CURRENCY,
): HonorSelection {
  const rawCurrency = params.get("currency")?.toUpperCase();
  const base = allowedCurrencies.includes(fallback) ? fallback : (allowedCurrencies[0] ?? DEFAULT_CURRENCY);
  const currency = isCurrency(rawCurrency) && allowedCurrencies.includes(rawCurrency) ? rawCurrency : base;

  const rawAmount = params.get("amount");
  const amount = rawAmount && /^\d{1,9}$/.test(rawAmount) ? Number(rawAmount) : null;
  const valid = amount !== null && isValidAmount(amount, limitsFor(currency, usdLimits), currency);
  return { currency, amount: valid ? amount : null };
}

/** A custom amount, in limits already converted to its currency (see limitsFor). */
export function isValidAmount(amount: number, limits: AmountLimits = CUSTOM_AMOUNT_LIMITS, currency = "USD"): boolean {
  const places = allowsDecimals(currency) ? 100 : 1;
  return (
    Number.isFinite(amount) &&
    amount >= limits.min &&
    amount <= limits.max &&
    // Cents only where the currency has them, tolerant of float error (19.99 * 100 = 1998.999…).
    Math.abs(Math.round(amount * places) - amount * places) < 1e-6
  );
}

export function isPreset(currency: Currency, amount: number | null): boolean {
  return isPresetAmount(currency, amount);
}
