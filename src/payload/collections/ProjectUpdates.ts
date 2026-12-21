import type { CollectionConfig, Where } from "payload";
import { initiativeSlugOf, legacyAccess, legacyHooks, legacyVersions, photoField } from "../legacy/shared";
import { breakpoints, previewUrl } from "../preview";

async function pathOf(req: Parameters<typeof initiativeSlugOf>[0], data: Record<string, unknown> | undefined) {
  const initiative = await initiativeSlugOf(req, data?.initiative);
  return initiative ? `/initiatives/${initiative}` : "/initiatives";
}

/** News from the field, shown on the initiative page (and the project page when linked to one). */
export const ProjectUpdates: CollectionConfig = {
  slug: "project-updates",
  labels: { singular: "Update", plural: "Updates" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "initiative", "project", "date", "_status"],
    group: "Charitable work",
    description: "Progress news for an initiative or one of its projects. Newest first on the site.",
    livePreview: {
      url: async ({ data, req }) => previewUrl(await pathOf(req, data)),
      breakpoints,
      openByDefault: true,
    },
    preview: async (doc, { req }) => previewUrl(await pathOf(req, doc)),
  },
  defaultSort: "-date",
  versions: legacyVersions,
  access: legacyAccess,
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "date",
      type: "date",
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: "sidebar", date: { pickerAppearance: "dayOnly", displayFormat: "d MMM yyyy" } },
    },
    {
      name: "initiative",
      type: "relationship",
      relationTo: "initiatives",
      required: true,
      index: true,
      admin: { position: "sidebar" },
    },
    {
      name: "project",
      type: "relationship",
      relationTo: "projects",
      index: true,
      admin: { position: "sidebar", description: "Optional: the project this update is about." },
      filterOptions: ({ data }): Where | true =>
        data?.initiative ? { initiative: { equals: data.initiative } } : true,
    },
    {
      name: "body",
      type: "textarea",
      required: true,
      label: "Update",
      admin: { description: "Leave a blank line between paragraphs.", rows: 8 },
    },
    photoField,
  ],
  hooks: legacyHooks,
};
