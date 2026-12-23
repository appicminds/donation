/**
 * The Comfort Kwaw Memorial Fund lockup (emblem, "Comfort Kwaw", "MEMORIAL FUND")
 * for the admin. Both versions are in the page and custom.scss shows the one for
 * the theme: the colour logo on light, the white one on dark.
 */
export function BrandLogo({ height, className = "" }: { height: number; className?: string }) {
  const width = Math.round((height * 1200) / 285);
  return (
    <span className={`ck-logo ${className}`} style={{ height }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size brand image in Payload's app */}
      <img src="/brand/logo.webp" alt="" width={width} height={height} className="ck-logo__light" />
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size brand image in Payload's app */}
      <img src="/brand/logo-white.webp" alt="" width={width} height={height} className="ck-logo__dark" />
    </span>
  );
}
