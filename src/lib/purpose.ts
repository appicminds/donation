/** What a contribution is given for. A preference the family can see, not a restriction on how the gift is used. */
export const PURPOSES = ["honor_memory", "continue_legacy"] as const;
export type Purpose = (typeof PURPOSES)[number];

export const DEFAULT_PURPOSE: Purpose = "honor_memory";

export const PURPOSE_LABEL: Record<Purpose, string> = {
  honor_memory: "Honor Her Memory",
  continue_legacy: "Continue Her Legacy",
};

export const parsePurpose = (raw: unknown): Purpose | null => PURPOSES.find((p) => p === raw) ?? null;
