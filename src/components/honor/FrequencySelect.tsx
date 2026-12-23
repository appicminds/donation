"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { FREQUENCIES, FREQUENCY_LABEL, type Frequency } from "@/lib/frequency";

/** One time, Monthly, Quarterly or Yearly, as one joined button group. */
export function FrequencySelect({
  value,
  onChange,
  tone,
}: {
  value: Frequency;
  onChange: (f: Frequency) => void;
  tone: "home" | "honor";
}) {
  const name = useId();
  return (
    <fieldset>
      <legend
        className={cn(
          "mb-3.5 leading-[1.2] font-semibold",
          tone === "home" ? "text-[14px] tracking-[0.04em] text-mauve" : "text-base text-heading",
        )}
      >
        How often would you like to give?
      </legend>
      <div
        className={cn(
          "grid grid-cols-2 gap-1 rounded-[14px] bg-ivory p-1 sm:grid-cols-4",
          tone === "home" ? "border border-hairline" : "border-[1.5px] border-[#c9d3ea]",
        )}
      >
        {FREQUENCIES.map((f) => (
          <label key={f} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={f}
              checked={value === f}
              onChange={() => onChange(f)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex h-12 items-center justify-center rounded-[10px] px-1.5 text-[16px] leading-[1.2] font-semibold whitespace-nowrap text-ink transition-colors",
                "hover:bg-white peer-checked:bg-royal peer-checked:text-white peer-checked:hover:bg-royal",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold",
              )}
            >
              {FREQUENCY_LABEL[f]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
