"use client";

import Image from "next/image";
import { useId, useMemo } from "react";
import { cn } from "@/lib/cn";
import { currencyName, currencySymbol, type Currency } from "@/lib/money";

/** Shown first, after the visitor's own currency, when enabled. */
const SUGGESTED: readonly Currency[] = ["USD", "GBP", "EUR", "CAD", "GHS", "NGN"];

/** "GHS — Ghanaian Cedi (GH₵)"; the symbol is left out where it is just the code. */
export function currencyOption(c: Currency): string {
  const symbol = currencySymbol(c);
  return `${c} — ${currencyName(c)}${symbol && symbol !== c ? ` (${symbol})` : ""}`;
}

/**
 * Currency dropdown for the checkout and the homepage gift card. A native
 * select, so it is searchable by typing, keyboard and screen-reader friendly,
 * and uses the phone's own picker. The visitor's own currency, chosen from
 * their location, is preselected by the parent and listed first.
 */
export function CurrencySelect({
  value,
  onChange,
  currencies,
  label,
  hideLabel = false,
  local,
  tone = "honor",
  className,
}: {
  value: Currency;
  onChange: (c: Currency) => void;
  currencies: readonly Currency[];
  label: string;
  hideLabel?: boolean;
  /** The visitor's own currency, if known. */
  local?: Currency | null;
  /** "honor": full-width pill on the Honor page. "home": compact pill beside the gift card heading. */
  tone?: "honor" | "home";
  className?: string;
}) {
  const id = useId();
  const { suggested, rest } = useMemo(() => {
    const top = [...new Set([local, ...SUGGESTED])].filter((c): c is Currency => !!c && currencies.includes(c));
    const others = currencies
      .filter((c) => !top.includes(c))
      .map((c) => ({ c, label: currencyOption(c) }))
      .sort((a, b) => a.c.localeCompare(b.c));
    return { suggested: top.map((c) => ({ c, label: currencyOption(c) })), rest: others };
  }, [currencies, local]);

  if (currencies.length < 2) return null;
  return (
    <div className={cn("flex flex-col gap-3.5", className)}>
      <label htmlFor={id} className={cn(hideLabel ? "sr-only" : "text-base leading-[1.2] font-semibold text-heading")}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as Currency)}
          className={cn(
            "w-full cursor-pointer appearance-none rounded-full bg-frost pr-12 font-semibold text-heading outline-none",
            "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold",
            tone === "honor" ? "h-[50px] pl-5 text-[15px]" : "h-[46px] max-w-[19rem] pl-4 text-[15px]",
          )}
        >
          <optgroup label={local ? "Your currency and common choices" : "Common choices"}>
            {suggested.map((o) => (
              <option key={o.c} value={o.c}>
                {o.label}
              </option>
            ))}
          </optgroup>
          {rest.length > 0 && (
            <optgroup label="All currencies">
              {rest.map((o) => (
                <option key={o.c} value={o.c}>
                  {o.label}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        <Image
          src="/images/figma/icon-chevron.svg"
          alt=""
          width={10}
          height={6}
          unoptimized
          className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2"
        />
      </div>
    </div>
  );
}
