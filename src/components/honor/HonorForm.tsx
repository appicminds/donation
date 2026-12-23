"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { paymentCopy } from "@/content/copy";
import { CUSTOM_AMOUNT_LIMITS, isPreset, isValidAmount, parseHonorPrefill, type AmountLimits } from "@/lib/honor";
import { cn } from "@/lib/cn";
import { parseFrequency, type Frequency } from "@/lib/frequency";
import {
  allowsDecimals,
  currencySymbol,
  DEFAULT_CURRENCY,
  formatMoney,
  limitsFor,
  presetAmounts,
  toMinor,
  type Currency,
} from "@/lib/money";
import { DEFAULT_PURPOSE, parsePurpose, type Purpose } from "@/lib/purpose";
import { CurrencySelect } from "./CurrencySelect";
import { FrequencySelect, PurposeSelect } from "./ButtonGroup";
import { PresetAmounts } from "./PresetAmounts";

export type AmountSelection = { currency: Currency; amount: number; frequency: Frequency; purpose: Purpose };

/** The design preselects the second suggestion ($50, or its equivalent). */
export const defaultPreset = (currency: Currency) => presetAmounts(currency)[1] ?? null;

/**
 * Step 1 of the Honor checkout: currency, preset or custom amount, and how often (PRD §8.2).
 * The "Your honor" summary is the checkout's sidebar, fed by onAmountChange.
 * While payments are disabled, the continue action is unavailable and the
 * visitor sees why. The server re-validates every value.
 */
export function HonorForm({
  currencies,
  paymentsEnabled,
  limits = CUSTOM_AMOUNT_LIMITS,
  onContinue,
  initial,
  onAmountChange,
  localCurrency = null,
  recurring = false,
}: {
  currencies: readonly Currency[];
  paymentsEnabled: boolean;
  limits?: AmountLimits;
  onContinue?: (selection: AmountSelection) => void;
  /** Restores the choice when the visitor comes back from a later step. */
  initial?: AmountSelection | null;
  /** Reports the live choice (amount is null while the custom amount is invalid) for the summary panel. */
  onAmountChange?: (selection: { currency: Currency; amount: number | null; frequency: Frequency }) => void;
  /** The visitor's own currency from their location: the default when the URL names none. */
  localCurrency?: Currency | null;
  /** Offers Monthly, Quarterly and Yearly as well as One time. */
  recurring?: boolean;
}) {
  const searchParams = useSearchParams();
  const fromUrl = parseHonorPrefill(searchParams, currencies, limits, localCurrency ?? DEFAULT_CURRENCY);
  const prefill = initial ?? fromUrl;

  const [currency, setCurrency] = useState<Currency>(prefill.currency);
  const [preset, setPreset] = useState<number | null>(
    isPreset(prefill.currency, prefill.amount)
      ? prefill.amount
      : prefill.amount === null
        ? defaultPreset(prefill.currency)
        : null,
  );
  const [custom, setCustom] = useState<string>(
    prefill.amount !== null && !isPreset(prefill.currency, prefill.amount) ? String(prefill.amount) : "",
  );
  // "Another" is chosen: an amount outside the suggestions, or carried over from the homepage picker.
  const [other, setOther] = useState(
    prefill.amount === null ? searchParams.get("amount") === "other" : !isPreset(prefill.currency, prefill.amount),
  );
  const [frequency, setFrequency] = useState<Frequency>(
    initial?.frequency ?? parseFrequency(searchParams.get("frequency"), recurring) ?? "one_time",
  );
  const [purpose, setPurpose] = useState<Purpose>(
    initial?.purpose ?? parsePurpose(searchParams.get("purpose")) ?? DEFAULT_PURPOSE,
  );
  const customRef = useRef<HTMLInputElement>(null);
  const customId = useId();
  const errorId = useId();
  const noticeId = useId();

  const local = limitsFor(currency, limits);
  const decimals = allowsDecimals(currency);
  const customValue = !other || custom.trim() === "" ? null : Number(custom);
  const customInvalid = customValue !== null && !isValidAmount(customValue, local, currency);
  const amount = other ? (customInvalid ? null : customValue) : preset;
  const symbol = currencySymbol(currency);
  const fmt = (major: number) => formatMoney({ amountMinor: toMinor(major, currency), currency });

  useEffect(() => {
    onAmountChange?.({ currency, amount, frequency });
  }, [currency, amount, frequency, onAmountChange]);

  // Figma node 94:4149: currency, amounts, custom amount, frequency and the gold button, 32px apart.
  return (
    <form
      className="flex flex-col gap-8"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (paymentsEnabled && amount !== null) onContinue?.({ currency, amount, frequency, purpose });
      }}
    >
      <CurrencySelect
        value={currency}
        onChange={(c) => {
          // The suggested amounts differ per currency: keep the same position in the list.
          const i = preset === null ? -1 : presetAmounts(currency).indexOf(preset);
          setCurrency(c);
          setPreset(presetAmounts(c)[i] ?? defaultPreset(c));
          setCustom("");
        }}
        currencies={currencies}
        label={paymentCopy.currencyLabel}
      />

      <PresetAmounts
        currency={currency}
        value={preset}
        other={other}
        onOther={(byPointer) => {
          setOther(true);
          if (byPointer) requestAnimationFrame(() => customRef.current?.focus());
        }}
        onChange={(a) => {
          setPreset(a);
          setOther(false);
          setCustom("");
        }}
        label={paymentCopy.amountLabel}
        columns={3}
        tone="honor"
      />

      {other && (
        <div className="flex flex-col gap-2.5">
          <label htmlFor={customId} className="text-base leading-[1.2] font-semibold text-heading">
            {paymentCopy.customAmount} ({currency})
          </label>
          <div
            className={cn(
              "flex h-[65px] items-center gap-2.5 rounded-[14px] border-[1.5px] bg-ivory px-[18px]",
              "focus-within:border-royal focus-within:ring-2 focus-within:ring-royal/25",
              customInvalid ? "border-red-700" : "border-[#c9d3ea]",
            )}
          >
            <span aria-hidden="true" className="text-[20px] leading-[1.2] font-semibold text-accent">
              {symbol}
            </span>
            <input
              id={customId}
              ref={customRef}
              inputMode={decimals ? "decimal" : "numeric"}
              autoComplete="off"
              placeholder={decimals ? "0.00" : "0"}
              value={custom}
              onChange={(e) => setCustom(e.target.value.replace(decimals ? /[^\d.]/g : /\D/g, ""))}
              aria-invalid={customInvalid || undefined}
              aria-describedby={customInvalid ? errorId : undefined}
              className="min-w-0 flex-1 bg-transparent px-0.5 text-[19px] font-medium text-ink placeholder:text-[#757575] focus:outline-none"
            />
          </div>
          {customInvalid && (
            <p id={errorId} className="text-sm font-medium text-red-800">
              Please enter {decimals ? "an" : "a whole"} amount between {fmt(local.min)} and {fmt(local.max)}
              {decimals && ", with no more than two decimal places"}.
            </p>
          )}
        </div>
      )}

      {recurring && <FrequencySelect value={frequency} onChange={setFrequency} tone="honor" />}

      <PurposeSelect value={purpose} onChange={setPurpose} tone="honor" />

      {!paymentsEnabled && (
        <div id={noticeId}>
          <Notice title="Contributions are not open yet">{paymentCopy.notYetOpen}</Notice>
        </div>
      )}

      <Button
        type="submit"
        arrow
        size="block"
        className="h-[62px] text-heading"
        disabled={!paymentsEnabled || amount === null}
        aria-describedby={!paymentsEnabled ? noticeId : undefined}
      >
        Continue to Secure Payment
      </Button>
    </form>
  );
}
