import type { Payload } from "payload";
import type Stripe from "stripe";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Payment } from "@/payload-types";

const api = {
  invoicePayments: { list: vi.fn() },
  paymentIntents: { retrieve: vi.fn() },
  subscriptions: { retrieve: vi.fn(), cancel: vi.fn() },
};
vi.mock("./stripe", () => ({ stripe: () => api, acceptsLivemode: () => true }));

const { handleStripeEvent } = await import("./webhook");
const { cancelSubscription, runningContributions } = await import("./recurring");

type Row = Record<string, unknown> & { id: number };

/** Just enough of Payload for the webhook: equality lookups, and unique event and payment intent ids. */
function memoryPayload(payments: Row[]) {
  const tables: Record<string, Row[]> = { payments, "payment-events": [], donors: [] };
  const mails: { to: string; text: string }[] = [];
  const match = (where: Record<string, { equals?: unknown }>) => (r: Row) =>
    Object.entries(where ?? {}).every(([k, c]) => r[k] === c.equals);
  const unique: Record<string, string> = { payments: "stripePaymentIntentId", "payment-events": "stripeEventId" };
  const payload = {
    find: async ({ collection, where }: never) => ({
      docs: structuredClone(tables[collection].filter(match(where)).reverse()),
    }),
    create: async ({ collection, data }: { collection: string; data: Row }) => {
      const key = unique[collection];
      if (key && tables[collection].some((r) => r[key] === data[key])) throw { code: "23505" };
      const row = { ...data, id: tables[collection].length + 1 };
      tables[collection].push(row);
      return structuredClone(row);
    },
    update: async ({ collection, id, where, data }: never) => {
      const rows = tables[collection].filter(id ? (r) => r.id === id : match(where));
      rows.forEach((r) => Object.assign(r, data));
      return structuredClone(rows[0]);
    },
    delete: async ({ collection, where }: never) => {
      tables[collection] = tables[collection].filter((r) => !match(where)(r));
    },
    findGlobal: async () => ({ taxStatement: "TAX NOTE" }),
    sendEmail: async (m: { to: string; text: string }) => void mails.push(m),
    logger: { error: vi.fn() },
  };
  return { payload: payload as unknown as Payload, tables, mails };
}

const first = (): Row => ({
  id: 1,
  receiptRef: "CK-AAAA-AAAA",
  accessToken: "first",
  status: "succeeded",
  amountMinor: 5000,
  currency: "GBP",
  frequency: "monthly",
  purpose: "continue_legacy",
  stripeSubscriptionId: "sub_1",
  stripePaymentIntentId: "pi_first",
  donorEmail: "ama@example.test",
  donorName: "Ama",
  showName: true,
  memorialNote: "Said once.",
});

const event = (id: string, type: string, pi = "pi_renewal") =>
  ({
    id,
    type,
    livemode: false,
    data: { object: { id: pi, amount: 5000, currency: "gbp", livemode: false } },
  }) as unknown as Stripe.Event;

const invoiceFor = (subscription: string) => ({
  data: [{ invoice: { id: "in_2", parent: { subscription_details: { subscription } } } }],
});

beforeEach(() => {
  vi.resetAllMocks();
  api.paymentIntents.retrieve.mockResolvedValue({ latest_charge: null });
});

describe("recurring renewals", () => {
  it("records a renewal as its own payment, with its own receipt, once", async () => {
    api.invoicePayments.list.mockResolvedValue(invoiceFor("sub_1"));
    const { payload, tables, mails } = memoryPayload([first()]);

    expect(await handleStripeEvent(payload, event("evt_1", "payment_intent.succeeded"))).toBe(
      "requires_payment → succeeded",
    );
    expect(await handleStripeEvent(payload, event("evt_1", "payment_intent.succeeded"))).toBe("duplicate");
    expect(await handleStripeEvent(payload, event("evt_2", "payment_intent.processing"))).toBe("no change (succeeded)");

    expect(tables.payments).toHaveLength(2);
    const renewed = tables.payments[1];
    expect(renewed).toMatchObject({
      status: "succeeded",
      amountMinor: 5000,
      currency: "GBP",
      frequency: "monthly",
      stripeSubscriptionId: "sub_1",
      stripePaymentIntentId: "pi_renewal",
      donorEmail: "ama@example.test",
      showName: true,
    });
    expect(renewed.receiptRef).not.toBe("CK-AAAA-AAAA");
    expect(renewed.accessToken).not.toBe("first");
    expect(renewed.memorialNote).toBeUndefined();
    expect(mails).toHaveLength(1);
    expect(mails[0].text).toContain("Given for: Continue Her Legacy");
    expect(mails[0].text).toContain("TAX NOTE");
    expect(mails[0].text).toContain("repeats every month until you cancel it");
  });

  it("keeps a failed renewal, then marks it paid when Stripe's retry succeeds", async () => {
    api.invoicePayments.list.mockResolvedValue(invoiceFor("sub_1"));
    const { payload, tables, mails } = memoryPayload([first()]);
    await handleStripeEvent(payload, event("evt_1", "payment_intent.payment_failed"));
    expect(tables.payments[1].status).toBe("failed");
    expect(mails).toHaveLength(0);
    await handleStripeEvent(payload, event("evt_2", "payment_intent.succeeded"));
    expect(tables.payments).toHaveLength(2);
    expect(tables.payments[1].status).toBe("succeeded");
  });

  it("ignores payments that are not ours", async () => {
    const { payload, tables } = memoryPayload([first()]);
    api.invoicePayments.list.mockResolvedValue({ data: [] });
    expect(await handleStripeEvent(payload, event("evt_1", "payment_intent.succeeded"))).toBe(
      "unmatched payment intent",
    );
    api.invoicePayments.list.mockResolvedValue(invoiceFor("sub_someone_else"));
    expect(await handleStripeEvent(payload, event("evt_2", "payment_intent.succeeded"))).toBe(
      "unmatched payment intent",
    );
    expect(tables.payments).toHaveLength(1);
  });

  it("forgets the event if Stripe cannot be asked, so its retry is processed", async () => {
    const { payload, tables } = memoryPayload([first()]);
    api.invoicePayments.list.mockRejectedValueOnce(new Error("network"));
    await expect(handleStripeEvent(payload, event("evt_1", "payment_intent.succeeded"))).rejects.toThrow("network");
    expect(tables["payment-events"]).toHaveLength(0);
  });
});

describe("a contributor's recurring contributions", () => {
  it("lists each running subscription once, and says when one could not be read", async () => {
    api.subscriptions.retrieve.mockImplementation(async (id: string) => {
      if (id === "sub_down") throw new Error("network");
      return {
        status: id === "sub_1" ? "active" : "canceled",
        items: { data: [{ current_period_end: 1_800_000_000 }] },
      };
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const rows = [first(), { ...first(), id: 2 }, { ...first(), id: 3, stripeSubscriptionId: "sub_old" }];
    const all = [...rows, { ...first(), id: 4, stripeSubscriptionId: "sub_down" }] as unknown as Payment[];
    const { items, incomplete } = await runningContributions(all);
    expect(items).toEqual([
      {
        subscriptionId: "sub_1",
        frequency: "monthly",
        amountMinor: 5000,
        currency: "GBP",
        nextChargeAt: new Date(1_800_000_000_000).toISOString(),
      },
    ]);
    expect(incomplete).toBe(true);
  });

  it("cancels a running subscription, and treats a stopped one as done", async () => {
    api.subscriptions.retrieve.mockResolvedValueOnce({ status: "active" });
    await cancelSubscription("sub_1");
    expect(api.subscriptions.cancel).toHaveBeenCalledExactlyOnceWith("sub_1");
    api.subscriptions.retrieve.mockResolvedValueOnce({ status: "canceled" });
    await cancelSubscription("sub_1");
    expect(api.subscriptions.cancel).toHaveBeenCalledTimes(1);
  });
});
