"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import type { Currency } from "@/lib/money";

const SYMBOL: Record<Currency, string> = { USD: "$", GBP: "£" };

/** Segmented USD/GBP radio group. Native radios keep it keyboard and screen-reader friendly. */
export function CurrencyToggle({
  value,
  onChange,
  currencies,
  label,
  hideLabel = false,
  tone = "light",
}: {
  value: Currency;
  onChange: (c: Currency) => void;
  currencies: readonly Currency[];
  label: string;
  hideLabel?: boolean;
  /** "home" is the Figma gift card pill: pale lilac track, violet selection. "honor" is the Honor page's full-width track. */
  tone?: "light" | "dark" | "home" | "honor";
}) {
  const name = useId();
  if (currencies.length < 2) return null;
  return (
    <fieldset>
      <legend className={cn(hideLabel ? "sr-only" : "mb-2 text-sm font-semibold")}>{label}</legend>
      <div
        className={cn(
          "inline-flex rounded-full p-1",
          tone === "dark" && "bg-white/10 ring-1 ring-white/20",
          tone === "light" && "bg-violet/8 ring-1 ring-violet/10",
          tone === "home" && "gap-1 bg-[#eff0ff]",
          tone === "honor" && "flex w-full gap-1 bg-frost",
        )}
      >
        {currencies.map((c) => (
          <label key={c} className={cn("cursor-pointer", tone === "honor" && "flex-1")}>
            <input
              type="radio"
              name={name}
              value={c}
              checked={value === c}
              onChange={() => onChange(c)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex items-center rounded-full font-semibold transition-colors",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold",
                tone === "home" || tone === "honor" ? "px-5 py-3 text-[15px] leading-[1.2]" : "min-h-10 px-4 text-sm",
                tone === "honor" && "justify-center text-aubergine peer-checked:bg-royal peer-checked:text-cream",
                tone === "dark" && "text-white/85 peer-checked:bg-gold peer-checked:text-plum",
                tone === "light" && "text-ink/80 peer-checked:bg-violet peer-checked:text-white peer-checked:shadow-sm",
                tone === "home" && "text-aubergine peer-checked:bg-violet peer-checked:text-cream",
              )}
            >
              {c}
              {/* Figma shows the code alone on the Honor page; the symbol stays for screen readers. */}
              <span className={cn(tone === "honor" && "sr-only")}> ({SYMBOL[c]})</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
