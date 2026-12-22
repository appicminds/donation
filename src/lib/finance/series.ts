import { chargeCurrencies, COLLECTED, type ChargeCurrency, type PaymentRow } from "./report";

export type SeriesBucket = { key: string; label: string; valueMinor: number };
export type CurrencySeries = { unit: "day" | "month"; buckets: SeriesBucket[] };

const DAY_MS = 86_400_000;
/** Ranges up to this many days are drawn per day; longer ones per month. */
const MAX_DAILY = 62;

const dayKey = (d: Date) => d.toISOString().slice(0, 10);
const monthKey = (d: Date) => d.toISOString().slice(0, 7);

/**
 * Net honored (less refunds) over time, one series per charge currency, for
 * the finance charts. Buckets by creation date (UTC) to match the report's
 * date filter. Currencies are never combined.
 */
export function seriesByCurrency(
  rows: Pick<PaymentRow, "status" | "currency" | "amountMinor" | "refundedMinor" | "createdAt">[],
  range: { from?: string; to?: string },
  now = new Date(),
): Record<ChargeCurrency, CurrencySeries> {
  const collected = rows.filter((r) => COLLECTED.has(r.status));
  const earliest = collected.reduce<string | undefined>(
    (min, r) => (!min || r.createdAt < min ? r.createdAt.slice(0, 10) : min),
    undefined,
  );
  const start = new Date(`${range.from ?? earliest ?? dayKey(now)}T00:00:00.000Z`);
  const end = new Date(`${range.to ?? dayKey(now)}T00:00:00.000Z`);
  if (end < start) end.setTime(start.getTime());

  const unit = (end.getTime() - start.getTime()) / DAY_MS + 1 <= MAX_DAILY ? "day" : "month";
  const keys: SeriesBucket[] = [];
  if (unit === "day") {
    for (let t = start.getTime(); t <= end.getTime(); t += DAY_MS) {
      const d = new Date(t);
      keys.push({
        key: dayKey(d),
        label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
        valueMinor: 0,
      });
    }
  } else {
    const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
    while (d <= end) {
      keys.push({
        key: monthKey(d),
        label: d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }),
        valueMinor: 0,
      });
      d.setUTCMonth(d.getUTCMonth() + 1);
    }
  }

  const out = {} as Record<ChargeCurrency, CurrencySeries>;
  for (const currency of chargeCurrencies(collected)) {
    const buckets = keys.map((k) => ({ ...k }));
    const index = new Map(buckets.map((b, i) => [b.key, i]));
    for (const r of collected) {
      if (r.currency !== currency) continue;
      const key = unit === "day" ? r.createdAt.slice(0, 10) : r.createdAt.slice(0, 7);
      const i = index.get(key);
      if (i !== undefined) buckets[i].valueMinor += r.amountMinor - (r.refundedMinor ?? 0);
    }
    out[currency] = { unit, buckets };
  }
  return out;
}
