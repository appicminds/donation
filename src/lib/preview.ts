/** Pages that have editable CMS copy and so can be previewed from the admin. */
export const PREVIEW_PATHS = ["/", "/legacy"] as const;
export type PreviewPath = (typeof PREVIEW_PATHS)[number];
