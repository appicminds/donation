import type { CollectionConfig } from "payload";
import { initiativePath } from "@/lib/initiatives";
import {
  galleryField,
  legacyAccess,
  legacyHooks,
  legacyVersions,
  photoField,
  slugField,
  sortOrderField,
  stageField,
} from "../legacy/shared";
import { breakpoints, previewUrl } from "../preview";

const pathOf = (data: Record<string, unknown> | undefined) =>
  typeof data?.slug === "string" && data.slug ? initiativePath(data.slug) : "/initiatives";

/**
 * The Fund's charitable initiatives (Comfort Cares, Comfort Healing, …). Each
 * has its own page with projects, updates and impact reports, and the first
 * three by order show as cards in "Her Legacy in Action" on the homepage.
 * Staff can add any number; nothing shows to visitors until the impact
 * section is approved in Site settings.
 */
export const Initiatives: CollectionConfig = {
  slug: "initiatives",
  labels: { singular: "Initiative", plural: "Initiatives" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "stage", "country", "sortOrder", "_status", "updatedAt"],
    group: "Charitable work",
    description:
      "Each initiative has its own page. The first three by order show on the homepage. Describe only real, verified work.",
    livePreview: { url: ({ data }) => previewUrl(pathOf(data)), breakpoints, openByDefault: true },
    preview: (doc) => previewUrl(pathOf(doc)),
  },
  versions: legacyVersions,
  access: legacyAccess,
  fields: [
    { name: "name", type: "text", required: true, label: "Initiative name" },
    {
      name: "subtitle",
      type: "text",
      admin: { description: "Optional second name, shown under the title (for example “The Gift of Healing”)." },
    },
    slugField("name"),
    stageField,
    {
      name: "country",
      type: "text",
      label: "Where",
      admin: { position: "sidebar", description: "Optional: country or region served." },
    },
    sortOrderField,
    {
      name: "summary",
      type: "textarea",
      required: true,
      maxLength: 260,
      admin: { description: "One or two sentences for the card: who it supports and what it provides." },
    },
    {
      name: "description",
      type: "textarea",
      label: "Full description",
      admin: {
        description: "Shown on the initiative’s own page. Leave a blank line between paragraphs.",
        rows: 10,
      },
    },
    photoField,
    galleryField,
  ],
  hooks: legacyHooks,
};
