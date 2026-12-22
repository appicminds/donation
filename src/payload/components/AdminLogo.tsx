import { Bloom } from "@/components/layout/Bloom";

/** Comfort Kwaw mark on the admin login, forgot-password and reset screens (replaces Payload's logo). Links to the public home page. */
export function AdminLogo() {
  return (
    // A plain <a>: a full page load leaves the admin app (its own root layout) cleanly for the public site.
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a
      href="/"
      aria-label="Comfort Kwaw Memorial Fund home"
      style={{ display: "flex", alignItems: "center", gap: 14, textDecoration: "none" }}
    >
      <Bloom className="ckmf-logo" />
      <span style={{ fontFamily: "Georgia, 'Times New Roman', serif", lineHeight: 1.1 }}>
        <span style={{ display: "block", fontSize: 24, fontWeight: 600, color: "var(--theme-elevation-1000)" }}>
          Comfort Kwaw
        </span>
        <span
          style={{
            display: "block",
            fontSize: 13,
            letterSpacing: ".18em",
            textTransform: "uppercase",
            // Gold, as on the site's lockup; deep gold on light backgrounds (custom.scss).
            color: "var(--ck-gold-text)",
          }}
        >
          Memorial Fund
        </span>
      </span>
    </a>
  );
}
