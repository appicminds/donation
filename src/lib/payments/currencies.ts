import "server-only";
import { cacheLife } from "next/cache";
import { DEFAULT_CURRENCY, OFFERED_CURRENCIES, type Currency } from "@/lib/money";
import { stripe, stripeConfigured } from "./stripe";

/**
 * The currencies the fund offers (OFFERED_CURRENCIES), less any that Stripe
 * does not accept for the account's country
 * (country_specs.supported_payment_currencies). Without Stripe keys, or if
 * Stripe cannot be reached, all the offered ones are used; Stripe still
 * re-checks the currency when a payment starts.
 */
export async function getStripeCurrencies(): Promise<readonly Currency[]> {
  "use cache";
  if (!stripeConfigured()) {
    cacheLife("hours");
    return OFFERED_CURRENCIES;
  }
  try {
    const account = await stripe().accounts.retrieveCurrent();
    const spec = await stripe().countrySpecs.retrieve(account.country ?? "US");
    const fromStripe = new Set(spec.supported_payment_currencies.map((c) => c.toUpperCase()));
    const list = OFFERED_CURRENCIES.filter((c) => fromStripe.has(c));
    cacheLife("days");
    return list.length ? list : [DEFAULT_CURRENCY];
  } catch (error) {
    console.error("[currencies] Could not read Stripe's currency list", error);
    cacheLife("minutes");
    return OFFERED_CURRENCIES;
  }
}
