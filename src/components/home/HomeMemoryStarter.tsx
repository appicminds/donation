import { LIMITS } from "@/lib/submissions/validation";

/**
 * Figma "Leave a message" card (node 18:367). It starts a memory here and
 * carries the name and message to the full form on the Tributes page, where
 * the visitor gives consent and the message is reviewed before it appears.
 */
export function HomeMemoryStarter({ ctaLabel, action }: { ctaLabel: string; action: string }) {
  const field =
    "block w-full rounded-[10px] border border-hairline bg-white px-4 text-[17px] text-ink placeholder:text-[#757575]/60 focus:border-violet focus:ring-2 focus:ring-violet/30 focus:outline-none";
  const label = "text-[14px] leading-[1.2] font-semibold text-mauve";
  return (
    <form
      action={action}
      method="get"
      aria-labelledby="home-share-title"
      className="flex flex-col items-start gap-[22px] self-start rounded-[20px] border border-hairline bg-white p-6 sm:p-11"
    >
      <h3 id="home-share-title" className="font-display text-[32px] leading-[1.3] text-ink">
        Leave a message
      </h3>
      <div className="flex w-full flex-col gap-2">
        <label htmlFor="home-memory-name" className={label}>
          Your name
        </label>
        <input
          id="home-memory-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={LIMITS.name}
          placeholder="Full name"
          className={`${field} h-[57px]`}
        />
      </div>
      <div className="flex w-full flex-col gap-2">
        <label htmlFor="home-memory-message" className={label}>
          Your memory or message
        </label>
        <textarea
          id="home-memory-message"
          name="message"
          maxLength={LIMITS.memory}
          placeholder="Share a cherished memory of Comfort…"
          className={`${field} h-[194.17px] resize-none py-3.5 leading-[27.2px]`}
        />
      </div>
      <button
        type="submit"
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-gold-button px-7 py-[17px] text-base leading-[1.2] font-semibold whitespace-nowrap text-black transition-[filter] hover:brightness-105"
      >
        {ctaLabel} <span aria-hidden="true">&nbsp;→</span>
      </button>
    </form>
  );
}
