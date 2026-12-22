import { getSiteSettings } from "@/lib/cms";
import { visitorCurrency } from "@/lib/geo";

/**
 * The visitor's own currency, from the country their request comes from,
 * for the homepage gift card (the page itself is static). Never cached: the
 * answer depends on who asks. Stores nothing.
 */
export async function GET() {
  const settings = await getSiteSettings();
  const currency = await visitorCurrency(settings.currencies);
  return Response.json({ currency }, { headers: { "cache-control": "private, no-store" } });
}
