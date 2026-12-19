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

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-4xl text-ink sm:text-5xl">Make a gift</h3>
        <CurrencyToggle value={currency} onChange={setCurrency} currencies={currencies} label="Currency" hideLabel />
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
        className="mt-8"
      />

      <div className="mt-7">
        <label htmlFor={inputId} className="mb-3 block text-sm font-semibold text-ink/80">
          Or enter another amount
        </label>
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-5 flex items-center font-semibold text-violet"
          >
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
            className={cn(
              "block min-h-14 w-full rounded-xl border bg-white pr-4 pl-10 text-base text-ink shadow-sm placeholder:text-ink/45",
              "focus:border-violet focus:ring-2 focus:ring-violet/30 focus:outline-none",
              customInvalid ? "border-red-700" : "border-ink/10",
            )}
          />
        </div>
        {customInvalid && (
          <p id={errorId} className="mt-2 text-sm text-red-800">
            Please enter a whole amount between {SYMBOL[currency]}
            {limits.min.toLocaleString("en-US")} and {SYMBOL[currency]}
            {limits.max.toLocaleString("en-US")}.
          </p>
        )}
      </div>

      <div className="mt-8 border-t border-ink/10 pt-7">
        <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-2 text-ink/80">
          Your gift in memory of Comfort:
          <span className="font-display text-4xl text-ink">
            {amount !== null ? formatMoney({ amountMinor: toMinor(amount), currency }) : "—"}
          </span>
        </p>
        <ButtonLink href={`/honor?${params}`} arrow className="mt-5 min-h-14 w-full text-base">
          {ctaLabel}
        </ButtonLink>
        {note && <p className="mt-4 text-center text-sm text-ink/70">{note}</p>}
      </div>
    </div>
  );
}
