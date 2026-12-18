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
  tagline: "Her Life. Her Love. Her Eternal Legacy.",
  /** Client brief §11: shown in the footer of every page. */
  footerStatement:
    "Forever Comfort. Her Life. Her Love. Her Eternal Legacy. Forever Loved. Forever Honored. Forever Remembered.",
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

/** Final navigation structure from the client brief (navigation revision, Phase 1). */
export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Her Life & Story", href: "/her-life" },
  { label: "Her Legacy", href: "/legacy" },
  { label: "Letters to Mummy", href: "/letters" },
  { label: "Tributes & Memories", href: "/tributes" },
  { label: "Memorial Gallery", href: "/gallery" },
  { label: "The Memorial Fund", href: "/memorial-fund" },
  { label: "Contact Us", href: "/contact" },
];

/** Footer links from the client brief §11, plus the accessibility statement. */
export const footerNav: NavItem[] = [
  { label: "About the Memorial Fund", href: "/memorial-fund" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Contribution Policy", href: "/contribution-policy" },
  { label: "Other Ways to Give", href: "/other-ways-to-give" },
  { label: "Frequently Asked Questions", href: "/faq" },
  { label: "Contact Us", href: "/contact" },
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
