import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { site, type NavItem } from "@/content/site";
import { getSiteSettings } from "@/lib/cms";
import { BrandMark } from "./BrandMark";

/** Copyright year, generated rather than hardcoded (PRD §7.9). */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/** Figma footer icons (node 18:421), matched on the verified profile's label. */
const SOCIAL_ICONS: { match: (l: string) => boolean; src: string; w: number; h: number }[] = [
  { match: (l) => l.includes("instagram"), src: "/images/figma/icon-instagram.svg", w: 18, h: 19 },
  { match: (l) => l === "x" || l.includes("twitter"), src: "/images/figma/icon-x.svg", w: 18, h: 18 },
  { match: (l) => l.includes("facebook"), src: "/images/figma/icon-facebook.svg", w: 20, h: 20 },
  { match: (l) => l.includes("linkedin"), src: "/images/figma/icon-linkedin.svg", w: 17, h: 17 },
];

function SocialIcon({ label }: { label: string }) {
  const icon = SOCIAL_ICONS.find((i) => i.match(label.toLowerCase()));
  if (!icon) return <span className="text-xs font-semibold">{label.slice(0, 2)}</span>;
  return <Image src={icon.src} alt="" width={icon.w} height={icon.h} unoptimized />;
}

/** Figma footer link columns (node 18:434 and 18:444). */
const QUICK_LINKS: NavItem[][] = [
  [
    { label: "Home", href: "/" },
    { label: "Her Eternal Legacy", href: "/legacy" },
    { label: "Honor Comfort", href: "/honor" },
  ],
  [
    { label: "Memories", href: "/tributes" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ],
];

/** Figma footer legal row (node 18:457). */
const LEGAL_LINKS: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Payment Information", href: "/contribution-policy" },
  { label: "Accessibility", href: "/accessibility" },
  { label: "Donor account", href: "/account" },
  { label: "Contact", href: "/contact" },
];

/**
 * Site footer, the lower part of Figma's footer frame (node 18:411). On the
 * home page it continues the final call to action's glow and light rays.
 */
export async function SiteFooter() {
  const { supportEmail } = await getSiteSettings();
  return (
    <footer className="relative bg-glow-footer rays text-mist [--glow-y:-547.6px] [--rays-pos:71.6%_-547.6px] [--rays-size:112.92%_1018px] print:hidden">
      <div className="relative mx-auto max-w-figma px-4 sm:px-6 lg:px-10">
        <div className="grid gap-11 border-t border-cream/16 py-14 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col items-start gap-6">
            <div className="flex flex-col gap-3.5">
              <BrandMark variant="footer" />
              <p className="font-display text-[19px] leading-[1.3] text-[#d9c3e1] italic">
                Forever Comfort — An Eternal Legacy
              </p>
            </div>
            {/* Show only a verified support email; never a placeholder (PRD §7.9). */}
            <p className="text-[16px] leading-[1.2]">
              {supportEmail ? (
                <a href={`mailto:${supportEmail}`} className="hover:text-white">
                  {supportEmail}
                </a>
              ) : (
                <Link href="/contact" className="hover:text-white">
                  Send the family a message
                </Link>
              )}
            </p>
            {site.social.length > 0 && (
              <ul className="flex gap-3">
                {site.social.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      className="flex size-10 items-center justify-center rounded-full bg-[#b98ad024] transition-colors hover:bg-[#b98ad04d]"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <SocialIcon label={s.label} />
                      <span className="sr-only">{s.label} (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {QUICK_LINKS.map((items, i) => (
            <nav
              key={i}
              aria-labelledby={i === 0 ? "footer-quick-links" : undefined}
              aria-label={i === 0 ? undefined : "More quick links"}
              className="flex flex-col gap-4"
            >
              {i === 0 ? (
                <h2 id="footer-quick-links" className="eyebrow-figma text-label-honor">
                  Quick links
                </h2>
              ) : (
                <p aria-hidden="true" className="eyebrow-figma text-label-honor">
                  Quick links
                </p>
              )}
              <ul className="flex flex-col gap-2.5">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="block py-1 text-[16px] leading-[1.2] hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-cream/16 pt-[26px] pb-8 text-[14px] leading-[1.2] text-[#c9b6d0] lg:flex-row lg:justify-between">
          <p className="shrink-0">
            © <CopyrightYear /> {site.legalEntity ?? site.name}
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
