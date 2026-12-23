import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import { home as homeFallback, impactStats as statsFallback, legacyPage as legacyFallback } from "@/content/copy";
import { flags as flagFallback } from "@/content/flags";
import { galleryPhotos as galleryFallback, type GalleryPhoto } from "@/content/gallery";
import { sampleMemories, showSampleMemories } from "@/content/sampleMemories";
import { site } from "@/content/site";
import { localFileSrc } from "@/lib/files";
import { CUSTOM_AMOUNT_LIMITS } from "@/lib/honor";
import { DEFAULT_CURRENCY, OFFERED_CURRENCIES, type Currency } from "@/lib/money";
import { getStripeCurrencies } from "@/lib/payments/currencies";
import { isSlug, paragraphs, type Stage } from "@/lib/initiatives";
import type { Where } from "payload";
import type { Document, ImpactReport, Initiative, Media, Project, ProjectUpdate } from "@/payload-types";

/**
 * Public-site reads from the CMS. Each read is cached and tagged `cms`, and
 * CMS hooks expire the tag on change. Without a configured database (or if it
 * is unreachable) the site falls back to the PRD-sourced static content, so it
 * never breaks.
 */

const CMS_TAG = "cms";
export const hasDatabase = () => Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET);

export async function payloadClient() {
  const [{ getPayload }, { default: config }] = await Promise.all([import("payload"), import("@payload-config")]);
  return getPayload({ config });
}

/** Call only inside a "use cache" function: sets exactly one cache lifetime per run. */
async function withFallback<T>(fallback: T, read: () => Promise<T>): Promise<T> {
  if (!hasDatabase()) {
    // A Docker build has no database: pages are prerendered from the built-in copy
    // (payments closed). Refresh within minutes once the running server can read the
    // CMS, instead of serving that copy for a day after every deploy.
    cacheLife("minutes");
    return fallback;
  }
  try {
    const value = await read();
    cacheLife("hours"); // CMS hooks expire the tag immediately on change anyway
    return value;
  } catch (error) {
    console.error("[cms] falling back to static content:", error);
    cacheLife("minutes"); // retry soon rather than caching the fallback for long
    return fallback;
  }
}

/** Shallow-merge CMS groups over static defaults, ignoring empty values. */
function mergeCopy<T extends Record<string, Record<string, unknown>>>(
  fallback: T,
  cms: Record<string, unknown> | undefined,
): T {
  const out: Record<string, Record<string, unknown>> = {};
  for (const [key, group] of Object.entries(fallback)) {
    const fromCms = (cms?.[key] ?? {}) as Record<string, unknown>;
    out[key] = { ...group };
    for (const [field, value] of Object.entries(fromCms)) {
      if (typeof value === "string" && value.trim()) out[key][field] = value;
    }
  }
  return out as T;
}

export type SiteSettings = {
  flags: { [K in keyof typeof flagFallback]: boolean };
  currencies: readonly Currency[];
  customAmount: { min: number; max: number };
  supportEmail: string | null;
  disclosures: {
    legalRecipient: string | null;
    paymentClassification: string | null;
    purposeDisclosure: string | null;
    taxStatement: string;
    refundPolicy: string | null;
  };
};

const DEFAULT_TAX_STATEMENT =
  "This is a payment confirmation, not a charitable tax receipt unless separately stated by an eligible organization.";

const settingsFallback: SiteSettings = {
  flags: { ...flagFallback },
  currencies: flagFallback.multiCurrencyEnabled ? OFFERED_CURRENCIES : [DEFAULT_CURRENCY],
  customAmount: { ...CUSTOM_AMOUNT_LIMITS },
  supportEmail: site.supportEmail,
  disclosures: {
    legalRecipient: null,
    paymentClassification: null,
    purposeDisclosure: null,
    taxStatement: DEFAULT_TAX_STATEMENT,
    refundPolicy: null,
  },
};

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(CMS_TAG);
  return withFallback(settingsFallback, async () => {
    const payload = await payloadClient();
    const s = await payload.findGlobal({ slug: "site-settings", overrideAccess: true, depth: 0 });
    const stored = Object.fromEntries(
      Object.keys(flagFallback).map((k) => [k, Boolean((s as unknown as Record<string, unknown>)[k])]),
    ) as SiteSettings["flags"];
    // Vercel has no lasting disk: without Blob storage uploads would fail, so keep photo sharing closed.
    const photoStorageMissing = Boolean(process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN);
    const flags = { ...stored, photoSubmissionsEnabled: stored.photoSubmissionsEnabled && !photoStorageMissing };
    return {
      flags,
      currencies: flags.multiCurrencyEnabled ? await getStripeCurrencies() : [DEFAULT_CURRENCY],
      customAmount: { min: s.customAmountMin ?? 1, max: s.customAmountMax ?? CUSTOM_AMOUNT_LIMITS.max },
      supportEmail: s.supportEmail || null,
      disclosures: {
        legalRecipient: s.legalRecipient || null,
        paymentClassification: s.paymentClassification || null,
        purposeDisclosure: s.purposeDisclosure || null,
        taxStatement: s.taxStatement || DEFAULT_TAX_STATEMENT,
        refundPolicy: s.refundPolicy || null,
      },
    };
  });
}

export type HomeCopy = typeof homeFallback;

export async function getHomeCopy(): Promise<HomeCopy> {
  "use cache";
  cacheTag(CMS_TAG);
  return withFallback(homeFallback, async () => {
    const payload = await payloadClient();
    // In Draft Mode (admin preview only) Next skips this cache and we read the latest draft.
    const { isEnabled: draft } = await draftMode();
    const doc = await payload.findGlobal({ slug: "homepage", draft, overrideAccess: true, depth: 0 });
    return mergeCopy(
      homeFallback as unknown as Record<string, Record<string, unknown>>,
      doc as never,
    ) as unknown as HomeCopy;
  });
}

export type LegacyCopy = typeof legacyFallback;

export async function getLegacyCopy(): Promise<LegacyCopy> {
  "use cache";
  cacheTag(CMS_TAG);
  return withFallback(legacyFallback, async () => {
    const payload = await payloadClient();
    const { isEnabled: draft } = await draftMode();
    const doc = await payload.findGlobal({ slug: "legacy-page", draft, overrideAccess: true, depth: 0 });
    return mergeCopy({ page: legacyFallback } as never, { page: doc } as never)["page"] as LegacyCopy;
  });
}

export type PublicMemory = {
  id: string;
  message: string;
  name: string | null;
  relationship: string | null;
  country: string | null;
  photo: { src: string; width: number; height: number; alt: string } | null;
};

/** A memory's photo is shown only if the photo itself passed review. */
function publicPhoto(photo: unknown): PublicMemory["photo"] {
  if (!photo || typeof photo !== "object") return null;
  const p = photo as Media;
  if (p.approvalStatus !== "approved" || !p.rightsConfirmed || !p.alt || !p.url || !p.width || !p.height) return null;
  if (p.origin === "visitor" && !p.visitorConsent) return null;
  const large = p.sizes?.large;
  return {
    src: localFileSrc(large?.url || p.url),
    width: large?.width || p.width,
    height: large?.height || p.height,
    alt: p.alt,
  };
}

/** Approved messages with public-display consent only (PRD §7.6, §11.2). */
export async function getApprovedMemories(limit = 24): Promise<PublicMemory[]> {
  "use cache";
  cacheTag(CMS_TAG);
  const approved = await withFallback<PublicMemory[]>([], async () => {
    const payload = await payloadClient();
    const { docs } = await payload.find({
      collection: "memories",
      overrideAccess: true,
      depth: 1,
      limit,
      sort: "-reviewedAt",
      where: { and: [{ status: { equals: "approved" } }, { publicConsent: { equals: true } }] },
    });
    return docs.map((m) => ({
      id: String(m.id),
      message: m.message,
      name: m.showName ? m.name || null : null,
      relationship: m.showName ? m.relationship || null : null,
      country: m.showName ? m.country || null : null,
      photo: publicPhoto(m.photo),
    }));
  });
  // Placeholder tributes after the real ones, until real tributes come in (not in CI; SHOW_SAMPLE_MEMORIES=0 hides them).
  return showSampleMemories() ? [...approved, ...sampleMemories].slice(0, limit) : approved;
}

export type GallerySections = {
  /** The family's own photographs. The built-in set until the family adds some in the CMS. */
  family: GalleryPhoto[];
  /** Photographs shared by visitors, approved by the family, with the visitor's consent. */
  shared: GalleryPhoto[];
};

/** Gallery photographs (PRD §11.3), split into the family's own and those shared by loved ones. */
export async function getGallerySections(): Promise<GallerySections> {
  "use cache";
  cacheTag(CMS_TAG);
  return withFallback<GallerySections>({ family: galleryFallback, shared: [] }, async () => {
    const payload = await payloadClient();
    const { docs } = await payload.find({
      collection: "media",
      overrideAccess: true,
      depth: 0,
      limit: 300,
      sort: ["sortOrder", "-reviewedAt"],
      where: {
        and: [
          { approvalStatus: { equals: "approved" } },
          { showInGallery: { equals: true } },
          { rightsConfirmed: { equals: true } },
        ],
      },
    });
    const toPhoto = (d: (typeof docs)[number]): GalleryPhoto => ({
      id: String(d.id),
      src: localFileSrc(d.sizes?.large?.url || d.url!),
      width: d.sizes?.large?.width || d.width!,
      height: d.sizes?.large?.height || d.height!,
      alt: d.alt!,
      caption: d.caption || undefined,
    });
    const usable = docs.filter((d) => d.url && d.width && d.height && d.alt);
    const family = usable.filter((d) => d.origin !== "visitor").map(toPhoto);
    const shared = usable.filter((d) => d.origin === "visitor" && d.visitorConsent).map(toPhoto);
    // Until the family adds its own photos in the CMS, keep the built-in
    // (owner-approved) family photographs, whatever visitors share.
    return { family: family.length ? family : galleryFallback, shared };
  });
}

/** All gallery photographs, the family's first (used by the home page). */
export async function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  const { family, shared } = await getGallerySections();
  return [...family, ...shared];
}

export type ImpactStat = { value: string; label: string; note: string };
type Photo = NonNullable<PublicMemory["photo"]>;

export type PublicInitiative = {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  stage: Stage;
  country: string | null;
  summary: string;
  photo: Photo | null;
};
export type PublicProject = {
  id: string;
  slug: string;
  title: string;
  stage: Stage;
  location: string | null;
  summary: string;
  photo: Photo | null;
};
export type PublicUpdate = {
  id: string;
  title: string;
  date: string;
  body: string[];
  photo: Photo | null;
  project: { slug: string; title: string } | null;
};
export type PublicReport = {
  id: string;
  title: string;
  date: string;
  summary: string[];
  highlights: { value: string; label: string }[];
  document: { url: string; title: string; filesize: number | null } | null;
  project: { slug: string; title: string } | null;
};
export type InitiativeDetail = PublicInitiative & {
  description: string[];
  gallery: Photo[];
  projects: PublicProject[];
  updates: PublicUpdate[];
  reports: PublicReport[];
};
export type ProjectDetail = PublicProject & {
  description: string[];
  gallery: Photo[];
  initiative: { slug: string; name: string };
  updates: PublicUpdate[];
  reports: PublicReport[];
};

/** Only figures with a value are shown; labels fall back to the defaults by position. */
export function visibleStats(cms: Partial<ImpactStat>[] | null | undefined): ImpactStat[] {
  const rows = cms?.length ? cms : statsFallback;
  return rows
    .map((row, i) => ({
      value: (row.value ?? "").trim(),
      label: (row.label ?? "").trim() || statsFallback[i]?.label || "",
      note: (row.note ?? "").trim(),
    }))
    .filter((row) => row.value && row.label);
}

const published = { _status: { equals: "published" } } as const;
const BY_ORDER = ["sortOrder", "-createdAt"];

/** A related document is shown to visitors only once it is published itself (drafts show in preview). */
function visibleDoc<T extends { _status?: "draft" | "published" | null }>(value: unknown, draft: boolean): T | null {
  if (!value || typeof value !== "object") return null;
  const doc = value as T;
  return draft || doc._status === "published" ? doc : null;
}

const galleryOf = (rows: { image: unknown }[] | null | undefined) =>
  (rows ?? []).map((r) => publicPhoto(r.image)).filter((p): p is Photo => p !== null);

function toPublicInitiative(doc: Initiative): PublicInitiative {
  return {
    id: String(doc.id),
    slug: doc.slug,
    name: doc.name,
    subtitle: doc.subtitle || null,
    stage: doc.stage,
    country: doc.country || null,
    summary: doc.summary,
    photo: publicPhoto(doc.photo),
  };
}

function toPublicProject(doc: Project): PublicProject {
  return {
    id: String(doc.id),
    slug: doc.slug,
    title: doc.title,
    stage: doc.stage,
    location: doc.location || null,
    summary: doc.summary,
    photo: publicPhoto(doc.photo),
  };
}

function projectRef(value: unknown, draft: boolean) {
  const p = visibleDoc<Project>(value, draft);
  return p ? { slug: p.slug, title: p.title } : null;
}

function toPublicUpdate(doc: ProjectUpdate, draft: boolean): PublicUpdate {
  return {
    id: String(doc.id),
    title: doc.title,
    date: doc.date,
    body: paragraphs(doc.body),
    photo: publicPhoto(doc.photo),
    project: projectRef(doc.project, draft),
  };
}

function toPublicReport(doc: ImpactReport): PublicReport {
  const file = doc.document && typeof doc.document === "object" ? (doc.document as Document) : null;
  return {
    id: String(doc.id),
    title: doc.title,
    date: doc.date,
    summary: paragraphs(doc.summary),
    highlights: (doc.highlights ?? []).map((h) => ({ value: h.value, label: h.label })),
    // Only a document approved for public download, served through Payload's access-checked file route.
    document:
      file?.approvedForPublic && file.url
        ? { url: localFileSrc(file.url), title: file.title, filesize: file.filesize ?? null }
        : null,
    project: projectRef(doc.project, false),
  };
}

/**
 * Whether the charitable-work pages show. Visitors see them only when the
 * launch flag is on; an editor's preview (Draft Mode) always does, marked as
 * preview-only while the flag is off.
 */
async function impactAccess() {
  const [{ flags }, { isEnabled: draft }] = await Promise.all([getSiteSettings(), draftMode()]);
  return { visible: flags.impactSectionEnabled || draft, previewOnly: !flags.impactSectionEnabled, draft };
}

/**
 * "Her Legacy in Action": figures and initiatives. In Draft Mode (admin
 * preview) drafts are read, so editors see their changes before publishing.
 */
export async function getImpact(limit?: number): Promise<{ stats: ImpactStat[]; initiatives: PublicInitiative[] }> {
  "use cache";
  cacheTag(CMS_TAG);
  return withFallback({ stats: [], initiatives: [] }, async () => {
    const payload = await payloadClient();
    const { isEnabled: draft } = await draftMode();
    const [home, { docs }] = await Promise.all([
      payload.findGlobal({ slug: "homepage", draft, overrideAccess: true, depth: 0 }),
      payload.find({
        collection: "initiatives",
        draft,
        overrideAccess: true,
        depth: 1,
        limit: limit ?? 100,
        sort: BY_ORDER,
        // Published only for visitors; in preview the latest draft of each.
        where: draft ? undefined : published,
      }),
    ]);
    return {
      stats: visibleStats(home.impact?.stats as Partial<ImpactStat>[] | undefined),
      initiatives: docs.map(toPublicInitiative),
    };
  });
}

/** The homepage section and the /initiatives listing. */
export async function getImpactView(limit?: number) {
  "use cache";
  cacheTag(CMS_TAG);
  const access = await impactAccess();
  if (!access.visible) return { visible: false as const };
  const { stats, initiatives } = await getImpact(limit);
  return { visible: true as const, previewOnly: access.previewOnly, stats, initiatives };
}

async function findInitiative(slug: string, draft: boolean) {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: "initiatives",
    draft,
    overrideAccess: true,
    depth: 1,
    limit: 1,
    where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, published] },
  });
  return { payload, initiative: docs[0] ?? null };
}

async function findUpdatesAndReports(
  payload: Awaited<ReturnType<typeof payloadClient>>,
  draft: boolean,
  scope: { initiative: string | number } | { project: string | number },
) {
  const field = "project" in scope ? "project" : "initiative";
  const id = "project" in scope ? scope.project : scope.initiative;
  const where = draft ? { [field]: { equals: id } } : { and: [{ [field]: { equals: id } }, published] };
  const [updates, reports] = await Promise.all([
    payload.find({
      collection: "project-updates",
      draft,
      overrideAccess: true,
      depth: 1,
      limit: 50,
      sort: "-date",
      where,
    }),
    payload.find({
      collection: "impact-reports",
      draft,
      overrideAccess: true,
      depth: 1,
      limit: 50,
      sort: "-date",
      where,
    }),
  ]);
  return {
    updates: updates.docs.map((u) => toPublicUpdate(u, draft)),
    reports: reports.docs.map((r) => ({ ...toPublicReport(r), project: projectRef(r.project, draft) })),
  };
}

/** One initiative's page: its projects, updates and impact reports. */
export async function getInitiativeView(slug: string) {
  "use cache";
  cacheTag(CMS_TAG);
  const access = await impactAccess();
  if (!access.visible || !isSlug(slug)) return { visible: false as const };
  const initiative = await withFallback<InitiativeDetail | null>(null, async () => {
    const { payload, initiative: doc } = await findInitiative(slug, access.draft);
    if (!doc) return null;
    const [projects, related] = await Promise.all([
      payload.find({
        collection: "projects",
        draft: access.draft,
        overrideAccess: true,
        depth: 1,
        limit: 200,
        sort: BY_ORDER,
        where: access.draft
          ? { initiative: { equals: doc.id } }
          : { and: [{ initiative: { equals: doc.id } }, published] },
      }),
      findUpdatesAndReports(payload, access.draft, { initiative: doc.id }),
    ]);
    return {
      ...toPublicInitiative(doc),
      description: paragraphs(doc.description),
      gallery: galleryOf(doc.gallery),
      projects: projects.docs.map(toPublicProject),
      ...related,
    };
  });
  return { visible: true as const, previewOnly: access.previewOnly, initiative };
}

/** One project's page, found only under its own initiative. */
export async function getProjectView(initiativeSlug: string, projectSlug: string) {
  "use cache";
  cacheTag(CMS_TAG);
  const access = await impactAccess();
  if (!access.visible || !isSlug(initiativeSlug) || !isSlug(projectSlug)) return { visible: false as const };
  const project = await withFallback<ProjectDetail | null>(null, async () => {
    const { payload, initiative } = await findInitiative(initiativeSlug, access.draft);
    if (!initiative) return null;
    const match: Where[] = [{ slug: { equals: projectSlug } }, { initiative: { equals: initiative.id } }];
    const { docs } = await payload.find({
      collection: "projects",
      draft: access.draft,
      overrideAccess: true,
      depth: 1,
      limit: 1,
      where: { and: access.draft ? match : [...match, published] },
    });
    const doc = docs[0];
    if (!doc) return null;
    const related = await findUpdatesAndReports(payload, access.draft, { project: doc.id });
    return {
      ...toPublicProject(doc),
      description: paragraphs(doc.description),
      gallery: galleryOf(doc.gallery),
      initiative: { slug: initiative.slug, name: initiative.name },
      ...related,
    };
  });
  return { visible: true as const, previewOnly: access.previewOnly, project };
}

/**
 * The initiative a donor chose with "Support this initiative", if it is one
 * visitors can see. Anything else is ignored rather than recorded.
 */
export async function getSupportableInitiative(slug: string | null | undefined) {
  "use cache";
  cacheTag(CMS_TAG);
  if (!isSlug(slug)) return null;
  const { flags } = await getSiteSettings();
  if (!flags.impactSectionEnabled) return null;
  return withFallback<{ slug: string; name: string } | null>(null, async () => {
    const { initiative } = await findInitiative(slug, false);
    return initiative ? { slug: initiative.slug, name: initiative.name } : null;
  });
}
