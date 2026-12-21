import { APIError, type CollectionConfig, type Field, type PayloadRequest } from "payload";
import { SLUG_MAX, STAGES, STAGE_LABELS, isSlug, slugify } from "@/lib/initiatives";
import { auditCollectionChange, auditCollectionDelete } from "../audit";
import { isAutosave } from "../preview";
import { revalidateCms } from "../revalidate";
import { hasRole, isSuperAdmin } from "../roles";
import { checkPublish } from "../rules";

/**
 * Building blocks shared by initiatives, projects, updates and impact
 * reports: the same drafts, publishing rule, audit trail and cache refresh as
 * the page copy, so staff learn one way of working.
 */

export const legacyAccess: CollectionConfig["access"] = {
  read: ({ req }) => hasRole(req.user, "editor", "publisher"),
  readVersions: ({ req }) => hasRole(req.user, "editor", "publisher"),
  create: ({ req }) => hasRole(req.user, "editor", "publisher"),
  update: ({ req }) => hasRole(req.user, "editor", "publisher"),
  delete: ({ req }) => isSuperAdmin(req.user),
};

export const legacyVersions: CollectionConfig["versions"] = {
  drafts: { autosave: { interval: 1000 } },
  maxPerDoc: 50,
};

export const legacyHooks: CollectionConfig["hooks"] = {
  beforeChange: [
    ({ data, req, context }) => {
      // Trusted server code (the content migration) publishes without a signed-in user.
      if (context?.system === true && !req.user) return data;
      const error = checkPublish(req.user, data._status);
      if (error) throw new APIError(error, 403);
      return data;
    },
  ],
  afterChange: [
    (args) => (isAutosave(args.req) ? args.doc : auditCollectionChange(args)),
    ({ req }) => {
      if (!isAutosave(req)) revalidateCms();
    },
  ],
  afterDelete: [auditCollectionDelete, () => revalidateCms()],
};

/** The web address part, filled in from `from` when left empty. */
export function slugField(from: string): Field {
  return {
    name: "slug",
    type: "text",
    label: "Web address",
    required: true,
    unique: true,
    index: true,
    maxLength: SLUG_MAX,
    validate: (value: unknown) =>
      isSlug(value) ? true : "Use lowercase letters, numbers and single hyphens only (for example comfort-cares).",
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === "string" && value.trim()) return slugify(value);
          const source = data?.[from];
          return typeof source === "string" ? slugify(source) : value;
        },
      ],
    },
    admin: {
      position: "sidebar",
      description: "Filled in from the name if left empty. Changing it breaks links people have already shared.",
    },
  };
}

export const stageField: Field = {
  name: "stage",
  type: "select",
  required: true,
  defaultValue: "ongoing",
  options: STAGES.map((value) => ({ label: STAGE_LABELS[value], value })),
  admin: { position: "sidebar", description: "Upcoming, ongoing or completed. Shown as a badge." },
};

export const sortOrderField: Field = {
  name: "sortOrder",
  type: "number",
  label: "Order",
  defaultValue: 0,
  admin: { position: "sidebar", description: "Lower numbers come first." },
};

export const photoField: Field = {
  name: "photo",
  type: "upload",
  relationTo: "media",
  label: "Main photograph",
  admin: {
    description:
      "Shown only once the image itself is approved with rights confirmed. Until then a plain placeholder shows.",
  },
};

export const galleryField: Field = {
  name: "gallery",
  type: "array",
  label: "More photographs",
  maxRows: 24,
  labels: { singular: "Photograph", plural: "Photographs" },
  admin: { description: "Optional. Only approved images with confirmed rights are shown." },
  fields: [{ name: "image", type: "upload", relationTo: "media", required: true }],
};

/** The slug of the initiative a project, update or report belongs to (for its preview link). */
export async function initiativeSlugOf(req: PayloadRequest, value: unknown): Promise<string | null> {
  if (value && typeof value === "object" && "slug" in value) return String((value as { slug: unknown }).slug);
  if (typeof value !== "number" && typeof value !== "string") return null;
  try {
    const doc = await req.payload.findByID({
      collection: "initiatives",
      id: value,
      draft: true,
      depth: 0,
      overrideAccess: true,
      req,
    });
    return doc.slug ?? null;
  } catch {
    return null;
  }
}
