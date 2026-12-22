import "server-only";
import { cacheLife } from "next/cache";
import { DEFAULT_CURRENCY, SUPPORTED_CURRENCIES, type Currency } from "@/lib/money";
import { stripe, stripeConfigured } from "./stripe";

/**
 * The currencies Stripe accepts for the fund's account: Stripe's own list for
 * the account's country (country_specs.supported_payment_currencies), limited
 * to the ones this site knows how to display. Without Stripe keys, or if
 * Stripe cannot be reached, the full built-in list is used; Stripe still
 * re-checks the currency when a payment starts.
 */
export async function getStripeCurrencies(): Promise<readonly Currency[]> {
  "use cache";
  if (!stripeConfigured()) {
    cacheLife("hours");
    return SUPPORTED_CURRENCIES;
  }
  try {
    const account = await stripe().accounts.retrieveCurrent();
    const spec = await stripe().countrySpecs.retrieve(account.country ?? "US");
    const fromStripe = new Set(spec.supported_payment_currencies.map((c) => c.toUpperCase()));
    const list = SUPPORTED_CURRENCIES.filter((c) => fromStripe.has(c));
    cacheLife("days");
    return list.length ? (list.includes(DEFAULT_CURRENCY) ? list : [DEFAULT_CURRENCY, ...list]) : [DEFAULT_CURRENCY];
  } catch (error) {
    console.error("[currencies] Could not read Stripe's currency list", error);
    cacheLife("minutes");
    return SUPPORTED_CURRENCIES;
  }
}
