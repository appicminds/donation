import { isSlug } from "./initiatives";

/** Pages that have editable CMS copy and so can be previewed from the admin. */
export const PREVIEW_PATHS = ["/", "/legacy", "/initiatives"] as const;

/**
 * Whether `path` is a page the admin may open in preview: a fixed page, an
 * initiative or one of its projects. Anything else is refused, so the
 * preview route can never redirect off-site.
 */
export function isPreviewPath(path: string): boolean {
  if ((PREVIEW_PATHS as readonly string[]).includes(path)) return true;
  const parts = path.split("/");
  // "", "initiatives", slug[, "projects", slug]
  if (parts[0] !== "" || parts[1] !== "initiatives") return false;
  if (parts.length === 3) return isSlug(parts[2]);
  if (parts.length === 5) return isSlug(parts[2]) && parts[3] === "projects" && isSlug(parts[4]);
  return false;
}
