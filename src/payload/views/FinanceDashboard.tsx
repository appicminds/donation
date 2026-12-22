import { DefaultTemplate } from "@payloadcms/next/templates";
import { Gutter } from "@payloadcms/ui";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import type { ReactNode } from "react";
import { loadFinance, parseRange } from "@/lib/finance/load";
import { seriesByCurrency } from "@/lib/finance/series";
import { formatMoney } from "@/lib/money";
import { BarChart } from "../components/BarChart";
import { Icon, type IconName } from "../components/icons";
import { isVerifiedFinance } from "../endpoints/financeExport";

/**
 * Finance overview (PRD §12.2). Every figure stays in its own currency. The
 * USD-equivalent total appears only with the documented reporting rate.
 * Visible to finance staff with a TOTP-verified session.
 */
export async function FinanceDashboard({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  if (!req.user) redirect("/admin/login");

  const template = (children: ReactNode) => (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter className="ck-dash">{children}</Gutter>
    </DefaultTemplate>
  );

  if (!(await isVerifiedFinance(req))) {
    return template(
      <div className="ck-locked">
        <span className="ck-chip ck-chip--lg">
          <Icon name="shield" size={22} />
        </span>
        <h1 className="ck-head__title">Finance</h1>
        <p className="ck-head__lede">This page is available to finance administrators only.</p>
        <Link href="/admin" className="ck-btn ck-btn--ghost">
          Back to the dashboard
        </Link>
      </div>,
    );
  }

  const sp = (searchParams ?? {}) as Record<string, string | undefined>;
  const range = parseRange({ from: sp.from, to: sp.to });
  const { summary, payments } = await loadFinance(req.payload, range);
  const series = seriesByCurrency(payments, range);
  const qs = new URLSearchParams(Object.entries(range).filter(([, v]) => v) as [string, string][]).toString();
  const money = (minor: number, code: string) => {
    // Stripe reports settlement currencies in lower case ("usd").
    const currency = code.toUpperCase();
    const text = formatMoney({ amountMinor: minor, currency });
    // Symbols like $ and £ need the code for clarity; formats like "AED 227.28" already include it.
    return text.includes(currency) ? text : `${text} ${currency}`;
  };

  const { today, monthStart, yearStart, last30 } = quickRanges();
  const presets = [
    { label: "This month", from: monthStart, to: today },
    { label: "Last 30 days", from: last30, to: today },
    { label: "This year", from: yearStart, to: today },
    { label: "All time", from: undefined, to: undefined },
  ];
  const activePreset = presets.find((p) => p.from === range.from && p.to === range.to);
  const totalSuccessful = Object.values(summary.byCurrency).reduce((n, t) => n + t.successfulCount, 0);

  return template(
    <>
      <header className="ck-head">
        <div>
          <p className="ck-head__eyebrow">Finance</p>
          <h1 className="ck-head__title">Finance overview</h1>
          <p className="ck-head__lede">
            {range.from || range.to
              ? `Payments created ${range.from ?? "from the beginning"} to ${range.to ?? "today"} (UTC).`
              : "All payments (UTC)."}{" "}
            Amounts are shown in their own currency and never added together.
          </p>
        </div>
        <div className="ck-head__actions">
          <Link href="/admin/collections/payments" className="ck-btn ck-btn--ghost">
            Browse payments
            <Icon name="arrow" size={16} />
          </Link>
        </div>
      </header>

      <div className="ck-toolbar">
        <nav aria-label="Quick ranges" className="ck-segmented">
          {presets.map((p) => {
            const href = p.from ? `?from=${p.from}&to=${p.to}` : "?";
            const active = p === activePreset;
            return (
              <a
                key={p.label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={active ? "is-active" : ""}
              >
                {p.label}
              </a>
            );
          })}
        </nav>
        <form method="get" className="ck-range">
          <Icon name="calendar" size={16} className="ck-range__icon" />
          <label className="ck-range__field">
            <span>From</span>
            <input type="date" name="from" defaultValue={range.from} />
          </label>
          <span className="ck-range__sep" aria-hidden="true">
            –
          </span>
          <label className="ck-range__field">
            <span>To</span>
            <input type="date" name="to" defaultValue={range.to} />
          </label>
          <button type="submit" className="ck-btn ck-btn--primary ck-btn--sm">
            Apply
          </button>
        </form>
      </div>

      <section aria-labelledby="activity" className="ck-strip">
        <h2 id="activity" className="ck-visually-hidden">
          Activity
        </h2>
        <StripItem
          icon="check"
          tone="on"
          label="Successful payments"
          value={totalSuccessful}
          hint="Money collected, in either currency."
        />
        <StripItem
          icon="clock"
          tone="warn"
          label="Pending payments"
          value={summary.pendingCount}
          hint="Started but not yet confirmed by Stripe."
        />
        <StripItem
          icon="alert"
          tone="error"
          label="Failed or canceled"
          value={summary.unsuccessfulCount}
          hint="No money was collected for these."
        />
        <StripItem
          icon="users"
          tone="brand"
          label="Honoring supporters"
          value={summary.supporters}
          hint="Distinct emails on successful payments. Names are public only with consent."
        />
      </section>

      <section aria-labelledby="by-currency">
        <div className="ck-section-head">
          <h2 id="by-currency" className="ck-section-head__title">
            Honored, by charge currency
          </h2>
        </div>
        <div className="ck-cards">
          {Object.values(summary.byCurrency).map((t) => {
            const c = t.currency;
            const refundedShare = t.grossMinor ? Math.min(100, (t.refundedMinor / t.grossMinor) * 100) : 0;
            return (
              <article key={c} className="ck-panel ck-kpi">
                <div className="ck-kpi__top">
                  <h3 className="ck-kpi__label">{`${c} gross`}</h3>
                  <span className="ck-badge">{c}</span>
                </div>
                <p className="ck-kpi__value">{money(t.grossMinor, c)}</p>
                <BarChart
                  buckets={series[c].buckets}
                  format={(m) => money(m, c)}
                  label={`${c} honored per ${series[c].unit}, less refunds`}
                />
                <div className="ck-split" aria-hidden="true">
                  <span className="ck-split__net" style={{ width: `${100 - refundedShare}%` }} />
                  <span className="ck-split__ref" style={{ width: `${refundedShare}%` }} />
                </div>
                <dl className="ck-lines">
                  <Line label="Successful payments" value={String(t.successfulCount)} />
                  <Line label="Refunded" value={money(t.refundedMinor, c)} dot="ref" />
                  <Line label="Less refunds" value={money(t.netOfRefundsMinor, c)} dot="net" strong />
                  {t.disputedCount > 0 && (
                    <Line label={`Disputed (${t.disputedCount})`} value={money(t.disputedMinor, c)} />
                  )}
                </dl>
              </article>
            );
          })}
          <article className="ck-panel ck-kpi ck-kpi--feature">
            <div className="ck-kpi__top">
              <h3 className="ck-kpi__label">Total honored (USD equivalent)</h3>
              <Icon name="globe" size={18} />
            </div>
            <p className="ck-kpi__value">
              {summary.usdEquivalent ? money(summary.usdEquivalent.totalMinor, "USD") : "Not calculated"}
            </p>
            {summary.usdEquivalent ? (
              <p className="ck-kpi__note">
                Less refunds
                {summary.usdEquivalent.basis &&
                  `, at 1 GBP = ${summary.usdEquivalent.basis.gbpToUsd} USD (${summary.usdEquivalent.basis.source}, ${summary.usdEquivalent.basis.asOf})`}
                {summary.usdEquivalent.stripeConverted > 0 &&
                  `; ${summary.usdEquivalent.stripeConverted} payment(s) at Stripe's own rate, as settled in USD`}
                . A reporting view only: no payment was converted.
              </p>
            ) : (
              <p className="ck-kpi__note">
                Some payments have no documented USD rate yet: those in GBP need the reporting rate, its source and date
                in <Link href="/admin/globals/site-settings">Site settings</Link>; others are counted once Stripe
                settles them in USD.
              </p>
            )}
          </article>
        </div>
      </section>

      <section aria-labelledby="settlement" className="ck-panel ck-panel--flush">
        <div className="ck-panel__head">
          <div>
            <h2 id="settlement" className="ck-panel__title">
              Fees and net, by settlement currency
            </h2>
            <p className="ck-panel__sub">
              From Stripe balance transactions. Net is after processing fees and before refunds.
            </p>
          </div>
        </div>
        {summary.settlement.length === 0 ? (
          <p className="ck-empty">No settled payments in this range yet.</p>
        ) : (
          <div className="ck-table-wrap">
            <table className="ck-table">
              <thead>
                <tr>
                  <th scope="col">Settled in</th>
                  <th scope="col" className="num">
                    Payments
                  </th>
                  <th scope="col" className="num">
                    Gross settled
                  </th>
                  <th scope="col" className="num">
                    Processing fees
                  </th>
                  <th scope="col" className="num">
                    Net
                  </th>
                </tr>
              </thead>
              <tbody>
                {summary.settlement.map((s) => (
                  <tr key={s.currency}>
                    <th scope="row">
                      <span className="ck-badge">{s.currency.toUpperCase()}</span>
                    </th>
                    <td className="num">{s.count}</td>
                    <td className="num">{money(s.grossMinor, s.currency)}</td>
                    <td className="num ck-muted">
                      {money(s.feeMinor, s.currency)}
                      {s.grossMinor > 0 && (
                        <span className="ck-table__rate">{((s.feeMinor / s.grossMinor) * 100).toFixed(1)}%</span>
                      )}
                    </td>
                    <td className="num">
                      <strong>{money(s.netMinor, s.currency)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {summary.awaitingSettlement > 0 && (
          <p className="ck-panel__note">
            <Icon name="clock" size={14} /> {summary.awaitingSettlement} successful payment(s) are still waiting for
            Stripe’s settlement figures.
          </p>
        )}
      </section>

      <section aria-labelledby="exports" className="ck-panel ck-export">
        <span className="ck-chip ck-chip--lg">
          <Icon name="download" size={22} />
        </span>
        <div className="ck-export__text">
          <h2 id="exports" className="ck-panel__title">
            Export for the accountant
          </h2>
          <p className="ck-panel__sub">
            {payments.length} payment(s) in this range. Exports include each amount in its charge currency (and USD and
            GBP columns), settlement figures, Stripe references and the reporting rate. Each export is recorded in the
            audit log.
          </p>
        </div>
        <div className="ck-export__actions">
          <a className="ck-btn ck-btn--ghost" href={`/api/payments/export?format=csv${qs ? `&${qs}` : ""}`}>
            Download CSV
          </a>
          <a className="ck-btn ck-btn--primary" href={`/api/payments/export?format=xlsx${qs ? `&${qs}` : ""}`}>
            <Icon name="download" size={16} />
            Download Excel (.xlsx)
          </a>
        </div>
      </section>
    </>,
  );
}

/** Dates for the quick-range links, in UTC. */
function quickRanges() {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  return {
    today,
    monthStart: `${today.slice(0, 8)}01`,
    yearStart: `${today.slice(0, 4)}-01-01`,
    last30: new Date(now.getTime() - 29 * 86_400_000).toISOString().slice(0, 10),
  };
}

function StripItem({
  icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: IconName;
  tone: "on" | "warn" | "error" | "brand";
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="ck-strip__item">
      <span className={`ck-chip ck-chip--${tone}`}>
        <Icon name={icon} />
      </span>
      <span>
        <span className="ck-strip__value">{value}</span>
        <span className="ck-strip__label">{label}</span>
        {hint && <span className="ck-strip__hint">{hint}</span>}
      </span>
    </div>
  );
}

function Line({ label, value, strong, dot }: { label: string; value: string; strong?: boolean; dot?: "net" | "ref" }) {
  return (
    <div className={`ck-lines__row${strong ? " is-strong" : ""}`}>
      <dt>
        {dot && <span className={`ck-dot ck-dot--${dot}`} aria-hidden="true" />}
        {label}
      </dt>
      <dd>{value}</dd>
    </div>
  );
}
