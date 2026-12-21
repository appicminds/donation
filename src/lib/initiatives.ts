/**
 * Pure helpers for charitable initiatives and their projects, shared by the
 * CMS, the public pages and the donation form (and unit-tested).
 */

export const STAGES = ["upcoming", "ongoing", "completed"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  upcoming: "Upcoming",
  ongoing: "Ongoing",
  completed: "Completed",
};

/** Headings for project groups on an initiative page, in reading order. */
export const STAGE_GROUP_TITLES: Record<Stage, string> = {
  ongoing: "Ongoing projects",
  upcoming: "Upcoming projects",
  completed: "Completed projects",
};
export const STAGE_GROUP_ORDER: readonly Stage[] = ["ongoing", "upcoming", "completed"];

export const isStage = (value: unknown): value is Stage =>
  typeof value === "string" && (STAGES as readonly string[]).includes(value);

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX = 80;

/** A web address part: "A Mother’s Embrace" → "a-mothers-embrace". */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // accents
    .toLowerCase()
    .replace(/[’'`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "");
}

export const isSlug = (value: unknown): value is string =>
  typeof value === "string" && value.length <= SLUG_MAX && SLUG.test(value);

/** Groups items by stage in display order, leaving out empty groups. */
export function groupByStage<T extends { stage: Stage }>(items: readonly T[]): { stage: Stage; items: T[] }[] {
  return STAGE_GROUP_ORDER.map((stage) => ({ stage, items: items.filter((i) => i.stage === stage) })).filter(
    (g) => g.items.length > 0,
  );
}

/** Splits a plain-text description into paragraphs at blank lines. */
export function paragraphs(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

export const initiativePath = (slug: string) => `/initiatives/${slug}`;
export const projectPath = (initiativeSlug: string, projectSlug: string) =>
  `/initiatives/${initiativeSlug}/projects/${projectSlug}`;
