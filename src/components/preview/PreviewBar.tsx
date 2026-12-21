import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { LivePreviewRefresh } from "./LivePreviewRefresh";

async function exitPreview() {
  "use server";
  (await draftMode()).disable();
  redirect("/");
}

/** Shown only in Draft Mode: tells the editor they are seeing unpublished copy. */
export async function PreviewBar() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <>
      <LivePreviewRefresh />
      <aside
        role="status"
        className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center gap-4 bg-black/85 px-4 py-2 text-sm text-white"
      >
        <span>Draft preview: this page shows unpublished changes.</span>
        <form action={exitPreview}>
          <button type="submit" className="underline underline-offset-2">
            Exit preview
          </button>
        </form>
      </aside>
    </>
  );
}
