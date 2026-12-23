import Image from "next/image";
import Link from "next/link";
import { SelectField, TextArea, TextField } from "@/components/forms/fields";
import { LIMITS, RELATIONSHIPS } from "@/lib/submissions/validation";

/**
 * Figma "Share Your Memory" card (node 18:367). It starts a memory here and
 * carries the details to the full form on the Tributes page, where the visitor
 * adds a photograph, gives consent and the message is reviewed before it appears.
 */
export function HomeMemoryStarter({ ctaLabel, action, note }: { ctaLabel: string; action: string; note: string }) {
  const label = "text-[14px] leading-[1.2] font-medium text-soft-muted";
  // The photograph is chosen on the full form: a file cannot travel in a link.
  const [path] = action.split("#");
  return (
    <form
      action={action}
      method="get"
      aria-labelledby="home-share-title"
      className="flex w-full flex-col items-stretch gap-[22px] self-start rounded-[20px] border border-hairline bg-white p-6 sm:p-11 lg:w-[667px] lg:shrink-0"
    >
      <h3 id="home-share-title" className="font-display text-[32px] leading-[1.3] text-ink">
        Share Your Memory
      </h3>
      <div className="grid gap-[22px] sm:grid-cols-2 sm:gap-4">
        <TextField
          name="name"
          label="Full Name"
          autoComplete="name"
          placeholder="Your full name"
          showOptional={false}
          maxLength={LIMITS.name}
        />
        <TextField
          name="country"
          label="Country"
          autoComplete="country-name"
          placeholder="Where you live"
          showOptional={false}
          maxLength={LIMITS.country}
        />
      </div>
      <SelectField
        name="relationship"
        label="Relationship to Comfort Kwaw"
        placeholder="Select your relationship"
        showOptional={false}
        options={RELATIONSHIPS.map((r) => ({ value: r, label: r }))}
      />
      <TextArea
        name="message"
        label="Your Tribute or Memory"
        placeholder="Share a conversation, a lesson or a moment you remember..."
        showOptional={false}
        maxLength={LIMITS.memory}
        rows={5}
      />
      <div className="flex flex-col gap-2">
        <p className={label}>Upload a Photograph (optional)</p>
        <Link
          href={`${path}#share`}
          className="flex items-center gap-3.5 rounded-[10px] border-[1.5px] border-dashed border-[#b3bedd] p-[18px] text-[15px] leading-[1.2] text-soft transition-colors hover:border-royal"
        >
          <Image src="/images/figma/icon-upload.svg" alt="" width={24} height={24} unoptimized />
          <span>
            <strong className="font-bold text-royal">Choose a file</strong> on the full form
          </span>
        </Link>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-[15px] leading-[1.2] text-[#1a1a48]">
        <span className="flex py-[3px] pr-[3px] pl-1">
          <input
            type="checkbox"
            name="anonymous"
            value="on"
            defaultChecked
            className="size-5 rounded-[5px] border border-[#767676] accent-royal"
          />
        </span>
        Remain Anonymous Publicly
      </label>
      {/* Sent only when the box above is unticked: the full form reads the first value. */}
      <input type="hidden" name="anonymous" value="off" />
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-gold-button px-7 py-[17px] text-base leading-[1.2] font-semibold whitespace-nowrap text-black transition-[filter] hover:brightness-105"
        >
          {ctaLabel} <span aria-hidden="true">&nbsp;→</span>
        </button>
        <p className="text-[14px] leading-[1.2] text-[#5b5b80]">{note}</p>
      </div>
    </form>
  );
}
