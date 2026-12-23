"use client";

import { useId, useMemo } from "react";
import { Dropdown } from "@/components/ui/Dropdown";
import { cn } from "@/lib/cn";
import { currencyName, currencySymbol, type Currency } from "@/lib/money";

/** "GHS — Ghanaian Cedi (GH₵)"; the symbol is left out where it is just the code. */
export function currencyOption(c: Currency): string {
  const symbol = currencySymbol(c);
  return `${c} — ${currencyName(c)}${symbol && symbol !== c ? ` (${symbol})` : ""}`;
}

/** Currency dropdown for the checkout and the homepage gift card. */
export function CurrencySelect({
  value,
  onChange,
  currencies,
  label,
  hideLabel = false,
  tone = "honor",
  className,
}: {
  value: Currency;
  onChange: (c: Currency) => void;
  currencies: readonly Currency[];
  label: string;
  hideLabel?: boolean;
  /** "honor": full-width pill on the Honor page. "home": compact pill beside the gift card heading. */
  tone?: "honor" | "home";
  className?: string;
}) {
  const id = useId();
  const options = useMemo(() => currencies.map((c) => ({ value: c, label: currencyOption(c) })), [currencies]);

  if (currencies.length < 2) return null;
  return (
    <div className={cn("flex flex-col gap-3.5", className)}>
      <label htmlFor={id} className={cn(hideLabel ? "sr-only" : "text-base leading-[1.2] font-semibold text-heading")}>
        {label}
      </label>
      <Dropdown
        id={id}
        value={value}
        options={options}
        onChange={onChange}
        className={tone === "home" ? "w-[17rem] max-w-full" : undefined}
        buttonClassName={tone === "honor" ? "h-[50px] pl-5 text-[15px]" : "h-[46px] pl-4 text-[15px]"}
      />
    </div>
  );
}
