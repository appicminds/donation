import { hasDatabase, payloadClient } from "@/lib/cms";
import { handleMailEvent, type MailWebhookEvent } from "@/lib/mail/events";
import { resendClient } from "@/lib/mail/resend";

/**
 * Resend webhook: received mail and delivery status for /webmail.
 * Only correctly signed events are accepted (Svix signature with a timestamp,
 * so old deliveries cannot be replayed). Duplicate deliveries are idempotent,
 * and a 500 makes Resend retry later.
 */
export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const resend = resendClient();
  if (!secret || !resend || !hasDatabase()) {
    return Response.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signature = request.headers.get("svix-signature");
  if (!id || !timestamp || !signature) return Response.json({ error: "Missing signature" }, { status: 400 });

  const body = await request.text();
  let event: MailWebhookEvent;
  try {
    event = resend.webhooks.verify({
      payload: body,
      headers: { id, timestamp, signature },
      webhookSecret: secret,
    }) as unknown as MailWebhookEvent;
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const outcome = await handleMailEvent(await payloadClient(), id, event);
    return Response.json({ received: true, outcome });
  } catch (error) {
    console.error("[mail webhook] processing failed", id, event.type, error);
    return Response.json({ error: "Processing failed" }, { status: 500 });
  }
}
