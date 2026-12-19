"use client";

import { useId, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { CUSTOM_AMOUNT_LIMITS, isValidAmount, type AmountLimits } from "@/lib/honor";
import { DEFAULT_CURRENCY, formatMoney, toMinor, type Currency } from "@/lib/money";
import { cn } from "@/lib/cn";
import { CurrencyToggle } from "./CurrencyToggle";
import { PresetAmounts } from "./PresetAmounts";

const SYMBOL: Record<Currency, string> = { USD: "$", GBP: "£" };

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
}: {
  currencies: readonly Currency[];
  ctaLabel: string;
  limits?: AmountLimits;
  note?: string;
}) {
  const [currency, setCurrency] = useState<Currency>(DEFAULT_CURRENCY);
  const [preset, setPreset] = useState<number | null>(50);
  const [custom, setCustom] = useState("");
  const inputId = useId();
  const errorId = useId();

  // The Honor page prefill accepts whole amounts only.
  const customAmount = /^\d{1,6}$/.test(custom.trim()) ? Number(custom.trim()) : null;
  const customInvalid = custom.trim() !== "" && (customAmount === null || !isValidAmount(customAmount, limits));
  const amount = custom.trim() ? (customInvalid ? null : customAmount) : preset;

  const params = new URLSearchParams({ currency });
  if (amount !== null) params.set("amount", String(amount));

  // Figma node 18:310: 32px between the heading row, amounts, custom amount and summary.
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-display text-[42px] leading-[1.3] text-ink">Make a gift</h3>
        <CurrencyToggle
          value={currency}
          onChange={setCurrency}
          currencies={currencies}
          label="Currency"
          hideLabel
          tone="home"
        />
      </div>

      <PresetAmounts
        currency={currency}
        value={custom.trim() ? null : preset}
        onChange={(a) => {
          setPreset(a);
          setCustom("");
        }}
        label="Choose an amount"
        columns={3}
        tone="home"
      />

      <div className="flex flex-col gap-2.5">
        <label htmlFor={inputId} className="text-[14px] leading-[1.2] font-semibold tracking-[0.04em] text-mauve">
          Or enter another amount
        </label>
        <div
          className={cn(
            "flex h-[63px] items-center gap-2.5 rounded-[12px] border bg-white px-[18px]",
            "focus-within:border-violet focus-within:ring-2 focus-within:ring-violet/30",
            customInvalid ? "border-red-700" : "border-hairline",
          )}
        >
          <span aria-hidden="true" className="text-[20px] leading-[1.2] font-semibold text-violet">
            {SYMBOL[currency]}
          </span>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Amount"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            aria-invalid={customInvalid || undefined}
            aria-describedby={customInvalid ? errorId : undefined}
            className="min-w-0 flex-1 bg-transparent px-0.5 text-[19px] font-medium text-ink placeholder:text-[#757575]/50 focus:outline-none"
          />
        </div>
        {customInvalid && (
          <p id={errorId} className="text-sm text-red-800">
            Please enter a whole amount between {SYMBOL[currency]}
            {limits.min.toLocaleString("en-US")} and {SYMBOL[currency]}
            {limits.max.toLocaleString("en-US")}.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3.5 border-t border-[#ede4ee] pt-2">
        <p
          aria-live="polite"
          className="flex min-h-[52px] flex-wrap items-end gap-1 pt-3 pb-1 text-[17px] leading-[1.2] text-body"
        >
          Your gift in memory of Comfort:
          <span className="font-display text-[30px] leading-none text-ink">
            {amount !== null ? formatMoney({ amountMinor: toMinor(amount), currency }) : "—"}
          </span>
        </p>
        <ButtonLink href={`/honor?${params}`} arrow size="block">
          {ctaLabel}
        </ButtonLink>
        {note && <p className="text-center text-[14px] leading-[1.2] text-[#6b5b70]">{note}</p>}
      </div>
    </div>
  );
}
