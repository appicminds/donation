import type { CollectionSlug, PayloadRequest, Where } from "payload";

export type NotificationTone = "info" | "warning" | "danger";

/** One thing that needs a person's attention, counted with their own access. */
export type AdminNotification = {
  key: string;
  title: string;
  detail: string;
  href: string;
  count: number;
  /** ISO time of the newest item, so the bell can tell what is new since it was last read. */
  latestAt: string;
  tone: NotificationTone;
  icon: "message" | "image" | "mail" | "alert" | "wallet";
};

const listUrl = (collection: string, where: Record<string, string>) =>
  `/admin/collections/${collection}?${new URLSearchParams(where)}`;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

type Source = {
  key: string;
  collection: CollectionSlug;
  where: () => Where;
  href: string;
  tone: NotificationTone;
  icon: AdminNotification["icon"];
  title: (n: number) => string;
  detail: string;
};

const weekAgo = () => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

/**
 * The bell's sources. Each is read with the signed-in person's own access
 * (TOTP wrapper included), so people only hear about work they can act on:
 * a finance-only user never sees moderation, and an editor never sees payments.
 */
const SOURCES: Source[] = [
  {
    key: "disputes",
    collection: "payments",
    where: () => ({ status: { equals: "disputed" } }),
    href: listUrl("payments", { "where[status][equals]": "disputed" }),
    tone: "danger",
    icon: "alert",
    title: (n) => plural(n, "disputed payment", "disputed payments"),
    detail: "A donor's bank is questioning a charge. Respond in Stripe before the deadline.",
  },
  {
    key: "failed",
    collection: "payments",
    where: (): Where => ({ and: [{ status: { equals: "failed" } }, { createdAt: { greater_than: weekAgo() } }] }),
    href: listUrl("payments", { "where[status][equals]": "failed" }),
    tone: "warning",
    icon: "wallet",
    title: (n) => plural(n, "failed payment this week", "failed payments this week"),
    detail: "The donor was told their card didn't go through. No money was taken.",
  },
  {
    key: "memories",
    collection: "memories",
    where: () => ({ status: { equals: "pending" } }),
    href: listUrl("memories", { "where[status][equals]": "pending" }),
    tone: "info",
    icon: "message",
    title: (n) => plural(n, "message waiting for review", "messages waiting for review"),
    detail: "Approve them to show them on the site, or decline them.",
  },
  {
    key: "photos",
    collection: "media",
    where: () => ({ approvalStatus: { equals: "pending" } }),
    href: listUrl("media", { "where[approvalStatus][equals]": "pending" }),
    tone: "info",
    icon: "image",
    title: (n) => plural(n, "photo waiting for review", "photos waiting for review"),
    detail: "Sent in by visitors. Nothing shows on the site until you approve it.",
  },
  {
    key: "contact",
    collection: "contact-messages",
    where: () => ({ status: { equals: "new" } }),
    href: listUrl("contact-messages", { "where[status][equals]": "new" }),
    tone: "info",
    icon: "mail",
    title: (n) => plural(n, "new contact message", "new contact messages"),
    detail: "From the contact form. Reply by email, then mark them as handled.",
  },
];

export async function loadNotifications(req: PayloadRequest): Promise<AdminNotification[]> {
  if (!req.user) return [];
  const found = await Promise.all(
    SOURCES.map(async ({ collection, where, title, ...source }) => {
      try {
        const result = await req.payload.find({
          collection,
          where: where(),
          sort: "-createdAt",
          limit: 1,
          depth: 0,
          pagination: true,
          req,
          overrideAccess: false,
        });
        if (!result.totalDocs) return null;
        const newest = result.docs[0] as { createdAt?: string } | undefined;
        return {
          ...source,
          title: title(result.totalDocs),
          count: result.totalDocs,
          latestAt: newest?.createdAt ?? new Date(0).toISOString(),
        } satisfies AdminNotification;
      } catch {
        // No access (or no TOTP yet): this person doesn't hear about it.
        return null;
      }
    }),
  );
  return found.filter((n): n is AdminNotification => n !== null);
}
