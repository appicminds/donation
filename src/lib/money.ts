/**
 * Money helpers (PRD §9.2, §9.4).
 *
 * Amounts are always integer minor units in Stripe's convention for the
 * currency (cents for USD, whole yen for JPY, fils ×1000 for KWD), paired
 * with an ISO currency code. Values in different currencies are never summed.
 */

import { CURRENCY_DISPLAY } from "./currencyNames";
import { APPROX_PER_USD, MAX_MINOR, allowsDecimals, minorExponent, type Currency } from "./currencies";

export { allowsDecimals, minorExponent, type Currency };

/**
 * The currencies visitors can pay in, in dropdown order. The full table in
 * currencies.ts stays, so earlier payments in other currencies (such as CAD)
 * still display correctly in receipts, the admin and exports.
 */
export const OFFERED_CURRENCIES: readonly Currency[] = ["USD", "GBP", "EUR", "GHS", "NGN"];

/** Preselected when the visitor's own currency is unknown or not offered. */
export const DEFAULT_CURRENCY: Currency = "USD";

/** The design's suggested amounts, in USD and in currencies of similar value (GBP, EUR, CAD…). */
const BASE_PRESETS = [20, 50, 100, 250, 500, 1000] as const;

export type Money = { amountMinor: number; currency: string };

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && Object.hasOwn(APPROX_PER_USD, value);
}

/** "US Dollar", "Ghanaian Cedi"… (fixed table, so server and browser agree). */
export function currencyName(currency: string): string {
  return isCurrency(currency) ? CURRENCY_DISPLAY[currency][0] : currency;
}

/** The display symbol, e.g. "$", "£", "₦", "CA$", or the code where there is none. */
export function currencySymbol(currency: string): string {
  return isCurrency(currency) ? CURRENCY_DISPLAY[currency][1] : currency;
}

const scale = (currency: string) => 10 ** minorExponent(currency);

/** Convert a major amount (e.g. 50) to Stripe minor units (5000 USD cents, 50 JPY). */
export function toMinor(major: number, currency: string = DEFAULT_CURRENCY): number {
  if (!Number.isFinite(major)) throw new RangeError("Amount must be a finite number");
  return Math.round(major * scale(currency));
}

/** Minor units back to a major amount. */
export function fromMinor(amountMinor: number, currency: string): number {
  return amountMinor / scale(currency);
}

/**
 * Format money for display. Whole amounts drop the decimals, so the result
 * is "$1,000" rather than "$1,000.00".
 */
export function formatMoney({ amountMinor, currency }: Money): string {
  if (!Number.isInteger(amountMinor)) throw new RangeError("amountMinor must be an integer");
  const exp = minorExponent(currency);
  const s = 10 ** exp;
  const digits = amountMinor % s === 0 ? 0 : exp;
  // Plain en-US digits and grouping are the same everywhere; only the currency data differs, so it comes from our table.
  const number = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(amountMinor) / s);
  const symbol = currencySymbol(currency);
  // Letter symbols and codes get a space ("KWD 1.500", "F CFA 5,000"); "$50", "GH₵250" and "R50" do not.
  const gap = symbol.length > 1 && /[A-Za-z.]$/.test(symbol) ? "\u00a0" : "";
  return `${amountMinor < 0 ? "-" : ""}${symbol}${gap}${number}`;
}

/** Sum amounts, refusing to mix currencies. */
export function sumMoney(items: readonly Money[], currency: string): Money {
  let total = 0;
  for (const item of items) {
    if (item.currency !== currency) {
      throw new Error(`Cannot sum ${item.currency} into a ${currency} total`);
    }
    total += item.amountMinor;
  }
  return { amountMinor: total, currency };
}

/** Units per USD, for scaling suggestions only (never for charging). */
function perUsd(currency: string): number {
  return isCurrency(currency) ? APPROX_PER_USD[currency] : 1;
}

/** Currencies within a factor of two of the dollar use the design's own numbers. */
function nearDollar(currency: string): boolean {
  const r = perUsd(currency);
  return r >= 0.5 && r < 2;
}

const NICE = [1, 2, 2.5, 5] as const;

/** The "nice" number (1, 2, 2.5 or 5 × 10ⁿ) closest to value on a log scale. */
export function niceRound(value: number): number {
  if (!(value > 0)) return 1;
  const decade = 10 ** Math.floor(Math.log10(value));
  const candidates = [...NICE.map((n) => n * decade), 10 * decade];
  let best = candidates[0];
  for (const c of candidates) if (Math.abs(Math.log(c / value)) < Math.abs(Math.log(best / value))) best = c;
  return best >= 1 ? best : Math.max(1, Math.round(best));
}

/** The next nice number below value. */
function niceBelow(value: number): number {
  const decade = 10 ** Math.floor(Math.log10(value));
  for (const n of [5, 2.5, 2, 1]) if (n * decade < value - 1e-9) return n * decade;
  return 0.5 * decade;
}

/** The next nice number above value. */
function niceAbove(value: number): number {
  const decade = 10 ** Math.floor(Math.log10(value));
  for (const n of [...NICE, 10]) if (n * decade > value + 1e-9) return n * decade;
  return 10 * decade;
}

/**
 * Suggested amounts in major units. These are rounded, independent amounts
 * per currency, not FX equivalents (PRD §9.2): ₦50,000 rather than ₦76,500.
 */
export function presetAmounts(currency: string): readonly number[] {
  if (nearDollar(currency)) return BASE_PRESETS;
  const cached = presetCache.get(currency);
  if (cached) return cached;
  const ceiling = MAX_MINOR / scale(currency);
  const out: number[] = [];
  for (const usd of BASE_PRESETS) {
    let v = niceRound(usd * perUsd(currency));
    while (out.length && v <= out[out.length - 1]) v = niceAbove(v);
    // Stripe charges at most 8 digits of minor units (₦999,999.99): larger suggestions are left out.
    if (v <= ceiling) out.push(v);
  }
  // If the cap removed some, add smaller nice amounts below the first, so there are still six.
  let below = out[0] ?? niceRound(ceiling);
  if (!out.length && below <= ceiling) out.push(below);
  while (out.length < BASE_PRESETS.length && below > 1) {
    below = niceBelow(below);
    out.unshift(below);
  }
  presetCache.set(currency, out);
  return out;
}

const presetCache = new Map<string, readonly number[]>();

export function isPresetAmount(currency: string, amount: number | null): boolean {
  return amount !== null && presetAmounts(currency).includes(amount);
}

export type AmountLimits = { min: number; max: number };

/**
 * The custom amount limits in a currency. The admin sets them in dollars;
 * other currencies get a rounded equivalent, kept within what Stripe can charge.
 */
export function limitsFor(currency: string, usd: AmountLimits): AmountLimits {
  const ceiling = Math.floor(MAX_MINOR / scale(currency));
  if (nearDollar(currency)) return { min: usd.min, max: Math.min(usd.max, ceiling) };
  const r = perUsd(currency);
  return { min: Math.max(1, niceRound(usd.min * r)), max: Math.min(niceRound(usd.max * r), ceiling) };
}
