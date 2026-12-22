import type { SeriesBucket } from "@/lib/finance/series";

/**
 * A small bar chart drawn on the server as SVG (no chart library, no client JS).
 * Screen readers get a one-line summary; each bar carries a native tooltip.
 */
export function BarChart({
  buckets,
  format,
  label,
  height = 96,
}: {
  buckets: SeriesBucket[];
  format: (minor: number) => string;
  label: string;
  height?: number;
}) {
  const max = Math.max(0, ...buckets.map((b) => b.valueMinor));
  const width = 100;
  const gap = buckets.length > 40 ? 0.4 : buckets.length > 20 ? 0.8 : 1.6;
  const barW = buckets.length ? (width - gap * (buckets.length - 1)) / buckets.length : 0;
  const peak = buckets.reduce<SeriesBucket | null>((p, b) => (!p || b.valueMinor > p.valueMinor ? b : p), null);
  const summary =
    max === 0
      ? `${label}: nothing honored in this period.`
      : `${label}: highest ${format(peak!.valueMinor)} on ${peak!.label}.`;

  return (
    <figure className="ck-chart">
      <svg
        role="img"
        aria-label={summary}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        height={height}
      >
        <line x1="0" x2={width} y1={height - 0.5} y2={height - 0.5} className="ck-chart__base" />
        {buckets.map((b, i) => {
          const h = max ? Math.max(b.valueMinor ? 2 : 0, (b.valueMinor / max) * (height - 6)) : 0;
          return (
            <rect
              key={b.key}
              x={i * (barW + gap)}
              y={height - 1 - h}
              width={barW}
              height={h}
              rx={Math.min(1.2, barW / 2)}
              className={b === peak && max ? "ck-chart__bar ck-chart__bar--peak" : "ck-chart__bar"}
            >
              <title>{`${b.label}: ${format(b.valueMinor)}`}</title>
            </rect>
          );
        })}
      </svg>
      {buckets.length > 1 && (
        <figcaption className="ck-chart__axis" aria-hidden="true">
          <span>{buckets[0].label}</span>
          <span>{buckets[buckets.length - 1].label}</span>
        </figcaption>
      )}
    </figure>
  );
}
