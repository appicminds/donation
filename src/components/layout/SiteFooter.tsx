import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { accountLink, footerNav, impactFooterLink, legalNav, site, type NavItem } from "@/content/site";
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

/** One footer link column: gold eyebrow heading over a stacked list (Figma node 18:434). */
function LinkColumn({
  title,
  items,
  id,
  hideTitle = false,
}: {
  title: string;
  items: NavItem[];
  id: string;
  hideTitle?: boolean;
}) {
  return (
    <nav aria-labelledby={id} className="flex flex-col gap-4 lg:w-[293px] lg:shrink-0">
      {/* The design repeats "Quick links" over the second column; screen readers hear it once. */}
      <h2 id={id} className="eyebrow-figma text-label-honor">
        {hideTitle ? <span aria-hidden="true">{title}</span> : title}
        {hideTitle && <span className="sr-only">More links</span>}
      </h2>
      <ul className="flex flex-col gap-2.5">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="block py-0.5 text-[16px] leading-[1.2] hover:text-white">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Site footer, the lower part of Figma's footer frame (node 18:411). On the
 * home page it continues the closing call to action's indigo and light rays.
 */
export async function SiteFooter() {
  const { supportEmail, flags } = await getSiteSettings();
  const [quick, more] = footerNav;
  const quickLinks = flags.impactSectionEnabled ? [...quick, impactFooterLink] : quick;
  const legal = [...legalNav, { label: "Contributor account", href: accountLink.href }];
  return (
    <footer className="relative bg-glow-footer rays text-haze [--glow-y:-547.6px] [--rays-pos:71.6%_-547.6px] [--rays-size:112.92%_1018px] print:hidden">
      <div className="relative mx-auto max-w-figma px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col items-center gap-8 border-t border-cream/16 pt-14 pb-6">
          <div className="grid w-full gap-11 sm:grid-cols-2 lg:flex lg:justify-between lg:gap-0">
            <div className="flex min-w-0 flex-col items-start gap-6 lg:flex-1">
              <div className="flex flex-col gap-3">
                <BrandMark variant="footer" />
                <p className="text-[15px] leading-[20px]">
                  {site.tagline}
                  <br />
                  {site.established}
                </p>
              </div>
              {/* Show only a verified support email; never a placeholder (PRD §7.9). */}
              <p className="py-1 text-[16px] leading-[1.2]">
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
                        className="flex size-10 items-center justify-center rounded-full bg-[#b98ad0]/14 transition-colors hover:bg-cream/20"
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
            <LinkColumn id="footer-quick-links" title="Quick links" items={quickLinks} />
            <LinkColumn id="footer-more-links" title="Quick links" items={more} hideTitle />
            <LinkColumn id="footer-legal" title="Legal" items={legal} />
          </div>

          <div className="flex flex-col items-center gap-7 text-center">
            {/* Figma node 93:3122: italic serif filled with the gold-to-indigo texture. */}
            <p className="bg-[url('/images/figma/forever-loved-texture.png')] bg-cover bg-clip-text bg-center font-display text-[clamp(2.75rem,7.44vw,6.695rem)] leading-[0.77] text-transparent capitalize italic opacity-90 lg:whitespace-nowrap [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] max-sm:leading-none">
              {site.footerStatement}
            </p>
            <p className="text-[14px] leading-[1.2]">
              © <CopyrightYear /> {site.legalEntity ?? site.name}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
