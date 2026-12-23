/** How often a contribution repeats. Shared by the pickers, the checkout, the ledger and emails. */
export const FREQUENCIES = ["one_time", "monthly", "quarterly", "yearly"] as const;
export type Frequency = (typeof FREQUENCIES)[number];
export type RecurringFrequency = Exclude<Frequency, "one_time">;

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  one_time: "One time",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
};

/** "One-time contribution", "Monthly contribution"… */
export const frequencyNoun = (f: Frequency) => `${f === "one_time" ? "One-time" : FREQUENCY_LABEL[f]} contribution`;

/** "every month", "every 3 months", "every year". */
export const FREQUENCY_EVERY: Record<RecurringFrequency, string> = {
  monthly: "every month",
  quarterly: "every 3 months",
  yearly: "every year",
};

/** The Stripe price interval. Stripe has no "quarter", so it is three months. */
export const STRIPE_INTERVAL: Record<RecurringFrequency, { interval: "month" | "year"; interval_count: number }> = {
  monthly: { interval: "month", interval_count: 1 },
  quarterly: { interval: "month", interval_count: 3 },
  yearly: { interval: "year", interval_count: 1 },
};

export const isRecurring = (f: Frequency | null | undefined): f is RecurringFrequency => Boolean(f) && f !== "one_time";

/** A frequency from a URL or form. Null means unknown, or recurring while that is switched off. */
export function parseFrequency(raw: unknown, recurringEnabled: boolean): Frequency | null {
  const f = FREQUENCIES.find((x) => x === raw);
  if (!f || (f !== "one_time" && !recurringEnabled)) return null;
  return f;
}
