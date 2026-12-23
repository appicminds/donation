"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getSiteSettings, getSupportableInitiative, hasDatabase, payloadClient } from "@/lib/cms";
import { isRecurring, parseFrequency, type Frequency } from "@/lib/frequency";
import { currencyName, type Currency } from "@/lib/money";
import { DEFAULT_PURPOSE, parsePurpose, type Purpose } from "@/lib/purpose";
import { clientIp, hashIp } from "@/lib/submissions/antiabuse";
import { missingDisclosures } from "@/payload/rules";
import { createSubscription } from "./recurring";
import {
  isCurrencyRefusal,
  newAccessToken,
  newReceiptRef,
  tokensMatch,
  validateHonorAmount,
  type PaymentStatus,
} from "./rules";
import { stripe, stripeConfigured } from "./stripe";

export type StartHonorInput = {
  currency: string;
  amount: string;
  /** One time when missing. */
  frequency?: string;
  /** Honor Her Memory when missing. */
  purpose?: string;
  name?: string;
  email: string;
  note?: string;
  showName?: boolean;
  /** Generated once per checkout attempt in the browser; makes retries safe. */
  idempotencyKey: string;
  /** Slug from "Support this initiative": recorded as the donor's preferred initiative. */
  initiative?: string;
};

export type StartHonorResult =
  | {
      ok: true;
      clientSecret: string;
      receiptRef: string;
      token: string;
      amountMinor: number;
      currency: Currency;
      frequency: Frequency;
      purpose: Purpose;
    }
  | { ok: false; message: string; errors?: Record<string, string>; duplicate?: true };

const UNAVAILABLE = "Online contributions are not open yet. Thank you for your patience and kindness.";
const DUPLICATE =
  "This payment may already have been submitted. Please check your confirmation email before trying again.";
const RATE = 10; // checkout attempts per hour per visitor

const details = z.object({
  name: z.string().trim().max(120, "Please keep your name under 120 characters.").optional(),
  email: z.string().trim().max(254).email("Please enter a valid email address for your receipt."),
  note: z.string().trim().max(500, "Please keep your note under 500 characters.").optional(),
  idempotencyKey: z.string().uuid(),
});

/**
 * Create (or safely resume) a payment (PRD §9.3 steps 6–7). The server
 * validates the amount, currency, limits and launch configuration, records
 * the payment, and creates the Stripe PaymentIntent with an idempotency key.
 * Nothing here marks a payment as paid; only the signed webhook does.
 */
export async function startHonor(input: StartHonorInput): Promise<StartHonorResult> {
  const settings = await getSiteSettings();
  if (
    !hasDatabase() ||
    !stripeConfigured() ||
    !settings.flags.paymentsEnabled ||
    missingDisclosures(settings.disclosures).length
  ) {
    return { ok: false, message: UNAVAILABLE };
  }

  const amount = validateHonorAmount(input.currency, input.amount, settings.currencies, settings.customAmount);
  const parsed = details.safeParse({
    name: input.name || undefined,
    email: input.email,
    note: input.note || undefined,
    idempotencyKey: input.idempotencyKey,
  });
  const errors: Record<string, string> = {};
  if (!amount.ok) errors[amount.field] = amount.message;
  if (!parsed.success) for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
  const frequency = parseFrequency(input.frequency ?? "one_time", settings.flags.recurringEnabled);
  if (!frequency) errors.frequency = "Please choose one of the available options for how often to give.";
  if (!amount.ok || !parsed.success || !frequency)
    return { ok: false, message: "Please check the highlighted details.", errors };

  // Anything unknown is the default: a purpose never stops a payment.
  const purpose = parsePurpose(input.purpose) ?? DEFAULT_PURPOSE;

  const payload = await payloadClient();
  const ipHash = hashIp(clientIp(await headers()));

  // Same attempt resubmitted (double click, network retry): resume it, never create a second payment.
  const { docs: prior } = await payload.find({
    collection: "payments",
    where: { idempotencyKey: { equals: parsed.data.idempotencyKey } },
    overrideAccess: true,
    limit: 1,
    depth: 0,
    showHiddenFields: true,
  });
  if (prior[0]) {
    const p = prior[0];
    if (
      p.amountMinor !== amount.amountMinor ||
      p.currency !== amount.currency ||
      (p.frequency ?? "one_time") !== frequency ||
      (p.purpose ?? DEFAULT_PURPOSE) !== purpose ||
      !p.stripePaymentIntentId
    ) {
      return { ok: false, message: DUPLICATE, duplicate: true };
    }
    const pi = await stripe().paymentIntents.retrieve(p.stripePaymentIntentId);
    if (
      !pi.client_secret ||
      !["requires_payment_method", "requires_confirmation", "requires_action"].includes(pi.status)
    ) {
      return { ok: false, message: DUPLICATE, duplicate: true };
    }
    return {
      ok: true,
      clientSecret: pi.client_secret,
      receiptRef: p.receiptRef,
      token: p.accessToken,
      amountMinor: p.amountMinor,
      currency: p.currency,
      frequency,
      purpose,
    };
  }

  const recent = await payload.count({
    collection: "payments",
    overrideAccess: true,
    where: {
      and: [
        { ipHash: { equals: ipHash } },
        { createdAt: { greater_than: new Date(Date.now() - 3600_000).toISOString() } },
      ],
    },
  });
  if (recent.totalDocs >= RATE) {
    return {
      ok: false,
      message: "There have been several payment attempts from this connection. Please try again later.",
    };
  }

  // Only an initiative visitors can see is recorded; anything else is ignored.
  const preferred = await getSupportableInitiative(input.initiative);
  const receiptRef = newReceiptRef();
  const token = newAccessToken();
  const payment = await payload.create({
    collection: "payments",
    overrideAccess: true,
    data: {
      receiptRef,
      accessToken: token,
      idempotencyKey: parsed.data.idempotencyKey,
      ipHash,
      status: "created",
      amountMinor: amount.amountMinor,
      currency: amount.currency,
      frequency,
      purpose,
      donorEmail: parsed.data.email.toLowerCase(),
      donorName: parsed.data.name,
      showName: Boolean(input.showName),
      memorialNote: parsed.data.note,
      preferredInitiative: preferred?.name,
      refundedMinor: 0,
    },
  });

  const metadata = {
    paymentId: String(payment.id),
    receiptRef,
    purpose,
    ...(preferred ? { preferredInitiative: preferred.slug } : {}),
  };
  try {
    if (isRecurring(frequency)) {
      const sub = await createSubscription({
        amountMinor: amount.amountMinor,
        currency: amount.currency,
        frequency,
        email: parsed.data.email.toLowerCase(),
        name: parsed.data.name,
        metadata,
        idempotencyKey: parsed.data.idempotencyKey,
      });
      await payload.update({
        collection: "payments",
        id: payment.id,
        overrideAccess: true,
        data: {
          stripePaymentIntentId: sub.paymentIntentId,
          stripeSubscriptionId: sub.subscriptionId,
          status: "requires_payment",
          livemode: sub.livemode,
        },
      });
      return {
        ok: true,
        clientSecret: sub.clientSecret,
        receiptRef,
        token,
        amountMinor: amount.amountMinor,
        currency: amount.currency,
        frequency,
        purpose,
      };
    }
    const pi = await stripe().paymentIntents.create(
      {
        amount: amount.amountMinor,
        currency: amount.currency.toLowerCase(),
        automatic_payment_methods: { enabled: true },
        description: "Honoring the memory of Comfort Kwaw",
        metadata,
      },
      { idempotencyKey: `pi:${parsed.data.idempotencyKey}` },
    );
    await payload.update({
      collection: "payments",
      id: payment.id,
      overrideAccess: true,
      data: { stripePaymentIntentId: pi.id, status: "requires_payment", livemode: pi.livemode },
    });
    return {
      ok: true,
      clientSecret: pi.client_secret!,
      receiptRef,
      token,
      amountMinor: amount.amountMinor,
      currency: amount.currency,
      frequency,
      purpose,
    };
  } catch (error) {
    console.error("[startHonor] Stripe error", error);
    await payload.update({
      collection: "payments",
      id: payment.id,
      overrideAccess: true,
      data: { status: "failed", failureMessage: "Payment could not be started." },
    });
    if (isCurrencyRefusal(error)) {
      return {
        ok: false,
        message: `We can't take online payments in ${currencyName(amount.currency)} (${amount.currency}) yet. Nothing has been charged. Please go back and choose another currency.`,
      };
    }
    return { ok: false, message: "We could not start your payment. Please try again in a moment." };
  }
}

export type HonorStatus = {
  receiptRef: string;
  status: PaymentStatus;
  amountMinor: number;
  currency: Currency;
  frequency: Frequency;
  purpose: Purpose | null;
  refundedMinor: number;
  createdAt: string;
  succeededAt: string | null;
  displayName: string;
};

/**
 * Status for the confirmation and receipt pages. It requires both the
 * reference and the secret token, so nobody can look up other people's
 * payments. Exposes no email, card or processor details.
 */
export async function getHonorStatus(receiptRef: string, token: string): Promise<HonorStatus | null> {
  if (!hasDatabase() || !/^CK-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(receiptRef)) return null;
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "payments",
    where: { receiptRef: { equals: receiptRef } },
    overrideAccess: true,
    limit: 1,
    depth: 0,
    showHiddenFields: true,
  });
  const p = docs[0];
  if (!p || !tokensMatch(p.accessToken, token)) return null;
  return {
    receiptRef: p.receiptRef,
    status: p.status,
    amountMinor: p.amountMinor,
    currency: p.currency as Currency,
    frequency: p.frequency ?? "one_time",
    purpose: p.purpose ?? null,
    refundedMinor: p.refundedMinor ?? 0,
    createdAt: p.createdAt,
    succeededAt: p.succeededAt ?? null,
    displayName: p.showName && p.donorName ? p.donorName : "Anonymous",
  };
}
