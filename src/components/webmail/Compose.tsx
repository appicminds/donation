"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getContacts } from "@/lib/mail/actions";
import { ClipIcon, CloseIcon, ExpandIcon, MinimizeIcon } from "./icons";

/** What opens a compose window: a new message, a reply or a forward. */
export type ComposeDraft = {
  to?: string[];
  cc?: string[];
  subject?: string;
  /** HTML placed under the cursor and signature (the quoted original). */
  quoteHtml?: string;
  relatedMessageId?: number;
  mode?: "new" | "reply" | "forward";
  forwardFiles?: { id: number; filename: string; size?: number | null }[];
  /** The whole body, as it was (used when a send is undone or fails). */
  bodyHtml?: string;
  files?: File[];
};

type Ctx = { open: (d?: ComposeDraft) => void; isOpen: boolean };
const ComposeContext = createContext<Ctx>({ open: () => {}, isOpen: false });
export const useCompose = () => useContext(ComposeContext);

type Toast = { text: string; action?: { label: string; run: () => void } } | null;
const ToastContext = createContext<(t: Toast, ms?: number) => void>(() => {});
export const useToast = () => useContext(ToastContext);

const UNDO_SECONDS = 5;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function ComposeProvider({ children, signature }: { children: ReactNode; signature: string }) {
  const [draft, setDraft] = useState<(ComposeDraft & { key: number }) | null>(null);
  const [toast, setToastState] = useState<Toast>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((t: Toast, ms = 6000) => {
    clearTimeout(toastTimer.current);
    setToastState(t);
    if (t && ms > 0) toastTimer.current = setTimeout(() => setToastState(null), ms);
  }, []);

  const open = useCallback((d: ComposeDraft = {}) => setDraft({ ...d, key: Date.now() }), []);
  const ctx = useMemo(() => ({ open, isOpen: Boolean(draft) }), [open, draft]);

  return (
    <ComposeContext.Provider value={ctx}>
      <ToastContext.Provider value={showToast}>
        {children}
        {draft && (
          <Composer
            key={draft.key}
            draft={draft}
            signature={signature}
            onClose={() => setDraft(null)}
            onReopen={(d) => setDraft({ ...d, key: Date.now() })}
          />
        )}
        {toast && (
          <div
            role="status"
            className="fixed bottom-6 left-6 z-50 flex items-center gap-4 rounded-md bg-[#16164f] px-5 py-3 text-sm text-white shadow-lg"
          >
            <span>{toast.text}</span>
            {toast.action && (
              <button
                type="button"
                onClick={toast.action.run}
                className="font-semibold text-lilac hover:underline focus-visible:outline-2"
              >
                {toast.action.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => setToastState(null)}
              aria-label="Dismiss"
              className="opacity-70 hover:opacity-100"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
        )}
      </ToastContext.Provider>
    </ComposeContext.Provider>
  );
}

function initialBody(d: ComposeDraft, signature: string) {
  if (d.bodyHtml !== undefined) return d.bodyHtml;
  const sig = signature.trim()
    ? `<p><br></p><div data-signature>-- <br>${escapeHtml(signature.trim()).replace(/\n/g, "<br>")}</div>`
    : "";
  return `<p><br></p>${sig}${d.quoteHtml ? `<p><br></p>${d.quoteHtml}` : ""}`;
}

const looksLikeEmail = (s: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s.match(/<([^<>]+)>/)?.[1] ?? s);

function Composer({
  draft,
  signature,
  onClose,
  onReopen,
}: {
  draft: ComposeDraft;
  signature: string;
  onClose: () => void;
  onReopen: (d: ComposeDraft) => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [to, setTo] = useState<string[]>(draft.to ?? []);
  const [cc, setCc] = useState<string[]>(draft.cc ?? []);
  const [bcc, setBcc] = useState<string[]>([]);
  const [showCc, setShowCc] = useState(Boolean(draft.cc?.length));
  const [subject, setSubject] = useState(draft.subject ?? "");
  const [files, setFiles] = useState<File[]>(draft.files ?? []);
  const [forwardFiles, setForwardFiles] = useState(draft.forwardFiles ?? []);
  const [mode, setMode] = useState<"normal" | "min" | "max">("normal");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [contacts, setContacts] = useState<string[]>([]);
  const editor = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editor.current) editor.current.innerHTML = initialBody(draft, signature);
    if (draft.mode === "reply" && editor.current) {
      editor.current.focus();
      const sel = window.getSelection();
      sel?.selectAllChildren(editor.current.firstChild ?? editor.current);
      sel?.collapseToStart();
    } else firstField.current?.focus();
    getContacts().then(setContacts, () => {});
    // Only once per window.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isEmpty = () =>
    !to.length &&
    !cc.length &&
    !subject.trim() &&
    !files.length &&
    (editor.current?.innerText.trim() ?? "") === (signature.trim() ? `-- \n${signature.trim()}` : "");

  const close = () => {
    if (!isEmpty() && !window.confirm("Discard this message?")) return;
    onClose();
  };

  const exec = (cmd: string, value?: string) => {
    editor.current?.focus();
    document.execCommand(cmd, false, value);
  };

  const addLink = () => {
    const url = window.prompt("Link address (https://…)");
    if (url && /^(https?:\/\/|mailto:)/i.test(url.trim())) exec("createLink", url.trim());
  };

  const send = () => {
    const pending = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value.trim();
    const allTo = [...to, ...(pending("compose-to") ? [pending("compose-to")!] : [])];
    const allCc = [...cc, ...(pending("compose-cc") ? [pending("compose-cc")!] : [])];
    const allBcc = [...bcc, ...(pending("compose-bcc") ? [pending("compose-bcc")!] : [])];
    if (!allTo.length) return setError("Please specify at least one recipient.");
    const bad = [...allTo, ...allCc, ...allBcc].filter((a) => !looksLikeEmail(a));
    if (bad.length) return setError(`Please check: ${bad.join(", ")}`);
    if (!subject.trim() && !window.confirm("Send this message without a subject?")) return;
    const size = files.reduce((n, f) => n + f.size, 0);
    if (size > 35 * 1024 * 1024) return setError("Attachments add up to more than 35 MB.");

    const form = new FormData();
    form.set("to", allTo.join(", "));
    form.set("cc", allCc.join(", "));
    form.set("bcc", allBcc.join(", "));
    form.set("subject", subject);
    form.set("html", editor.current?.innerHTML ?? "");
    form.set("mode", draft.mode ?? "new");
    if (draft.relatedMessageId) form.set("relatedMessageId", String(draft.relatedMessageId));
    for (const f of files) form.append("files", f);
    for (const f of forwardFiles) form.append("forwardAttachmentIds", String(f.id));
    const reopenWith: ComposeDraft = {
      ...draft,
      to: allTo,
      cc: allCc,
      subject,
      forwardFiles,
      files,
      bodyHtml: editor.current?.innerHTML ?? "",
    };

    onClose();
    // Undo send: the request only goes out when the countdown ends.
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      toast({ text: "Sending…" }, 0);
      try {
        const res = await fetch("/webmail/send", { method: "POST", body: form });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; threadId?: number };
        if (!res.ok || !data.ok) throw new Error(data.error ?? "The message was not sent.");
        toast({
          text: "Message sent.",
          action: data.threadId
            ? { label: "View message", run: () => router.push(`/webmail/t/${data.threadId}`) }
            : undefined,
        });
        router.refresh();
      } catch (e) {
        toast({ text: e instanceof Error ? e.message : "The message was not sent." }, 10000);
        onReopen(reopenWith);
      }
    }, UNDO_SECONDS * 1000);
    toast(
      {
        text: "Sending…",
        action: {
          label: "Undo",
          run: () => {
            cancelled = true;
            clearTimeout(timer);
            toast({ text: "Sending undone." }, 3000);
            onReopen(reopenWith);
          },
        },
      },
      UNDO_SECONDS * 1000,
    );
  };

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      send();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  const title =
    subject.trim() || (draft.mode === "reply" ? "Reply" : draft.mode === "forward" ? "Forward" : "New Message");
  const frame =
    mode === "max"
      ? "fixed inset-4 sm:inset-10 z-40"
      : mode === "min"
        ? "fixed bottom-0 right-4 z-40 w-72"
        : "fixed inset-0 z-40 sm:inset-auto sm:bottom-0 sm:right-6 sm:h-[min(560px,85dvh)] sm:w-[min(540px,95vw)]";

  return (
    <>
      {mode === "max" && <div className="fixed inset-0 z-30 bg-[#16164f]/40" onClick={() => setMode("normal")} />}
      <section
        aria-label={title}
        onKeyDown={onKey}
        className={`${frame} flex flex-col overflow-hidden bg-white shadow-[0_8px_30px_rgba(0,0,0,.3)] sm:rounded-t-xl ${mode === "max" ? "rounded-xl" : ""}`}
      >
        <header
          className="flex cursor-pointer items-center gap-2 bg-[#eceff8] px-4 py-2.5 text-sm font-medium text-heading"
          onClick={() => setMode(mode === "min" ? "normal" : "min")}
        >
          <h2 className="flex-1 truncate font-sans text-sm font-medium">{title}</h2>
          <button
            type="button"
            aria-label={mode === "min" ? "Restore" : "Minimize"}
            className="hidden rounded p-0.5 hover:bg-[#16164f]/10 sm:block"
            onClick={(e) => {
              e.stopPropagation();
              setMode(mode === "min" ? "normal" : "min");
            }}
          >
            <MinimizeIcon className="size-4" />
          </button>
          <button
            type="button"
            aria-label={mode === "max" ? "Exit full screen" : "Full screen"}
            className="hidden rounded p-0.5 hover:bg-[#16164f]/10 sm:block"
            onClick={(e) => {
              e.stopPropagation();
              setMode(mode === "max" ? "normal" : "max");
            }}
          >
            <ExpandIcon className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Save and close"
            className="rounded p-0.5 hover:bg-[#16164f]/10"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
          >
            <CloseIcon className="size-4" />
          </button>
        </header>

        <div className={`flex min-h-0 flex-1 flex-col ${mode === "min" ? "hidden" : ""}`}>
          <RecipientField
            id="compose-to"
            label="To"
            values={to}
            onChange={setTo}
            contacts={contacts}
            inputRef={firstField}
            trailing={
              !showCc && (
                <button
                  type="button"
                  className="text-xs text-heading/70 hover:underline"
                  onClick={() => setShowCc(true)}
                >
                  Cc Bcc
                </button>
              )
            }
          />
          {showCc && (
            <>
              <RecipientField id="compose-cc" label="Cc" values={cc} onChange={setCc} contacts={contacts} />
              <RecipientField id="compose-bcc" label="Bcc" values={bcc} onChange={setBcc} contacts={contacts} />
            </>
          )}
          <input
            aria-label="Subject"
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={300}
            className="mx-4 border-b border-[#16164f]/10 py-2 text-sm outline-none focus:border-violet"
          />

          <div
            className={`relative min-h-0 flex-1 overflow-y-auto ${dragging ? "bg-[#252580]/5 outline-2 outline-dashed outline-violet" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const dropped = Array.from(e.dataTransfer.files);
              setFiles((f) => [...f, ...dropped]);
            }}
          >
            <div
              ref={editor}
              role="textbox"
              aria-multiline="true"
              aria-label="Message body"
              contentEditable
              suppressContentEditableWarning
              className="webmail-editor min-h-40 px-4 py-3 text-sm leading-relaxed outline-none"
            />
            {(files.length > 0 || forwardFiles.length > 0) && (
              <ul className="flex flex-wrap gap-2 px-4 pb-3">
                {forwardFiles.map((f) => (
                  <FileChip
                    key={`fw-${f.id}`}
                    name={f.filename}
                    size={f.size ?? undefined}
                    onRemove={() => setForwardFiles((l) => l.filter((x) => x.id !== f.id))}
                  />
                ))}
                {files.map((f, i) => (
                  <FileChip
                    key={`${f.name}-${i}`}
                    name={f.name}
                    size={f.size}
                    onRemove={() => setFiles((l) => l.filter((_, j) => j !== i))}
                  />
                ))}
              </ul>
            )}
          </div>

          {error && (
            <p role="alert" className="mx-4 mb-2 rounded bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          )}

          <footer className="flex items-center gap-1 border-t border-[#16164f]/5 px-3 py-2.5">
            <button
              type="button"
              onClick={send}
              className="rounded-full bg-royal px-6 py-2 text-sm font-semibold text-cream hover:bg-[#1b1b66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              Send
            </button>
            <div className="ml-2 flex items-center gap-0.5 text-heading/70" role="toolbar" aria-label="Formatting">
              <ToolButton label="Bold (Ctrl+B)" onClick={() => exec("bold")}>
                <b>B</b>
              </ToolButton>
              <ToolButton label="Italic (Ctrl+I)" onClick={() => exec("italic")}>
                <i className="font-serif">I</i>
              </ToolButton>
              <ToolButton label="Underline (Ctrl+U)" onClick={() => exec("underline")}>
                <u>U</u>
              </ToolButton>
              <ToolButton label="Bulleted list" onClick={() => exec("insertUnorderedList")}>
                •≡
              </ToolButton>
              <ToolButton label="Numbered list" onClick={() => exec("insertOrderedList")}>
                1.
              </ToolButton>
              <ToolButton label="Quote" onClick={() => exec("formatBlock", "blockquote")}>
                ”
              </ToolButton>
              <ToolButton label="Insert link" onClick={addLink}>
                🔗
              </ToolButton>
              <ToolButton label="Attach files" onClick={() => fileInput.current?.click()}>
                <ClipIcon className="size-5" />
              </ToolButton>
            </div>
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              onChange={(e) => {
                const picked = Array.from(e.target.files ?? []); // copy before the input is cleared
                setFiles((f) => [...f, ...picked]);
                e.target.value = "";
              }}
            />
            <span className="ml-auto hidden text-xs text-heading/50 sm:inline">Ctrl+Enter to send</span>
          </footer>
        </div>
      </section>
    </>
  );
}

function ToolButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="grid size-8 place-items-center rounded text-sm hover:bg-[#16164f]/5 focus-visible:outline-2 focus-visible:outline-violet"
    >
      {children}
    </button>
  );
}

export const formatSize = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

function FileChip({ name, size, onRemove }: { name: string; size?: number; onRemove: () => void }) {
  return (
    <li className="flex max-w-full items-center gap-2 rounded bg-[#eceff8] px-3 py-1.5 text-xs">
      <ClipIcon className="size-4 shrink-0 text-heading/60" />
      <span className="truncate font-medium text-[#252580]">{name}</span>
      {size !== undefined && <span className="shrink-0 text-heading/60">({formatSize(size)})</span>}
      <button
        type="button"
        aria-label={`Remove ${name}`}
        onClick={onRemove}
        className="rounded p-0.5 hover:bg-[#16164f]/10"
      >
        <CloseIcon className="size-3.5" />
      </button>
    </li>
  );
}

function RecipientField({
  id,
  label,
  values,
  onChange,
  contacts,
  inputRef,
  trailing,
}: {
  id: string;
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  contacts: string[];
  inputRef?: React.Ref<HTMLInputElement>;
  trailing?: ReactNode;
}) {
  const [text, setText] = useState("");
  const commit = (raw: string) => {
    const parts = raw
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((p) => !values.includes(p));
    if (parts.length) onChange([...values, ...parts]);
    setText("");
  };
  return (
    <div className="mx-4 flex flex-wrap items-center gap-1 border-b border-[#16164f]/10 py-1.5 text-sm focus-within:border-violet">
      <label htmlFor={id} className="mr-1 text-heading/60">
        {label}
      </label>
      {values.map((v) => (
        <span
          key={v}
          className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${
            looksLikeEmail(v) ? "border-[#16164f]/15 bg-white" : "border-red-400 bg-red-50 text-red-800"
          }`}
        >
          {v}
          <button
            type="button"
            aria-label={`Remove ${v}`}
            onClick={() => onChange(values.filter((x) => x !== v))}
            className="rounded-full hover:bg-[#16164f]/10"
          >
            <CloseIcon className="size-3.5" />
          </button>
        </span>
      ))}
      <input
        id={id}
        ref={inputRef}
        list={`${id}-list`}
        value={text}
        autoComplete="off"
        onChange={(e) => {
          const v = e.target.value;
          if (/[,;]\s*$/.test(v)) commit(v);
          else setText(v);
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === "Tab") && text.trim()) {
            e.preventDefault();
            commit(text);
          }
          if (e.key === "Backspace" && !text && values.length) onChange(values.slice(0, -1));
        }}
        onBlur={() => text.trim() && commit(text)}
        onPaste={(e) => {
          const t = e.clipboardData.getData("text");
          if (/[,;\n]/.test(t)) {
            e.preventDefault();
            commit(t.replace(/\n/g, ","));
          }
        }}
        className="min-w-32 flex-1 py-1 outline-none"
      />
      <datalist id={`${id}-list`}>
        {contacts.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      {trailing}
    </div>
  );
}
