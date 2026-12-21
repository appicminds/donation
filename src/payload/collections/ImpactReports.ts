import type { CollectionConfig, Where } from "payload";
import { initiativeSlugOf, legacyAccess, legacyHooks, legacyVersions } from "../legacy/shared";
import { breakpoints, previewUrl } from "../preview";

async function pathOf(req: Parameters<typeof initiativeSlugOf>[0], data: Record<string, unknown> | undefined) {
  const initiative = await initiativeSlugOf(req, data?.initiative);
  return initiative ? `/initiatives/${initiative}` : "/initiatives";
}

/** What an initiative or project achieved over a period, with optional key figures and a PDF. */
export const ImpactReports: CollectionConfig = {
  slug: "impact-reports",
  labels: { singular: "Impact report", plural: "Impact reports" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "initiative", "project", "date", "_status"],
    group: "Charitable work",
    description: "Verified results only. Figures need the same checks as anything else published by the Fund.",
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
    { name: "title", type: "text", required: true, admin: { description: "For example “2027 annual report”." } },
    {
      name: "date",
      type: "date",
      required: true,
      label: "Report date",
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
      admin: { position: "sidebar", description: "Optional: the project this report covers." },
      filterOptions: ({ data }): Where | true =>
        data?.initiative ? { initiative: { equals: data.initiative } } : true,
    },
    {
      name: "summary",
      type: "textarea",
      required: true,
      admin: { description: "What was delivered and for whom. Leave a blank line between paragraphs.", rows: 6 },
    },
    {
      name: "highlights",
      type: "array",
      label: "Key figures",
      maxRows: 6,
      labels: { singular: "Figure", plural: "Figures" },
      fields: [
        { name: "value", type: "text", required: true, admin: { description: "For example “120”." } },
        { name: "label", type: "text", required: true, admin: { description: "For example “Families supported”." } },
      ],
    },
    {
      name: "document",
      type: "upload",
      relationTo: "documents",
      label: "Full report (PDF)",
      admin: { description: "Optional. Visitors can download it only once it is approved for public download." },
    },
  ],
  hooks: legacyHooks,
};
