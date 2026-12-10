"use client";

/** Gmail-style dates in the reader's own time zone: "3:42 PM" today, "Dec 4" this year, else "12/4/25". */
export function When({ iso, long = false, className }: { iso: string | null; long?: boolean; className?: string }) {
  if (!iso) return null;
  const d = new Date(iso);
  const now = new Date();
  let label: string;
  if (long) {
    label = d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  } else if (d.toDateString() === now.toDateString()) {
    label = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  } else if (d.getFullYear() === now.getFullYear()) {
    label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } else {
    label = d.toLocaleDateString(undefined, { year: "2-digit", month: "numeric", day: "numeric" });
  }
  return (
    <time dateTime={iso} title={d.toLocaleString()} className={className} suppressHydrationWarning>
      {label}
    </time>
  );
}
