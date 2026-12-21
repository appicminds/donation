import type { CollectionConfig } from "payload";
import { projectPath } from "@/lib/initiatives";
import {
  galleryField,
  initiativeSlugOf,
  legacyAccess,
  legacyHooks,
  legacyVersions,
  photoField,
  slugField,
  sortOrderField,
  stageField,
} from "../legacy/shared";
import { breakpoints, previewUrl } from "../preview";

async function pathOf(req: Parameters<typeof initiativeSlugOf>[0], data: Record<string, unknown> | undefined) {
  const initiative = await initiativeSlugOf(req, data?.initiative);
  if (!initiative) return "/initiatives";
  return typeof data?.slug === "string" && data.slug
    ? projectPath(initiative, data.slug)
    : `/initiatives/${initiative}`;
}

/** Projects under an initiative: any number each, grouped as upcoming, ongoing and completed. */
export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Project", plural: "Projects" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "initiative", "stage", "location", "_status", "updatedAt"],
    group: "Charitable work",
    description: "Each project belongs to one initiative and has its own page under it.",
    livePreview: {
      url: async ({ data, req }) => previewUrl(await pathOf(req, data)),
      breakpoints,
      openByDefault: true,
    },
    preview: async (doc, { req }) => previewUrl(await pathOf(req, doc)),
  },
  versions: legacyVersions,
  access: legacyAccess,
  fields: [
    { name: "title", type: "text", required: true, label: "Project name" },
    {
      name: "initiative",
      type: "relationship",
      relationTo: "initiatives",
      required: true,
      index: true,
      admin: { position: "sidebar" },
    },
    slugField("title"),
    stageField,
    {
      name: "location",
      type: "text",
      admin: { position: "sidebar", description: "Optional: town, region or country." },
    },
    sortOrderField,
    {
      name: "summary",
      type: "textarea",
      required: true,
      maxLength: 260,
      admin: { description: "One or two sentences for the project card." },
    },
    {
      name: "description",
      type: "textarea",
      label: "Full description",
      admin: { description: "Shown on the project’s page. Leave a blank line between paragraphs.", rows: 10 },
    },
    photoField,
    galleryField,
  ],
  hooks: legacyHooks,
};
