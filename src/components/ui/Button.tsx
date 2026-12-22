import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Figma sizes. "md": 16px label, 26 × 16 padding (24 × 15 inside a 1.5px outline).
 * "sm": header button, 15px, 22 × 13. "lg": footer call to action, 17px, 32 × 18.
 * "block": the gift card's full-width 60px bold button.
 */
export type ButtonSize = "md" | "sm" | "lg" | "block";

export type ButtonVariant = "gold" | "light" | "outline-light" | "outline-gold" | "outline-dark" | "ghost-light";

// Figma buttons: Figtree pill with "normal" (1.2) line height.
const base =
  "inline-flex min-h-11 items-center justify-center gap-[0.3em] rounded-full leading-[1.2] whitespace-nowrap transition-[color,background-color,border-color,filter,box-shadow] duration-200 disabled:cursor-not-allowed disabled:opacity-60";

const sizes: Record<ButtonSize, { solid: string; outline: string }> = {
  md: { solid: "px-[26px] py-4 text-base font-semibold", outline: "px-6 py-[15px] text-base font-semibold" },
  sm: { solid: "px-[22px] py-[13px] text-[15px] font-semibold", outline: "px-5 py-3 text-[15px] font-semibold" },
  lg: { solid: "px-8 py-[18px] text-[17px] font-semibold", outline: "px-[30px] py-[17px] text-[17px] font-semibold" },
  block: { solid: "h-[60px] w-full px-6 text-[17px] font-bold", outline: "h-[60px] w-full px-6 text-[17px] font-bold" },
};

const outline = "border-[1.5px]";

const variants: Record<ButtonVariant, string> = {
  // Primary action: flat gold with dark plum text (final scheme, Figma node 23:1069).
  gold: "bg-gold-button text-plum hover:brightness-105",
  light: "bg-white text-plum hover:bg-ivory",
  "outline-light": `${outline} border-cream text-cream hover:bg-cream/10`,
  "outline-gold": `${outline} border-gold hover:bg-gold/10`,
  "outline-dark": `${outline} border-aubergine text-aubergine hover:bg-aubergine hover:text-white`,
  "ghost-light": "text-white hover:text-gold",
};

export function buttonClass(variant: ButtonVariant = "gold", className?: string, size: ButtonSize = "md") {
  return cn(base, sizes[size][variant.startsWith("outline") ? "outline" : "solid"], variants[variant], className);
}

/** Label and the Figma "→" arrow; gold outline buttons use gradient text. */
function Label({ variant, arrow, children }: { variant: ButtonVariant; arrow: boolean; children: ReactNode }) {
  const content = (
    <>
      {children}
      {arrow && <span aria-hidden="true"> →</span>}
    </>
  );
  return variant === "outline-gold" ? <span className="text-gold-gradient">{content}</span> : content;
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
  children: ReactNode;
};

export function ButtonLink({
  variant = "gold",
  size = "md",
  arrow = false,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, className, size)} {...props}>
      <Label variant={variant} arrow={arrow}>
        {children}
      </Label>
    </Link>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize; arrow?: boolean };

export function Button({
  variant = "gold",
  size = "md",
  arrow = false,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, className, size)} {...props}>
      <Label variant={variant} arrow={arrow}>
        {children}
      </Label>
    </button>
  );
}
