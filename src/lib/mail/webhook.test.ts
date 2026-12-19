import { createHmac } from "node:crypto";
import { Resend } from "resend";
import { describe, expect, it } from "vitest";

// The webhook route verifies with the SDK; this pins down the signing scheme it expects.
const secret = `whsec_${Buffer.from("test-secret-0123456789").toString("base64")}`;
function sign(id: string, ts: string, body: string) {
  const key = Buffer.from(secret.slice(6), "base64");
  return `v1,${createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest("base64")}`;
}

describe("Resend webhook verification", () => {
  const resend = new Resend("re_test_dummy");
  const body = JSON.stringify({
    type: "email.delivered",
    created_at: "2026-12-10T00:00:00Z",
    data: { email_id: "e1" },
  });
  const id = "msg_1";

  it("accepts a correctly signed, fresh event", () => {
    const ts = String(Math.floor(Date.now() / 1000));
    const event = resend.webhooks.verify({
      payload: body,
      headers: { id, timestamp: ts, signature: sign(id, ts, body) },
      webhookSecret: secret,
    });
    expect(event.type).toBe("email.delivered");
  });

  it("refuses a tampered body or an old timestamp", () => {
    const ts = String(Math.floor(Date.now() / 1000));
    expect(() =>
      resend.webhooks.verify({
        payload: body.replace("e1", "e2"),
        headers: { id, timestamp: ts, signature: sign(id, ts, body) },
        webhookSecret: secret,
      }),
    ).toThrow();
    const old = String(Math.floor(Date.now() / 1000) - 3600);
    expect(() =>
      resend.webhooks.verify({
        payload: body,
        headers: { id, timestamp: old, signature: sign(id, old, body) },
        webhookSecret: secret,
      }),
    ).toThrow();
  });
});
