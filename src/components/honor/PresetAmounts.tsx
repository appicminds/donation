"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { formatMoney, presetAmounts, toMinor, type Currency } from "@/lib/money";

const TONE = {
  default:
    "min-h-14 rounded-xl border-ink/10 px-3 text-lg shadow-sm hover:border-violet/50 peer-checked:border-violet peer-checked:bg-violet peer-checked:text-white peer-checked:shadow-md",
  home: "h-16 rounded-[12px] border-hairline px-1.5 leading-[1.2] hover:border-violet/50 peer-checked:bg-violet peer-checked:text-cream",
  // Figma node 94:4167: 72px tiles, 14px radius, 1.5px #c9d3ea border.
  honor:
    "h-[72px] rounded-[14px] border-[1.5px] border-[#c9d3ea] px-1.5 leading-[1.2] text-heading hover:border-royal/50 peer-checked:border-royal peer-checked:bg-royal peer-checked:text-white",
} as const;

/**
 * One size for every tile, set by the longest amount, so long ones (₦100,000,
 * Rp 250,000) step down together and three still fit across a phone.
 */
function amountSize(longest: number, large: boolean): string {
  if (longest <= 6) return large ? "text-[22px]" : "text-[20px]";
  if (longest <= 7) return large ? "text-[18px] sm:text-[22px]" : "text-[18px] sm:text-[20px]";
  if (longest <= 9) return "text-[15px] sm:text-[20px]";
  return "text-[13px] sm:text-[17px]";
}

/** Five preset amounts and "Another" as a radio group, shown in the selected currency (PRD §9.2). */
export function PresetAmounts({
  currency,
  value,
  onChange,
  other,
  onOther,
  label,
  hideLabel = false,
  columns = 6,
  tone = "default",
  className,
}: {
  currency: Currency;
  value: number | null;
  onChange: (amount: number) => void;
  /** "Another" is chosen: the caller shows its amount box. */
  other: boolean;
  /** byPointer: a click or tap, so the caller may move focus to its amount box (arrow keys should stay in the group). */
  onOther: (byPointer: boolean) => void;
  label: string;
  hideLabel?: boolean;
  /** Pills per row from the medium breakpoint up. */
  columns?: 3 | 6;
  /** "home" is the Figma gift card: 64px pills with a hairline border. "honor": the Honor page's 72px tiles. */
  tone?: "default" | "home" | "honor";
  className?: string;
}) {
  const name = useId();
  const labels = presetAmounts(currency).map((amount) => ({
    amount,
    text: formatMoney({ amountMinor: toMinor(amount, currency), currency }),
  }));
  const pill = cn(
    "flex items-center justify-center border bg-white font-semibold text-ink transition-all",
    "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold",
    TONE[tone],
  );
  const longest = Math.max(...labels.map((l) => l.text.length));
  return (
    <fieldset className={className}>
      <legend
        className={cn(
          hideLabel && "sr-only",
          !hideLabel &&
            (tone === "home"
              ? "mb-3.5 text-[14px] leading-[1.2] font-semibold tracking-[0.04em] text-mauve"
              : tone === "honor"
                ? "mb-3.5 text-base leading-[1.2] font-semibold text-heading"
                : "mb-3 text-sm font-semibold text-ink/80"),
        )}
      >
        {label}
      </legend>
      <div className={cn("grid grid-cols-3 gap-2 sm:gap-3", columns === 6 && "md:grid-cols-6")}>
        {labels.map(({ amount, text }) => {
          return (
            <label key={amount} className="cursor-pointer">
              <input
                type="radio"
                name={name}
                value={amount}
                checked={!other && value === amount}
                onChange={() => onChange(amount)}
                className="peer sr-only"
              />
              <span
                className={cn(pill, tone !== "default" && `whitespace-nowrap ${amountSize(longest, tone === "honor")}`)}
              >
                {text}
              </span>
            </label>
          );
        })}
        <label
          className="cursor-pointer"
          onClick={(e) => {
            // The label also forwards its click to the input; only the visitor's own click counts.
            if (!(e.target instanceof HTMLInputElement)) onOther(true);
          }}
        >
          <input
            type="radio"
            name={name}
            value="other"
            checked={other}
            onChange={() => onOther(false)}
            className="peer sr-only"
          />
          <span className={cn(pill, tone !== "default" && "text-[16px] sm:text-[18px]")}>Another</span>
        </label>
      </div>
    </fieldset>
  );
}
