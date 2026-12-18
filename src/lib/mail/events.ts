import "server-only";
import type { Payload } from "payload";
import type { MailMessage } from "@/payload-types";
import { isUniqueViolation } from "@/lib/payments/webhook";
import { processInbound, type ReceivedEvent } from "./inbound";
import { nextMailStatus } from "./routing";

/** A verified Resend webhook event (only the parts we use). */
export type MailWebhookEvent = {
  type: string;
  created_at: string;
  data: Record<string, unknown> & { email_id?: string; message_id?: string };
};

type Status = MailMessage["status"];

const STATUS_FOR: Record<string, Status> = {
  "email.sent": "sent",
  "email.delivered": "delivered",
  "email.delivery_delayed": "delayed",
  "email.bounced": "bounced",
  "email.complained": "complained",
  "email.failed": "failed",
  "email.suppressed": "failed",
};

function detailOf(event: MailWebhookEvent): string | null {
  const d = event.data as Record<string, { message?: string; reason?: string } | undefined>;
  return d.bounce?.message ?? d.failed?.reason ?? d.suppressed?.message ?? null;
}

/**
 * Applies one Resend event. Each webhook delivery (svix-id) is recorded once; a
 * redelivery is acknowledged and ignored. On failure the record is removed so
 * Resend's retry processes it again.
 */
export async function handleMailEvent(payload: Payload, webhookId: string, event: MailWebhookEvent): Promise<string> {
  const emailId = typeof event.data.email_id === "string" ? event.data.email_id : null;
  let record: { id: number };
  try {
    record = await payload.create({
      collection: "mail-events",
      overrideAccess: true,
      data: { webhookId, type: event.type, resendEmailId: emailId, outcome: "received" },
    });
  } catch (error) {
    if (isUniqueViolation(error)) return "duplicate";
    throw error;
  }

  try {
    let outcome = "ignored: event type not used";
    if (event.type === "email.received") {
      outcome = await processInbound(payload, event.data as unknown as ReceivedEvent);
    } else if (emailId && (STATUS_FOR[event.type] || event.type === "email.opened")) {
      outcome = await applyStatus(payload, emailId, event);
    }
    await payload.update({ collection: "mail-events", id: record.id, overrideAccess: true, data: { outcome } });
    return outcome;
  } catch (error) {
    await payload.delete({ collection: "mail-events", id: record.id, overrideAccess: true }).catch(() => {});
    throw error;
  }
}

async function applyStatus(payload: Payload, emailId: string, event: MailWebhookEvent): Promise<string> {
  const found = await payload.find({
    collection: "mail-messages",
    overrideAccess: true,
    depth: 0,
    limit: 5,
    where: { and: [{ resendEmailId: { equals: emailId } }, { direction: { equals: "out" } }] },
  });
  if (!found.docs.length) return "unmatched email id";
  for (const m of found.docs) {
    const data: Partial<MailMessage> = {};
    const incoming = STATUS_FOR[event.type];
    if (incoming) {
      const next = nextMailStatus(m.status, incoming);
      if (next !== m.status) {
        data.status = next;
        data.statusDetail = detailOf(event);
      }
    }
    if (event.type === "email.opened" && !m.openedAt) data.openedAt = event.created_at;
    // Resend may assign its own Message-ID; keep the real one so replies thread correctly.
    const mid = event.data.message_id;
    if (event.type === "email.sent" && typeof mid === "string" && mid.includes("@") && mid !== m.messageIdHeader) {
      const normalized = mid.startsWith("<") ? mid : `<${mid}>`;
      if (normalized !== m.messageIdHeader) data.messageIdHeader = normalized;
    }
    if (Object.keys(data).length) {
      await payload.update({ collection: "mail-messages", id: m.id, overrideAccess: true, data });
    }
  }
  return `status ${event.type}`;
}
