import type { Payload } from "payload";
import type Stripe from "stripe";
import type { Payment } from "@/payload-types";
import { isRecurring, STRIPE_INTERVAL, type RecurringFrequency } from "@/lib/frequency";
import { newAccessToken, newReceiptRef } from "./rules";
import { stripe } from "./stripe";

/**
 * Recurring contributions (PRD §9.5) as Stripe subscriptions. Stripe holds the
 * schedule and is the only source of truth for it; the ledger records each
 * charge as its own payment, linked by stripeSubscriptionId.
 */

const PRODUCT_ID = "comfort-kwaw-recurring";

/** One product for all recurring contributions, created the first time it is needed. */
async function recurringProduct(): Promise<string> {
  try {
    return (await stripe().products.retrieve(PRODUCT_ID)).id;
  } catch (error) {
    if ((error as { code?: string }).code !== "resource_missing") throw error;
  }
  try {
    await stripe().products.create({ id: PRODUCT_ID, name: "Honoring the memory of Comfort Kwaw" });
  } catch (error) {
    // Two first contributions at once: the other one created it.
    if ((error as { code?: string }).code !== "resource_already_exists") throw error;
  }
  return PRODUCT_ID;
}

const idOf = (v: string | { id: string } | null | undefined) => (v && typeof v === "object" ? v.id : (v ?? null));

/**
 * Start a subscription whose first payment waits for the contributor's card
 * (default_incomplete). Nothing is charged until they pay; if they never do,
 * Stripe expires it after about a day.
 */
export async function createSubscription(opts: {
  amountMinor: number;
  currency: string;
  frequency: RecurringFrequency;
  email: string;
  name?: string;
  metadata: Record<string, string>;
  idempotencyKey: string;
}): Promise<{ subscriptionId: string; paymentIntentId: string; clientSecret: string; livemode: boolean }> {
  const product = await recurringProduct();
  const customer = await stripe().customers.create(
    { email: opts.email, name: opts.name, metadata: opts.metadata },
    { idempotencyKey: `cus:${opts.idempotencyKey}` },
  );
  const sub = await stripe().subscriptions.create(
    {
      customer: customer.id,
      items: [
        {
          price_data: {
            currency: opts.currency.toLowerCase(),
            product,
            unit_amount: opts.amountMinor,
            recurring: STRIPE_INTERVAL[opts.frequency],
          },
        },
      ],
      payment_behavior: "default_incomplete",
      payment_settings: { save_default_payment_method: "on_subscription" },
      description: "Honoring the memory of Comfort Kwaw",
      metadata: opts.metadata,
      expand: ["latest_invoice.confirmation_secret", "latest_invoice.payments"],
    },
    { idempotencyKey: `sub:${opts.idempotencyKey}` },
  );
  const invoice = sub.latest_invoice as Stripe.Invoice | null;
  const clientSecret = invoice?.confirmation_secret?.client_secret;
  const paymentIntentId = idOf(invoice?.payments?.data[0]?.payment.payment_intent);
  if (!clientSecret || !paymentIntentId) throw new Error(`Subscription ${sub.id} has no first payment to confirm`);
  return { subscriptionId: sub.id, paymentIntentId, clientSecret, livemode: sub.livemode };
}

/**
 * The ledger entry for a renewal: Stripe charges it on its own, so the first
 * we hear is the webhook. It is matched to the subscription through its
 * invoice and copies the contributor's details from their latest payment.
 * Null when the payment is not one of our renewals.
 */
export async function recordRenewal(payload: Payload, pi: Stripe.PaymentIntent): Promise<Payment | null> {
  const { data } = await stripe().invoicePayments.list({
    payment: { type: "payment_intent", payment_intent: pi.id },
    expand: ["data.invoice"],
    limit: 1,
  });
  const invoice = data[0]?.invoice;
  if (!invoice || typeof invoice === "string" || !("parent" in invoice)) return null;
  const subscriptionId = idOf(invoice.parent?.subscription_details?.subscription);
  if (!subscriptionId) return null;

  const { docs } = await payload.find({
    collection: "payments",
    where: { stripeSubscriptionId: { equals: subscriptionId } },
    overrideAccess: true,
    sort: "-createdAt",
    limit: 1,
    depth: 0,
    showHiddenFields: true,
  });
  const previous = docs[0];
  if (!previous) return null;

  return payload.create({
    collection: "payments",
    overrideAccess: true,
    showHiddenFields: true,
    data: {
      receiptRef: newReceiptRef(),
      accessToken: newAccessToken(),
      status: "requires_payment",
      amountMinor: pi.amount,
      currency: pi.currency.toUpperCase(),
      frequency: previous.frequency,
      purpose: previous.purpose,
      stripeSubscriptionId: subscriptionId,
      stripePaymentIntentId: pi.id,
      livemode: pi.livemode,
      donorEmail: previous.donorEmail,
      donorName: previous.donorName,
      showName: previous.showName,
      preferredInitiative: previous.preferredInitiative,
      refundedMinor: 0,
    },
  });
}

export type RecurringContribution = {
  subscriptionId: string;
  frequency: RecurringFrequency;
  amountMinor: number;
  currency: string;
  /** Null while Stripe is still retrying a failed charge. */
  nextChargeAt: string | null;
};

const RUNNING = new Set(["active", "past_due", "unpaid", "trialing", "paused"]);

/** A contributor's running subscriptions, from their own payments and Stripe's live status. */
export async function runningContributions(
  payments: readonly Payment[],
): Promise<{ items: RecurringContribution[]; incomplete: boolean }> {
  const bySub = new Map<string, Payment>();
  for (const p of payments) {
    if (p.stripeSubscriptionId && isRecurring(p.frequency) && !bySub.has(p.stripeSubscriptionId)) {
      bySub.set(p.stripeSubscriptionId, p);
    }
  }
  let incomplete = false;
  const found = await Promise.all(
    [...bySub].map(async ([id, p]): Promise<RecurringContribution | null> => {
      try {
        const sub = await stripe().subscriptions.retrieve(id);
        if (!RUNNING.has(sub.status)) return null;
        const end = sub.items.data[0]?.current_period_end;
        return {
          subscriptionId: id,
          frequency: p.frequency as RecurringFrequency,
          amountMinor: p.amountMinor,
          currency: p.currency,
          nextChargeAt: sub.status === "active" && end ? new Date(end * 1000).toISOString() : null,
        };
      } catch (error) {
        console.error("[recurring] Could not read a subscription", error);
        incomplete = true;
        return null;
      }
    }),
  );
  return { items: found.filter((x) => x !== null), incomplete };
}

/** Stop future charges now. Already stopped counts as done. */
export async function cancelSubscription(subscriptionId: string): Promise<void> {
  const sub = await stripe().subscriptions.retrieve(subscriptionId);
  if (sub.status === "canceled" || sub.status === "incomplete_expired") return;
  await stripe().subscriptions.cancel(subscriptionId);
}
