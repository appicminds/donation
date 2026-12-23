import type { Payload } from "payload";
import { formatMoney } from "@/lib/money";
import { layout, send } from "@/lib/submissions/emails";
import { FREQUENCY_EVERY, isRecurring, type RecurringFrequency } from "@/lib/frequency";
import { PURPOSE_LABEL } from "@/lib/purpose";
import type { Payment } from "@/payload-types";
import { paymentLinks } from "./links";

const TAX_FOOTER =
  "This is a payment confirmation, not a charitable tax receipt unless separately stated by an eligible organization.";

const when = (iso?: string | null) =>
  new Date(iso ?? Date.now()).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }) +
  " UTC";

const receiptButton = (p: Payment) => {
  const links = paymentLinks(p);
  return links ? [{ label: "View or download your receipt", href: links.receipt }] : [];
};
const accountButton = (p: Payment) => {
  const links = paymentLinks(p);
  return links ? [{ label: "Sign in to your contributor account", href: links.account }] : [];
};
const statusButton = (p: Payment) => {
  const links = paymentLinks(p);
  return links ? [{ label: "View your payment status", href: links.confirmation }] : [];
};

/** PRD §10.3: "Thank You for Honoring Comfort Kwaw", with amount, currency, date and receipt number. */
export async function sendReceiptEmail(payload: Payload, p: Payment) {
  if (!p.donorEmail) return;
  const settings = await payload.findGlobal({ slug: "site-settings", overrideAccess: true, depth: 0 });
  const amount = formatMoney({ amountMinor: p.amountMinor, currency: p.currency });
  await send(
    payload,
    p.donorEmail,
    "Thank You for Honoring Comfort Kwaw",
    layout("Thank you for honoring Comfort", [
      "Thank you for honoring the memory of Comfort Kwaw. Your kindness and love mean so much to our family.",
      `Amount: ${amount} ${p.currency}`,
      ...(isRecurring(p.frequency)
        ? [
            `This contribution repeats ${FREQUENCY_EVERY[p.frequency]} until you cancel it. You can cancel at any time in your contributor account.`,
          ]
        : []),
      `Date: ${when(p.succeededAt)}`,
      ...(p.purpose ? [`Given for: ${PURPOSE_LABEL[p.purpose]}`] : []),
      `Receipt number: ${p.receiptRef}`,
      ...receiptButton(p),
      "Your contributor account is ready. Sign in with this email address to see all your payments and receipts. We will email you a code to confirm it's you, and you can add a password if you like.",
      ...accountButton(p),
      `Tax information: ${settings.taxStatement || TAX_FOOTER}`,
    ]),
  );
}

/** PRD §9.7, §10.3: refund confirmation with amount, currency, receipt number and timing. */
export async function sendRefundEmail(payload: Payload, p: Payment, amountMinor: number) {
  if (!p.donorEmail) return;
  const amount = formatMoney({ amountMinor, currency: p.currency });
  await send(
    payload,
    p.donorEmail,
    "Your refund has been initiated",
    layout("Your refund has been initiated", [
      `A refund of ${amount} ${p.currency} has been initiated for receipt ${p.receiptRef}. The time it takes to appear depends on your payment provider.`,
      ...statusButton(p),
    ]),
  );
}

/** Confirms that a recurring contribution has stopped. */
export async function sendRecurringCanceledEmail(
  payload: Payload,
  p: Pick<Payment, "donorEmail" | "amountMinor" | "currency">,
  frequency: RecurringFrequency,
) {
  if (!p.donorEmail) return;
  const amount = formatMoney({ amountMinor: p.amountMinor, currency: p.currency });
  await send(
    payload,
    p.donorEmail,
    "Your recurring contribution has been canceled",
    layout("Your recurring contribution has been canceled", [
      `Your contribution of ${amount} ${p.currency} ${FREQUENCY_EVERY[frequency]} has been canceled. You will not be charged again.`,
      "Thank you for honoring the memory of Comfort Kwaw. Your earlier receipts remain in your contributor account.",
    ]),
  );
}
