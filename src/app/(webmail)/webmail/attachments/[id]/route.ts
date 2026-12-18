import { readMailFile } from "@/lib/mail/files";
import { getMailSession } from "@/lib/mail/session";

/** GET /webmail/attachments/:id — the owner's attachment, always as a download (never rendered inline). */
export async function GET(_request: Request, ctx: RouteContext<"/webmail/attachments/[id]">) {
  const s = await getMailSession();
  if (!s.ok) return new Response("Not found", { status: 404 });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return new Response("Not found", { status: 404 });

  const found = await s.payload.find({
    collection: "mail-attachments",
    overrideAccess: true,
    depth: 0,
    limit: 1,
    where: { and: [{ id: { equals: id } }, { owner: { equals: s.user.id } }] },
  });
  const file = found.docs[0];
  if (!file) return new Response("Not found", { status: 404 });

  let bytes: Buffer;
  try {
    bytes = await readMailFile(file.storageKey);
  } catch {
    return new Response("The file is missing", { status: 410 });
  }
  const name = file.filename.replace(/[^\w.\- ()]/g, "_");
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
