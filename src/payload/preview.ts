import type { PayloadRequest } from "payload";

/** Payload's autosave sends `?autosave=true`. Those saves happen every second while an editor types. */
export const isAutosave = (req: PayloadRequest) => req.searchParams?.get("autosave") === "true";

/**
 * Live Preview (side-by-side editing). The site page loads in a frame through
 * /preview, which checks the editor's admin session and turns on Draft Mode.
 * Same origin as the admin, so a relative URL is enough.
 */
export const previewUrl = (path: string) => `/preview?path=${encodeURIComponent(path)}`;

export const breakpoints = [
  { name: "mobile", label: "Mobile", width: 390, height: 844 },
  { name: "tablet", label: "Tablet", width: 820, height: 1180 },
  { name: "desktop", label: "Desktop", width: 1440, height: 900 },
];
