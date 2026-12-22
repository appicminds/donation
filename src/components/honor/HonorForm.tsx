"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { paymentCopy } from "@/content/copy";
import { CUSTOM_AMOUNT_LIMITS, isPreset, isValidAmount, parseHonorPrefill, type AmountLimits } from "@/lib/honor";
import { cn } from "@/lib/cn";
import { type Currency } from "@/lib/money";
import { CurrencyToggle } from "./CurrencyToggle";
import { PresetAmounts } from "./PresetAmounts";

export type AmountSelection = { currency: Currency; amount: number };

/**
 * Step 1 of the Honor checkout: currency, preset or custom amount (PRD §8.2).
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
}: {
  currencies: readonly Currency[];
  paymentsEnabled: boolean;
  limits?: AmountLimits;
  onContinue?: (selection: AmountSelection) => void;
  /** Restores the choice when the visitor comes back from a later step. */
  initial?: AmountSelection | null;
  /** Reports the live choice (amount is null while the custom amount is invalid) for the summary panel. */
  onAmountChange?: (selection: { currency: Currency; amount: number | null }) => void;
}) {
  const searchParams = useSearchParams();
  const fromUrl = parseHonorPrefill(searchParams, currencies, limits);
  const prefill = initial ?? fromUrl;

  const [currency, setCurrency] = useState<Currency>(prefill.currency);
  const [preset, setPreset] = useState<number | null>(
    isPreset(prefill.currency, prefill.amount) ? prefill.amount : prefill.amount === null ? 50 : null,
  );
  const [custom, setCustom] = useState<string>(
    prefill.amount !== null && !isPreset(prefill.currency, prefill.amount) ? String(prefill.amount) : "",
  );
  const customId = useId();
  const errorId = useId();
  const noticeId = useId();

  const customValue = custom.trim() === "" ? null : Number(custom);
  const customInvalid = customValue !== null && !isValidAmount(customValue, limits);
  const amount = customValue !== null ? (customInvalid ? null : customValue) : preset;
  const symbol = currency === "USD" ? "$" : "£";

  useEffect(() => {
    onAmountChange?.({ currency, amount });
  }, [currency, amount, onAmountChange]);

  // Figma node 94:4149: currency, amounts, custom amount and the gold button, 32px apart.
  return (
    <form
      className="flex flex-col gap-8"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (paymentsEnabled && amount !== null) onContinue?.({ currency, amount });
      }}
    >
      <CurrencyToggle
        value={currency}
        onChange={setCurrency}
        currencies={currencies}
        label={paymentCopy.currencyLabel}
        tone="honor"
      />

      <PresetAmounts
        currency={currency}
        value={customValue === null ? preset : null}
        onChange={(a) => {
          setPreset(a);
          setCustom("");
        }}
        label={paymentCopy.amountLabel}
        columns={3}
        tone="honor"
      />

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
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={custom}
            onChange={(e) => setCustom(e.target.value.replace(/[^\d.]/g, ""))}
            aria-invalid={customInvalid || undefined}
            aria-describedby={customInvalid ? errorId : undefined}
            className="min-w-0 flex-1 bg-transparent px-0.5 text-[19px] font-medium text-ink placeholder:text-[#757575] focus:outline-none"
          />
        </div>
        {customInvalid && (
          <p id={errorId} className="text-sm font-medium text-red-800">
            Please enter an amount between {symbol}
            {limits.min} and {symbol}
            {limits.max.toLocaleString("en-US")}, with no more than two decimal places.
          </p>
        )}
      </div>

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
