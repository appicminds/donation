"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// The homepage "Share Your Memory" card (Figma node 18:367), used by every visitor form.
const inputBase =
  "block w-full rounded-[10px] border border-field-line bg-field px-4 text-[16px] text-ink outline-none transition-colors placeholder:text-[#757575]/60 focus:border-royal focus:ring-2 focus:ring-royal/30 aria-invalid:border-red-700";

type Common = { name: string; label: string; error?: string; hint?: ReactNode; required?: boolean; className?: string };
/** showOptional={false} leaves out the "(optional)" note where the form reads better without it. */
type Input = Common & { placeholder?: string; showOptional?: boolean };

function Label({
  htmlFor,
  label,
  required,
  showOptional = true,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  showOptional?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[14px] leading-[1.2] font-medium text-soft-muted">
      {label}
      {required ? (
        <span className="text-red-800" aria-hidden="true">
          {" "}
          *
        </span>
      ) : (
        showOptional && <span className="font-normal"> (optional)</span>
      )}
    </label>
  );
}

function Describe({ id, hint, error }: { id: string; hint?: ReactNode; error?: string }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-sm text-ink/70">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-red-800">
          {error}
        </p>
      )}
    </>
  );
}

const describedBy = (id: string, hint?: ReactNode, error?: string) =>
  [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;

export function TextField({
  name,
  label,
  error,
  hint,
  required,
  className,
  type = "text",
  defaultValue,
  autoComplete,
  maxLength,
  inputMode,
  onChange,
  placeholder,
  showOptional,
}: Input & {
  type?: "text" | "email" | "password";
  defaultValue?: string;
  autoComplete?: string;
  maxLength?: number;
  inputMode?: "numeric" | "text" | "email";
  onChange?: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} showOptional={showOptional} />
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        maxLength={maxLength}
        inputMode={inputMode}
        placeholder={placeholder}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(inputBase, "h-[55px]")}
      />
      <Describe id={id} hint={hint} error={error} />
    </div>
  );
}

export function TextArea({
  name,
  label,
  error,
  hint,
  required,
  className,
  defaultValue,
  maxLength,
  rows = 6,
  placeholder,
  showOptional,
}: Input & { defaultValue?: string; maxLength: number; rows?: number }) {
  const id = useId();
  const [count, setCount] = useState(defaultValue?.length ?? 0);
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} showOptional={showOptional} />
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        defaultValue={defaultValue}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => setCount(e.target.value.length)}
        aria-invalid={error ? true : undefined}
        aria-describedby={[describedBy(id, hint, error), `${id}-count`].filter(Boolean).join(" ")}
        className={cn(inputBase, "resize-y py-3.5 leading-[1.6]")}
      />
      <p id={`${id}-count`} className="mt-1 text-right text-xs text-ink/70">
        {count} / {maxLength} characters
      </p>
      <Describe id={id} hint={hint} error={error} />
    </div>
  );
}

export function SelectField({
  name,
  label,
  error,
  hint,
  required,
  className,
  defaultValue,
  options,
  placeholder = "Choose a topic",
  showOptional,
}: Input & { defaultValue?: string; options: { value: string; label: string }[] }) {
  const id = useId();
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} showOptional={showOptional} />
      <div className="relative">
        <select
          // A form reset returns a select to its first render: start again from the visitor's choice.
          key={defaultValue}
          id={id}
          name={name}
          required={required}
          defaultValue={defaultValue ?? ""}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(inputBase, "h-[55px] appearance-none pr-10")}
        >
          <option value="" disabled={required}>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Image
          src="/images/figma/icon-chevron.svg"
          alt=""
          width={10}
          height={6}
          unoptimized
          className="pointer-events-none absolute top-1/2 right-[17px] -translate-y-1/2"
        />
      </div>
      <Describe id={id} hint={hint} error={error} />
    </div>
  );
}

export function CheckboxField({
  name,
  label,
  error,
  hint,
  className,
  defaultChecked,
}: Omit<Common, "required"> & { defaultChecked?: boolean }) {
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className="mt-0.5 size-5 shrink-0 accent-royal"
        />
        <label htmlFor={id} className="text-sm text-ink">
          {label}
        </label>
      </div>
      <div className="pl-8">
        <Describe id={id} hint={hint} error={error} />
      </div>
    </div>
  );
}

/** The dashed "Choose a file" box. The real file input fills it, so clicking and dropping both work. */
export function FileField({ name, label, error, hint, required, className }: Common) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => {
    // The browser empties the input when the form resets, so the name shown must go too.
    const form = inputRef.current?.form;
    const clear = () => setChosen(null);
    form?.addEventListener("reset", clear);
    return () => form?.removeEventListener("reset", clear);
  }, []);
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} />
      <div
        className={cn(
          "relative flex items-center gap-3.5 rounded-[10px] border-[1.5px] border-dashed p-[18px] text-[15px] leading-[1.2] text-soft transition-colors hover:border-royal",
          "focus-within:border-royal focus-within:ring-2 focus-within:ring-royal/30",
          error ? "border-red-700" : "border-[#b3bedd]",
        )}
      >
        <Image src="/images/figma/icon-upload.svg" alt="" width={24} height={24} unoptimized />
        <span className="min-w-0 truncate" aria-live="polite">
          {chosen ?? (
            <>
              <strong className="font-bold text-royal">Choose a file</strong> or drop it here
            </>
          )}
        </span>
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif"
          required={required}
          onChange={(e) => setChosen(e.target.files?.[0]?.name ?? null)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </div>
      <Describe id={id} hint={hint} error={error} />
    </div>
  );
}
