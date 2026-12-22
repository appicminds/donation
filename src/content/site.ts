/**
 * Site-wide copy and configuration.
 *
 * Temporary home for content until the CMS lands (PLAN.md M1/M2). Strings are
 * taken verbatim from the PRD. Anything not yet verified by the family or
 * counsel is either left out or marked as pending, and never invented.
 */

export const site = {
  name: "Comfort Kwaw Memorial Fund",
  shortName: "Comfort Kwaw",
  /** Client notes §16: footer lines. */
  tagline: "A Life of Love. A Legacy That Lives On.",
  established: "Established in loving memory of Comfort Kwaw.",
  motto: ["Remember Her", "Celebrate Her", "Continue Her Legacy"],
  footerStatement: "Forever Loved. Forever Remembered.",
  /** Client brief §9: the main action button throughout the site. */
  primaryCta: { label: "Honor Her Legacy", href: "/honor" },
  /** Verified support email. PRD §7.9: do not publish a placeholder address. */
  supportEmail: null as string | null,
  /** Only verified official profiles (PRD §7.9). */
  social: [] as { label: string; href: string }[],
  /** Official legal entity wording, pending counsel (PRD §19). */
  legalEntity: null as string | null,
} as const;

export type NavItem = { label: string; href: string };

/** Recommended website navigation (client notes). */
export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Her Life & Story", href: "/her-life" },
  { label: "Her Legacy", href: "/honor" }, // Client: the menu opens the Honor Her Legacy page (Figma 94:3487).
  { label: "The Memorial Fund", href: "/memorial-fund" },
  { label: "Tributes & Memories", href: "/tributes" },
  { label: "Memorial Gallery", href: "/gallery" },
  { label: "Contact Us", href: "/contact" },
];

/** Footer links (client notes §16), in the two Figma "Quick links" columns (nodes 18:434, 18:444). */
export const footerNav: NavItem[][] = [
  [
    { label: "Home", href: "/" },
    { label: "Her Story", href: "/her-life" },
    { label: "Her Legacy", href: "/honor" }, // Client: the menu opens the Honor Her Legacy page (Figma 94:3487).
    { label: "Memorial Fund", href: "/memorial-fund" },
  ],
  [
    { label: "Tributes", href: "/tributes" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contribute", href: "/honor" },
    { label: "Contact", href: "/contact" },
  ],
];

/** Shown in the first footer column only while the "Her Legacy in Action" section is switched on. */
export const impactFooterLink: NavItem = { label: "Her Legacy in Action", href: "/initiatives" };

/** Footer "Legal" column (client notes §16; Figma node 93:3141). */
export const legalNav: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Contribution Policy", href: "/contribution-policy" },
  // Not in the client list; kept so the accessibility statement stays reachable from every page.
  { label: "Accessibility", href: "/accessibility" },
];

/** Contributor sign-in (PRD addendum A1-17): reachable from every page. */
export const accountLink: NavItem = { label: "Contributor sign-in", href: "/account" };

export const portrait = {
  src: "/images/comfort-portrait.webp",
  width: 1600,
  height: 1200,
  alt: "Portrait of Comfort Kwaw wearing a pink head wrap and patterned lilac dress, looking down gently, framed by warm golden light and roses.",
  /**
   * Client-supplied portrait. The owner approved it for test and staging.
   * Family confirmation of identity, rights and final crop is still required
   * before production (PRD Gate A).
   */
  approval: "staging-only" as "staging-only" | "approved",
};
