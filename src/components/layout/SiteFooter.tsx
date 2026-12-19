import Link from "next/link";
import { cacheLife } from "next/cache";
import { footerNav, mainNav, site } from "@/content/site";
import { getSiteSettings } from "@/lib/cms";
import { BrandMark } from "./BrandMark";

/** Copyright year, generated rather than hardcoded (PRD §7.9). */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/** Icons for verified social profiles, matched on the profile's label. */
function SocialIcon({ label }: { label: string }) {
  const l = label.toLowerCase();
  const common = { "aria-hidden": true, viewBox: "0 0 24 24", className: "size-5", fill: "currentColor" } as const;
  if (l.includes("instagram"))
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  if (l === "x" || l.includes("twitter"))
    return (
      <svg {...common}>
        <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
      </svg>
    );
  if (l.includes("facebook"))
    return (
      <svg {...common}>
        <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z" />
      </svg>
    );
  if (l.includes("linkedin"))
    return (
      <svg {...common}>
        <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.3 18.3H5.7V9.8h2.6v8.5ZM7 8.6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm11.3 9.7h-2.6v-4.1c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.2H10V9.8h2.5v1.2c.4-.7 1.2-1.4 2.5-1.4 2.7 0 3.2 1.8 3.2 4.1v4.6Z" />
      </svg>
    );
  return <span className="text-xs font-semibold">{label.slice(0, 2)}</span>;
}

export async function SiteFooter() {
  const { supportEmail } = await getSiteSettings();
  const half = Math.ceil(mainNav.length / 2);
  const columns = [mainNav.slice(0, half), mainNav.slice(half)];
  return (
    <footer className="bg-royal-deep bg-[radial-gradient(60%_80%_at_50%_0%,rgb(52_55_204/0.9),transparent)] text-white/90 print:hidden">
      <div className="mx-auto grid max-w-site gap-12 border-t border-white/10 px-4 pt-16 pb-12 sm:px-6 md:grid-cols-[1fr_2fr] lg:px-8">
        <div>
          <BrandMark icon={false} />
          <p className="mt-5 font-display text-xl text-white/80 italic">{site.tagline}</p>
          {/* Show only a verified support email; never a placeholder (PRD §7.9). */}
          <p className="mt-6">
            {supportEmail ? (
              <a href={`mailto:${supportEmail}`} className="hover:text-gold-light">
                {supportEmail}
              </a>
            ) : (
              <Link href="/contact" className="hover:text-gold-light">
                Send the family a message
              </Link>
            )}
          </p>
          {site.social.length > 0 && (
            <ul className="mt-6 flex gap-3">
              {site.social.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    className="flex size-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 hover:text-gold-light"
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

        <nav aria-labelledby="footer-quick-links" className="grid gap-10 sm:grid-cols-2">
          {columns.map((items, i) => (
            <div key={i}>
              {i === 0 ? (
                <h2 id="footer-quick-links" className="eyebrow mb-6 leading-normal text-gold-light">
                  Quick links
                </h2>
              ) : (
                <p aria-hidden="true" className="eyebrow mb-6 hidden leading-normal text-gold-light sm:block">
                  Quick links
                </p>
              )}
              <ul className="space-y-4">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="hover:text-gold-light">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
        <p className="border-t border-white/15 py-8 text-center font-display text-xl leading-relaxed text-white/85 italic sm:text-2xl">
          {site.footerStatement}
        </p>
        <div className="flex flex-col gap-4 border-t border-white/15 py-7 text-sm text-white/80 lg:flex-row lg:items-center lg:justify-between">
          <p className="shrink-0">
            © <CopyrightYear /> {site.legalEntity ?? site.name}
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-gold-light">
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
