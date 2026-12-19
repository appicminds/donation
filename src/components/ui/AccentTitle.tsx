import { cn } from "@/lib/cn";

/**
 * Where a headline turns into its italic accent colour.
 * - "comma": after the first comma ("A Life of Grace, | Love and Kindness")
 * - "sentence": after the first full stop ("Forever Comfort. | Forever Loved.")
 * - a number: that many words from the end ("Photo | Gallery" with 1)
 */
export type AccentSplit = "comma" | "sentence" | number;

export function splitTitle(text: string, split: AccentSplit): [lead: string, accent: string] {
  const t = text.trim();
  if (split === "comma" || split === "sentence") {
    const mark = split === "comma" ? "," : ".";
    const i = t.indexOf(mark);
    if (i === -1 || i === t.length - 1) return [t, ""];
    return [t.slice(0, i + 1), t.slice(i + 1).trim()];
  }
  const words = t.split(/\s+/);
  if (words.length <= split) return [t, ""];
  return [words.slice(0, -split).join(" "), words.slice(-split).join(" ")];
}

/**
 * A headline whose last part is set in italic accent colour, as in the
 * design. Titles come from the CMS, so the split is computed, never hard-coded;
 * if the text has no split point it renders plain.
 */
export function AccentTitle({
  text,
  split,
  accentClassName = "text-violet",
  breakLine = false,
}: {
  text: string;
  split: AccentSplit;
  accentClassName?: string;
  /** Put the accent on its own line from the small breakpoint up. */
  breakLine?: boolean;
}) {
  const [lead, accent] = splitTitle(text, split);
  if (!accent) return <>{lead}</>;
  return (
    <>
      {lead} {breakLine && <br className="hidden sm:block" />}
      <em className={cn("italic", accentClassName)}>{accent}</em>
    </>
  );
}
