"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { formatMoney, PRESET_AMOUNTS, toMinor, type Currency } from "@/lib/money";

/** Preset amount pills as a radio group, shown in the selected currency (PRD §9.2). */
export function PresetAmounts({
  currency,
  value,
  onChange,
  label,
  hideLabel = false,
  columns = 6,
  tone = "default",
  className,
}: {
  currency: Currency;
  value: number | null;
  onChange: (amount: number) => void;
  label: string;
  hideLabel?: boolean;
  /** Pills per row from the medium breakpoint up. */
  columns?: 3 | 6;
  /** "home" is the Figma gift card: 64px pills with a hairline border. */
  tone?: "default" | "home";
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={className}>
      <legend
        className={cn(
          hideLabel && "sr-only",
          !hideLabel &&
            (tone === "home"
              ? "mb-3.5 text-[14px] leading-[1.2] font-semibold tracking-[0.04em] text-mauve"
              : "mb-3 text-sm font-semibold text-ink/80"),
        )}
      >
        {label}
      </legend>
      <div className={cn("grid grid-cols-3 gap-2 sm:gap-3", columns === 6 && "md:grid-cols-6")}>
        {PRESET_AMOUNTS[currency].map((amount) => (
          <label key={amount} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={amount}
              checked={value === amount}
              onChange={() => onChange(amount)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex items-center justify-center border bg-white font-semibold text-ink transition-all",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold",
                tone === "home"
                  ? "h-16 rounded-[12px] border-hairline px-1.5 text-[20px] leading-[1.2] hover:border-violet/50 peer-checked:bg-violet peer-checked:text-cream"
                  : "min-h-14 rounded-xl border-ink/10 px-3 text-lg shadow-sm hover:border-violet/50 peer-checked:border-violet peer-checked:bg-violet peer-checked:text-white peer-checked:shadow-md",
              )}
            >
              {formatMoney({ amountMinor: toMinor(amount), currency })}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
