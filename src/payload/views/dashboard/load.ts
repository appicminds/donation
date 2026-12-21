import type { CollectionSlug, PayloadRequest, Where } from "payload";
import { loadFinance } from "@/lib/finance/load";
import { getSiteSettings, type SiteSettings } from "@/lib/cms";
import { stripeTestMode } from "@/lib/payments/stripe";
import { isVerifiedFinance } from "../../endpoints/financeExport";

export type AttentionItem = { key: string; label: string; count: number; href: string; done: string };
export type DraftPage = { label: string; href: string };
export type ActivityRow = { id: string | number; who: string; what: string; when: string };
export type FinanceSnapshot = {
  monthLabel: string;
  byCurrency: { currency: "USD" | "GBP"; netMinor: number; count: number }[];
};

export type DashboardData = {
  name: string;
  attention: AttentionItem[];
  drafts: DraftPage[] | null;
  flags: SiteSettings["flags"];
  stripeMode: "test" | "live" | "none";
  finance: FinanceSnapshot | null;
  activity: ActivityRow[] | null;
};

/** Run a read with the user's own permissions; anything they may not see comes back as null. */
async function asUser<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch {
    return null;
  }
}

const listUrl = (collection: string, field: string, value: string) =>
  `/admin/collections/${collection}?${new URLSearchParams({ [`where[${field}][equals]`]: value })}`;

/** Work queues, each counted with the signed-in user's access (TOTP wrapper included). */
const QUEUES: { key: string; collection: CollectionSlug; where: Where; label: string; href: string; done: string }[] = [
  {
    key: "memories",
    collection: "memories",
    where: { status: { equals: "pending" } },
    label: "Messages waiting for review",
    href: listUrl("memories", "status", "pending"),
    done: "No messages waiting",
  },
  {
    key: "photos",
    collection: "media",
    where: { approvalStatus: { equals: "pending" } },
    label: "Photos waiting for review",
    href: listUrl("media", "approvalStatus", "pending"),
    done: "No photos waiting",
  },
  {
    key: "contact",
    collection: "contact-messages",
    where: { status: { equals: "new" } },
    label: "New contact messages",
    href: listUrl("contact-messages", "status", "new"),
    done: "Inbox is clear",
  },
];

const PAGES = [
  { slug: "homepage", label: "Homepage" },
  { slug: "legacy-page", label: "Her Eternal Legacy page" },
] as const;

export function describeEntity(entity: string): string {
  const [kind, slug] = entity.includes(":") ? entity.split(":") : ["collection", entity];
  const nice = slug.replace(/-/g, " ");
  return kind === "global" ? `${nice} (page or settings)` : nice;
}

export async function loadDashboard(req: PayloadRequest): Promise<DashboardData> {
  const { payload, user } = req;

  const attention = (
    await Promise.all(
      QUEUES.map(async ({ collection, where, ...item }) => {
        const result = await asUser(() => payload.count({ collection, where, req, overrideAccess: false }));
        return result ? { ...item, count: result.totalDocs } : null;
      }),
    )
  ).filter((x): x is AttentionItem => x !== null);

  // A page whose latest version is a draft has changes that are not live yet.
  const pageStates = await Promise.all(
    PAGES.map(async (p) => {
      const doc = await asUser(() =>
        payload.findGlobal({ slug: p.slug, draft: true, req, overrideAccess: false, depth: 0 }),
      );
      return doc ? { ...p, draft: (doc as { _status?: string })._status === "draft" } : null;
    }),
  );
  const visiblePages = pageStates.filter((p) => p !== null);
  const drafts = visiblePages.length
    ? visiblePages.filter((p) => p.draft).map((p) => ({ label: p.label, href: `/admin/globals/${p.slug}` }))
    : null;

  const finance = (await isVerifiedFinance(req)) ? await financeSnapshot(req) : null;

  const audit = await asUser(() =>
    payload.find({ collection: "audit-logs", sort: "-createdAt", limit: 6, depth: 0, req, overrideAccess: false }),
  );
  const activity = audit
    ? audit.docs.map((d) => ({
        id: d.id,
        who: d.actorLabel || "System",
        what: `${d.action} · ${describeEntity(d.entity)}`,
        when: d.createdAt,
      }))
    : null;

  const settings = await getSiteSettings();
  const key = process.env.STRIPE_SECRET_KEY;

  return {
    name: (user as { name?: string | null } | null)?.name || user?.email || "",
    attention,
    drafts,
    flags: settings.flags,
    stripeMode: !key ? "none" : stripeTestMode() ? "test" : "live",
    finance,
    activity,
  };
}

async function financeSnapshot(req: PayloadRequest): Promise<FinanceSnapshot> {
  const today = new Date().toISOString().slice(0, 10);
  const { summary } = await loadFinance(req.payload, { from: `${today.slice(0, 8)}01`, to: today });
  return {
    monthLabel: new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }),
    byCurrency: (["USD", "GBP"] as const).map((currency) => ({
      currency,
      netMinor: summary.byCurrency[currency].netOfRefundsMinor,
      count: summary.byCurrency[currency].successfulCount,
    })),
  };
}
