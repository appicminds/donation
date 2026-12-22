import "server-only";
import { headers } from "next/headers";
import { currencyForCountry, type Currency } from "@/lib/currencies";

/**
 * The visitor's country from the request: Vercel's edge sets
 * x-vercel-ip-country from the IP address (Cloudflare uses cf-ipcountry).
 * The IP itself is never stored. Null in local development.
 */
export async function visitorCountry(): Promise<string | null> {
  const h = await headers();
  const code = (h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : null;
}

/** The currency of the visitor's country, if the fund offers it; the visitor can still change it. */
export async function visitorCurrency(enabled: readonly Currency[]): Promise<Currency | null> {
  return currencyForCountry(await visitorCountry(), enabled);
}
