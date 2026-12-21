import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";
import { slugify } from "../lib/initiatives";

/**
 * Content, not schema: the Fund's seven charitable initiatives as supplied by
 * the client (21 Dec 2026). Added only to a database that has no initiatives
 * yet, so it never duplicates or overwrites staff edits. Visitors see none of
 * this until "Impact section approved" is switched on in Site settings.
 *
 * All seven start as published and "Ongoing"; staff change the stage, add
 * photographs, full descriptions and projects in the admin.
 */
const INITIATIVES = [
  {
    name: "Comfort Cares",
    summary:
      "Providing financial assistance to individuals and families struggling with medical and hospital expenses, ensuring that financial hardship does not prevent access to essential healthcare.",
  },
  {
    name: "Comfort Healing",
    subtitle: "The Gift of Healing",
    summary:
      "Supporting essential medical treatments, surgeries and life-saving healthcare, restoring hope and dignity to individuals facing serious medical challenges.",
  },
  {
    name: "Comfort Beyond Borders",
    subtitle: "Hope Beyond Borders",
    summary:
      "Assisting patients who require specialised medical treatment overseas, including medical transportation, accommodation and access to international healthcare facilities.",
  },
  {
    name: "Comfort Embrace",
    subtitle: "A Mother’s Embrace",
    summary:
      "Caring for orphans and vulnerable children by providing food, shelter, clothing, healthcare, emotional support and opportunities for a brighter future.",
  },
  {
    name: "Comfort Hope",
    subtitle: "Seeds of Hope",
    summary:
      "Supporting education through scholarships, school fees, educational materials and learning opportunities for disadvantaged children, empowering future generations to achieve their full potential.",
  },
  {
    name: "Comfort Healthcare Legacy",
    summary:
      "Acquiring land for the construction and development of hospitals, emergency care centres, medical facilities and essential healthcare infrastructure to improve access to quality healthcare for underserved communities.",
  },
  {
    name: "Comfort Scholars",
    subtitle: "The Legacy of Knowledge",
    summary:
      "Building libraries, educational centres, learning facilities and community resource centres to promote literacy, academic excellence, intellectual development and lifelong learning.",
  },
] as const;

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const existing = await payload.count({ collection: "initiatives", overrideAccess: true, req });
  if (existing.totalDocs > 0) return;
  for (const [index, item] of INITIATIVES.entries()) {
    await payload.create({
      collection: "initiatives",
      overrideAccess: true,
      req,
      context: { system: true },
      data: {
        name: item.name,
        slug: slugify(item.name),
        subtitle: "subtitle" in item ? item.subtitle : undefined,
        summary: item.summary,
        stage: "ongoing",
        sortOrder: index + 1,
        _status: "published",
      },
    });
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({
    collection: "initiatives",
    overrideAccess: true,
    req,
    where: { name: { in: INITIATIVES.map((i) => i.name) } },
  });
}
