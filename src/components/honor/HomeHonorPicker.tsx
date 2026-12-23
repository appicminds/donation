"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { CUSTOM_AMOUNT_LIMITS, isValidAmount, type AmountLimits } from "@/lib/honor";
import {
  currencySymbol,
  DEFAULT_CURRENCY,
  formatMoney,
  limitsFor,
  presetAmounts,
  toMinor,
  type Currency,
} from "@/lib/money";
import { cn } from "@/lib/cn";
import { FREQUENCY_EVERY, isRecurring, type Frequency } from "@/lib/frequency";
import { DEFAULT_PURPOSE, type Purpose } from "@/lib/purpose";
import { CurrencySelect } from "./CurrencySelect";
import { FrequencySelect, PurposeSelect } from "./ButtonGroup";
import { PresetAmounts } from "./PresetAmounts";

/**
 * Homepage Section 5 "Make a gift" card. It only pre-selects the Honor page
 * and never collects payment details (PRD §7.5). The Honor page validates
 * the prefill again.
 */
export function HomeHonorPicker({
  currencies,
  ctaLabel,
  limits = CUSTOM_AMOUNT_LIMITS,
  note,
  localCurrency = null,
  recurring = false,
}: {
  currencies: readonly Currency[];
  ctaLabel: string;
  limits?: AmountLimits;
  note?: string;
  /** The visitor's own currency, from their location. */
  localCurrency?: Currency | null;
  /** Offers Monthly, Quarterly and Yearly as well as One time. */
  recurring?: boolean;
}) {
  const [currency, setCurrency] = useState<Currency>(
    localCurrency && currencies.includes(localCurrency) ? localCurrency : (currencies[0] ?? DEFAULT_CURRENCY),
  );
  const [preset, setPreset] = useState<number | null>(() => presetAmounts(currency)[1] ?? null);
  const range = limitsFor(currency, limits);
  const symbol = currencySymbol(currency);
  const fmt = (major: number) => formatMoney({ amountMinor: toMinor(major, currency), currency });
  const [custom, setCustom] = useState("");
  const [other, setOther] = useState(false); // "Another" is chosen
  const [frequency, setFrequency] = useState<Frequency>("one_time");
  const [purpose, setPurpose] = useState<Purpose>(DEFAULT_PURPOSE);
  const customRef = useRef<HTMLInputElement>(null);
  // The page is static, so the visitor's own currency is looked up after it loads,
  // and applied only if they have not already chosen.
  const touched = useRef(false);
  useEffect(() => {
    if (localCurrency || currencies.length < 2) return;
    const ctrl = new AbortController();
    fetch("/api/visitor-currency", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { currency?: Currency | null } | null) => {
        const c = d?.currency;
        if (!c || !currencies.includes(c)) return;
        if (touched.current) return;
        setCurrency(c);
        setPreset(presetAmounts(c)[1] ?? null);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [currencies, localCurrency]);
  const inputId = useId();
  const errorId = useId();

  // The Honor page prefill accepts whole amounts only.
  const customAmount = /^\d{1,9}$/.test(custom.trim()) ? Number(custom.trim()) : null;
  const customInvalid =
    custom.trim() !== "" && (customAmount === null || !isValidAmount(customAmount, range, currency));
  const amount = other ? (customInvalid ? null : customAmount) : preset;

  const params = new URLSearchParams({ currency });
  // "other" opens the Honor page with its amount box ready, rather than a suggestion the visitor did not pick.
  params.set("amount", amount !== null ? String(amount) : "other");
  if (frequency !== "one_time") params.set("frequency", frequency);
  if (purpose !== DEFAULT_PURPOSE) params.set("purpose", purpose);

  // Figma node 18:310: 32px between the heading row, amounts, custom amount, frequency and summary.
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-display text-[42px] leading-[1.3] text-ink">Make a Difference</h3>
        <CurrencySelect
          value={currency}
          onChange={(c) => {
            touched.current = true;
            const i = preset === null ? -1 : presetAmounts(currency).indexOf(preset);
            setCurrency(c);
            setPreset(presetAmounts(c)[i >= 0 ? i : 1] ?? null);
            setCustom("");
          }}
          currencies={currencies}
          label="Currency"
          hideLabel
          tone="home"
        />
      </div>

      <PresetAmounts
        currency={currency}
        value={preset}
        other={other}
        onOther={(byPointer) => {
          touched.current = true;
          setOther(true);
          if (byPointer) requestAnimationFrame(() => customRef.current?.focus());
        }}
        onChange={(a) => {
          touched.current = true;
          setPreset(a);
          setOther(false);
          setCustom("");
        }}
        label="Choose an amount"
        columns={3}
        tone="home"
      />

      {other && (
        <div className="flex flex-col gap-2.5">
          <label htmlFor={inputId} className="text-[14px] leading-[1.2] font-semibold tracking-[0.04em] text-mauve">
            Enter your amount
          </label>
          <div
            className={cn(
              "flex h-[63px] items-center gap-2.5 rounded-[12px] border bg-white px-[18px]",
              "focus-within:border-violet focus-within:ring-2 focus-within:ring-violet/30",
              customInvalid ? "border-red-700" : "border-hairline",
            )}
          >
            <span aria-hidden="true" className="text-[20px] leading-[1.2] font-semibold text-violet">
              {symbol}
            </span>
            <input
              id={inputId}
              ref={customRef}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Amount"
              value={custom}
              onChange={(e) => {
                touched.current = true;
                setCustom(e.target.value);
              }}
              aria-invalid={customInvalid || undefined}
              aria-describedby={customInvalid ? errorId : undefined}
              className="min-w-0 flex-1 bg-transparent px-0.5 text-[19px] font-medium text-ink placeholder:text-[#757575]/50 focus:outline-none"
            />
          </div>
          {customInvalid && (
            <p id={errorId} className="text-sm text-red-800">
              Please enter a whole amount between {fmt(range.min)} and {fmt(range.max)}.
            </p>
          )}
        </div>
      )}

      {recurring && <FrequencySelect value={frequency} onChange={setFrequency} tone="home" />}

      <PurposeSelect value={purpose} onChange={setPurpose} tone="home" />

      <div className="flex flex-col gap-3.5 border-t border-[#ede4ee] pt-2">
        <p
          aria-live="polite"
          className="flex min-h-[52px] flex-wrap items-end gap-1 pt-3 pb-1 text-[17px] leading-[1.2] text-body"
        >
          Your gift in memory of Comfort:
          <span className="font-display text-[30px] leading-none text-ink">{amount !== null ? fmt(amount) : "—"}</span>
          {isRecurring(frequency) && <span>{FREQUENCY_EVERY[frequency]}</span>}
        </p>
        <ButtonLink href={`/honor?${params}`} arrow size="block">
          {ctaLabel}
        </ButtonLink>
        {note && <p className="text-center text-[14px] leading-[1.2] text-[#6b5b70]">{note}</p>}
      </div>
    </div>
  );
}
