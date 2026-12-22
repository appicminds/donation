/**
 * The site's brand lockup (Figma header, src/components/layout/BrandMark.tsx) on the admin
 * login, forgot-password and reset screens: the flower icon, "Comfort Kwaw" in Instrument
 * Serif and an italic gold "Memorial Fund". Links to the public home page.
 */
export function AdminLogo() {
  return (
    // A plain <a>: a full page load leaves the admin app (its own root layout) cleanly for the public site.
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/" aria-label="Comfort Kwaw Memorial Fund home" className="ck-brand">
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 34px SVG; no optimisation needed */}
      <img src="/images/figma/logo-icon.svg" alt="" width={34} height={34} className="ck-brand__icon" />
      <span className="ck-brand__text">
        Comfort Kwaw <em>Memorial Fund</em>
      </span>
    </a>
  );
}
