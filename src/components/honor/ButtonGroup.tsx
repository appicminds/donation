"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { FREQUENCIES, FREQUENCY_LABEL, type Frequency } from "@/lib/frequency";
import { PURPOSE_LABEL, PURPOSES, type Purpose } from "@/lib/purpose";

type GroupProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  tone: "home" | "honor";
};

/** One choice from a few, as a joined group of buttons (a radio group underneath). */
function ButtonGroup<T extends string>({
  legend,
  options,
  labels,
  value,
  onChange,
  tone,
}: GroupProps<T> & { legend: string; options: readonly T[]; labels: Record<T, string> }) {
  const name = useId();
  return (
    <fieldset>
      <legend
        className={cn(
          "mb-3.5 leading-[1.2] font-semibold",
          tone === "home" ? "text-[14px] tracking-[0.04em] text-mauve" : "text-base text-heading",
        )}
      >
        {legend}
      </legend>
      <div
        className={cn(
          "grid gap-1 rounded-[14px] bg-ivory p-1",
          // One row at every width: on phones each button is as wide as its label needs.
          options.length === 2 ? "grid-cols-[auto_auto] sm:grid-cols-2" : "grid-cols-[repeat(4,auto)] sm:grid-cols-4",
          tone === "home" ? "border border-hairline" : "border-[1.5px] border-[#c9d3ea]",
        )}
      >
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex h-12 items-center justify-center rounded-[10px] px-1 text-center text-[clamp(12px,3.6vw,16px)] leading-[1.2] font-semibold sm:px-1.5 text-ink transition-colors",
                "hover:bg-white peer-checked:bg-royal peer-checked:text-white peer-checked:hover:bg-royal",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold",
              )}
            >
              {labels[o]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** One time, Monthly, Quarterly or Yearly. */
export function FrequencySelect(props: GroupProps<Frequency>) {
  return (
    <ButtonGroup legend="How often would you like to give?" options={FREQUENCIES} labels={FREQUENCY_LABEL} {...props} />
  );
}

/** Honor Her Memory or Continue Her Legacy. */
export function PurposeSelect(props: GroupProps<Purpose>) {
  return <ButtonGroup legend="What is your gift for?" options={PURPOSES} labels={PURPOSE_LABEL} {...props} />;
}
