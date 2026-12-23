"use client";

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
// "pure" defers loading Stripe.js until checkout reaches the payment step.
import type { Stripe as StripeJs } from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js/pure";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { CheckboxField, TextArea, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { initiativesPage, paymentCopy } from "@/content/copy";
import { cn } from "@/lib/cn";
import { FREQUENCY_EVERY, frequencyNoun, isRecurring, parseFrequency, type Frequency } from "@/lib/frequency";
import { parseHonorPrefill, type AmountLimits } from "@/lib/honor";
import { DEFAULT_CURRENCY, formatMoney, toMinor, type Currency } from "@/lib/money";
import { PURPOSE_LABEL, type Purpose } from "@/lib/purpose";
import { startHonor } from "@/lib/payments/actions";
import { defaultPreset, HonorForm, type AmountSelection } from "./HonorForm";

export type Disclosures = {
  legalRecipient: string | null;
  paymentClassification: string | null;
  purposeDisclosure: string | null;
  taxStatement: string;
  refundPolicy: string | null;
};

type Session = {
  clientSecret: string;
  receiptRef: string;
  token: string;
  amountMinor: number;
  currency: Currency;
  frequency: Frequency;
  purpose: Purpose;
};
type Details = { name: string; email: string; note: string; showName: boolean };

const PK = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
let stripePromise: Promise<StripeJs | null> | null = null;
const getStripe = () => (stripePromise ??= PK ? loadStripe(PK) : Promise.resolve(null));

const STEPS = ["Amount", "Your details", "Review and pay"] as const;

/** The Honor checkout: amount → details → review and secure payment (PRD §9.3). */
export function HonorCheckout({
  currencies,
  paymentsEnabled,
  limits,
  disclosures,
  initiative = null,
  localCurrency = null,
  recurring = false,
}: {
  currencies: readonly Currency[];
  paymentsEnabled: boolean;
  limits: AmountLimits;
  disclosures: Disclosures;
  /** From "Support this initiative" on an initiative page. */
  initiative?: { slug: string; name: string } | null;
  /** The visitor's own currency, from their location; preselected unless the URL names one. */
  localCurrency?: Currency | null;
  /** Offers Monthly, Quarterly and Yearly as well as One time. */
  recurring?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [preferred, setPreferred] = useState(initiative);
  const [selection, setSelection] = useState<AmountSelection | null>(null);
  const [details, setDetails] = useState<Details>({ name: "", email: "", note: "", showName: false });
  const [session, setSession] = useState<Session | null>(null);
  // The amount shown in the summary while choosing; seeded like HonorForm so the server render matches.
  const searchParams = useSearchParams();
  const [live, setLive] = useState<{ currency: Currency; amount: number | null; frequency: Frequency }>(() => {
    const p = parseHonorPrefill(searchParams, currencies, limits, localCurrency ?? DEFAULT_CURRENCY);
    return {
      currency: p.currency,
      amount: p.amount ?? (searchParams.get("amount") === "other" ? null : defaultPreset(p.currency)),
      frequency: parseFrequency(searchParams.get("frequency"), recurring) ?? "one_time",
    };
  });
  // One key per checkout attempt: resubmitting resumes the same payment instead of charging twice.
  // Created lazily on first submit (not during prerender).
  const attemptKey = useRef<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (step > 0) headingRef.current?.focus();
  }, [step]);

  const canPay = paymentsEnabled && Boolean(PK);

  const summary = step === 0 ? live : (selection ?? live);

  return (
    <div>
      {canPay && <Steps current={step} />}

      {/* Figma node 94:4148: the step card beside the indigo "Your honor" panel, 32px apart. */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 rounded-[20px] border border-card-line bg-white p-6 sm:p-12">
          {preferred && canPay && (
            <div className="mb-8 rounded-2xl bg-ivory p-5 text-ink ring-1 ring-gold/40" role="note">
              <p>{initiativesPage.support.checkoutNote(preferred.name)}</p>
              {step === 0 && (
                <button
                  type="button"
                  className="mt-2 text-sm text-violet underline underline-offset-4"
                  onClick={() => setPreferred(null)}
                >
                  {initiativesPage.support.remove}
                </button>
              )}
            </div>
          )}

          {step === 0 && (
            <>
              {paymentsEnabled && !PK && (
                <Notice className="mb-6" title="Payments are temporarily unavailable">
                  Please try again later.
                </Notice>
              )}
              <HonorForm
                localCurrency={localCurrency}
                recurring={recurring}
                onAmountChange={setLive}
                currencies={currencies}
                paymentsEnabled={canPay}
                limits={limits}
                initial={selection}
                onContinue={(s) => {
                  // A different amount, frequency or purpose is a different payment: never reuse the earlier attempt's key.
                  if (
                    s.currency !== selection?.currency ||
                    s.amount !== selection?.amount ||
                    s.frequency !== selection?.frequency ||
                    s.purpose !== selection?.purpose
                  ) {
                    setSession(null);
                    attemptKey.current = null;
                  }
                  setSelection(s);
                  setStep(1);
                }}
              />
            </>
          )}

          {step === 1 && selection && (
            <DetailsStep
              headingRef={headingRef}
              selection={selection}
              details={details}
              onBack={() => setStep(0)}
              onSubmit={async (d) => {
                setDetails(d);
                const result = await startHonor({
                  currency: selection.currency,
                  amount: String(selection.amount),
                  frequency: selection.frequency,
                  purpose: selection.purpose,
                  name: d.name,
                  email: d.email,
                  note: d.note,
                  showName: d.showName,
                  idempotencyKey: (attemptKey.current ??= crypto.randomUUID()),
                  initiative: preferred?.slug,
                });
                if (!result.ok) {
                  // Nothing reached Stripe (validation, rate limit or a start-up error): the next try is a
                  // fresh attempt. Only a real duplicate keeps its key, so a paid attempt is never repeated.
                  if (!result.duplicate) attemptKey.current = null;
                  return result;
                }
                setSession(result);
                setStep(2);
                return null;
              }}
            />
          )}

          {step === 2 && session && (
            <Elements
              stripe={getStripe()}
              options={{
                clientSecret: session.clientSecret,
                appearance: {
                  theme: "stripe",
                  variables: {
                    colorPrimary: "#70228a",
                    colorText: "#32133d",
                    colorDanger: "#991b1b",
                    borderRadius: "12px",
                    fontFamily: "Inter, system-ui, sans-serif",
                  },
                },
              }}
            >
              <PayStep
                headingRef={headingRef}
                session={session}
                details={details}
                disclosures={disclosures}
                onBack={() => setStep(1)}
              />
            </Elements>
          )}
        </div>
        <HonorSummary {...summary} />
      </div>
    </div>
  );
}

/** Figma node 94:4295: numbered steps joined by hairlines; the current step is filled indigo. */
function Steps({ current }: { current: number }) {
  return (
    <ol className="mb-8 flex items-center gap-3" aria-label="Checkout progress">
      {STEPS.map((label, i) => (
        <Fragment key={label}>
          {i > 0 && <li aria-hidden="true" className="h-px min-w-4 flex-1 bg-[#b3bedd]" />}
          <li aria-current={i === current ? "step" : undefined} className="flex shrink-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className={cn(
                "flex size-[34px] items-center justify-center rounded-full text-sm",
                i <= current
                  ? "bg-royal font-semibold text-white"
                  : "border-[1.5px] border-[#b3bedd] font-medium text-soft-muted",
              )}
            >
              {i + 1}
            </span>
            <span
              className={cn(
                "text-base leading-[1.2] sm:text-[18px]",
                i === current ? "font-semibold text-royal" : "font-medium text-soft-muted",
                i !== current && "max-sm:sr-only",
              )}
            >
              {label}
            </span>
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

/** Figma node 94:4190, "Your honor": the chosen amount on indigo, beside the checkout. */
function HonorSummary({
  currency,
  amount,
  frequency,
}: {
  currency: Currency;
  amount: number | null;
  frequency: Frequency;
}) {
  return (
    <aside
      aria-label="Your honor"
      aria-live="polite"
      className="flex flex-col gap-[22px] rounded-[20px] bg-royal p-8 text-white sm:p-10 lg:w-[468px] lg:shrink-0"
    >
      <div className="flex items-center gap-4">
        <div className="relative size-[68px] shrink-0 overflow-hidden rounded-full border-2 border-gold">
          <Image
            src="/images/figma/honor/honor-avatar.jpg"
            alt=""
            width={1028}
            height={773}
            sizes="129px"
            className="absolute top-[0.18%] left-[-46.61%] h-[142.35%] w-[189.32%] max-w-none"
          />
        </div>
        <p className="eyebrow-figma tracking-[0.28em] text-gold-pale">Your Honor</p>
      </div>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-ivory/18 pb-5">
        <span className="font-display text-[clamp(3.5rem,6vw,5.5rem)] leading-[0.9] italic">
          {amount !== null ? formatMoney({ amountMinor: toMinor(amount, currency), currency }) : "—"}
        </span>
        <span className="text-base text-periwinkle">
          {currency} · {frequencyNoun(frequency)}
        </span>
      </p>
      <p className="text-[15px] leading-6 text-periwinkle">{paymentCopy.fxNote}</p>
    </aside>
  );
}

function DetailsStep({
  headingRef,
  selection,
  details,
  onBack,
  onSubmit,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  selection: AmountSelection;
  details: Details;
  onBack: () => void;
  onSubmit: (d: Details) => Promise<{ message: string; errors?: Record<string, string> } | null>;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const alertRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  return (
    <form
      aria-labelledby={titleId}
      noValidate
      className="space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const d: Details = {
          name: String(f.get("name") ?? ""),
          email: String(f.get("email") ?? ""),
          note: String(f.get("note") ?? ""),
          showName: f.get("showName") === "on",
        };
        setBusy(true);
        const problem = await onSubmit(d).catch(() => ({
          message: "Something went wrong. Please try again in a moment.",
        }));
        setBusy(false);
        if (problem) {
          setMessage(problem.message);
          setErrors("errors" in problem && problem.errors ? problem.errors : {});
          requestAnimationFrame(() => alertRef.current?.focus());
        }
      }}
    >
      <h2 id={titleId} ref={headingRef} tabIndex={-1} className="text-3xl text-ink outline-none">
        Your details
      </h2>
      <p className="text-ink/80">
        Honoring with{" "}
        <strong>
          {formatMoney({ amountMinor: toMinor(selection.amount, selection.currency), currency: selection.currency })}{" "}
          {selection.currency}
          {isRecurring(selection.frequency) && ` ${FREQUENCY_EVERY[selection.frequency]}`}
        </strong>
        .{" "}
        <button type="button" onClick={onBack} className="text-violet underline underline-offset-4">
          Change amount
        </button>
      </p>
      {message && (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900 outline-none"
        >
          {message}
        </div>
      )}
      {(errors.amount || errors.currency || errors.frequency) && (
        <p className="text-sm font-medium text-red-800">{errors.amount ?? errors.currency ?? errors.frequency}</p>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField name="name" label="Your name" autoComplete="name" defaultValue={details.name} error={errors.name} />
        <TextField
          name="email"
          type="email"
          label="Email for your receipt"
          required
          autoComplete="email"
          defaultValue={details.email}
          error={errors.email}
        />
      </div>
      <TextArea
        name="note"
        label="A memorial note"
        rows={3}
        maxLength={500}
        defaultValue={details.note}
        error={errors.note}
        hint="Seen only by the family."
      />
      <CheckboxField
        name="showName"
        label="The family may display my name publicly as someone who honored Comfort."
        defaultChecked={details.showName}
        hint="Unticked by default: your contribution stays private. Amounts are never shown publicly."
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" arrow disabled={busy}>
          {busy ? "Preparing secure payment…" : "Continue to Secure Payment"}
        </Button>
        <Button type="button" variant="outline-dark" onClick={onBack}>
          Back
        </Button>
      </div>
    </form>
  );
}

const DECLINED =
  "Your payment could not be completed. Please check your details or try another payment method. You have not been charged unless your bank confirms otherwise.";

function PayStep({
  headingRef,
  session,
  details,
  disclosures,
  onBack,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  session: Session;
  details: Details;
  disclosures: Disclosures;
  onBack: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const amount = formatMoney({ amountMinor: session.amountMinor, currency: session.currency });
  const every = isRecurring(session.frequency) ? FREQUENCY_EVERY[session.frequency] : null;
  const confirmPath = `/honor/confirmation?ref=${encodeURIComponent(session.receiptRef)}&t=${encodeURIComponent(session.token)}`;

  return (
    <form
      aria-labelledby={titleId}
      className="space-y-8"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!stripe || !elements || busy) return;
        setBusy(true);
        setError(null);
        const submitted = await elements.submit();
        if (submitted.error) {
          setBusy(false);
          setError(submitted.error.message ?? DECLINED);
          return;
        }
        const { error: confirmError } = await stripe.confirmPayment({
          elements,
          confirmParams: { return_url: `${window.location.origin}${confirmPath}` },
          redirect: "if_required",
        });
        if (confirmError) {
          setBusy(false);
          if (confirmError.code === "payment_intent_unexpected_state") {
            setError(
              "This payment may already have been submitted. Please check your confirmation email before trying again.",
            );
          } else if (confirmError.type === "card_error" || confirmError.type === "validation_error") {
            setError(confirmError.type === "card_error" ? DECLINED : (confirmError.message ?? DECLINED));
          } else {
            setError("For your security, this payment session has expired. Please start again.");
          }
          return;
        }
        // No redirect was needed. The confirmation page waits for the verified webhook.
        router.push(confirmPath);
      }}
    >
      <h2 id={titleId} ref={headingRef} tabIndex={-1} className="text-3xl text-ink outline-none">
        Review Your Honor
      </h2>

      <dl className="divide-y divide-ink/10 rounded-2xl bg-white px-5 shadow-sm ring-1 ring-ink/5">
        <Row term="Amount" value={`${amount} ${session.currency} · ${every ?? "one-time"}`} strong />
        <Row
          term={every ? "Charged today" : "Total charge"}
          value={`${amount} ${session.currency}. No additional fees are added by the fund.`}
        />
        {every && (
          <Row
            term="Then"
            value={`${amount} ${session.currency} ${every}, charged automatically until you cancel. You can cancel at any time in your contributor account.`}
          />
        )}
        <Row term="Your gift is for" value={PURPOSE_LABEL[session.purpose]} />
        <Row term="Recipient" value={disclosures.legalRecipient ?? "—"} />
        <Row term="Payment classification" value={disclosures.paymentClassification ?? "—"} />
        <Row term="Purpose" value={disclosures.purposeDisclosure ?? "—"} />
        <Row term="Tax status" value={disclosures.taxStatement} />
        <Row term="Refunds and support" value={disclosures.refundPolicy ?? "—"} />
        <Row term="Name shown publicly" value={details.showName && details.name ? details.name : "No (private)"} />
        <Row term="Receipt sent to" value={details.email} />
      </dl>
      <p className="text-sm text-ink/75">{paymentCopy.fxNote}</p>

      <div>
        <p className="mb-3 text-sm font-semibold text-ink">Payment details</p>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
          <PaymentElement onReady={() => setReady(true)} options={{ layout: "tabs" }} />
        </div>
        <p className="mt-2 text-xs text-ink/70">
          Card details are entered securely with Stripe and never reach the fund’s servers.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
        >
          {error}
        </div>
      )}
      {busy && (
        <p role="status" className="text-sm font-medium text-violet">
          We are securely processing your payment. Please do not close this page.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" arrow disabled={!stripe || !ready || busy}>
          Honor Her Legacy
        </Button>
        <Button type="button" variant="outline-dark" onClick={onBack} disabled={busy}>
          Back
        </Button>
      </div>
      <p className="text-xs text-ink/70">Receipt reference: {session.receiptRef}</p>
    </form>
  );
}

function Row({ term, value, strong }: { term: string; value: string; strong?: boolean }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-ink/80">{term}</dt>
      <dd className={strong ? "font-display text-2xl text-ink" : "text-sm text-ink"}>{value}</dd>
    </div>
  );
}
