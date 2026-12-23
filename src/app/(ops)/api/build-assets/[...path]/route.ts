import { assetType, findBuildAsset } from "@/lib/buildAssets";
import { hasDatabase, payloadClient } from "@/lib/cms";

/** A script, style or font from another recent build. See src/lib/buildAssets.ts. */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = (await params).path.join("/");
  const type = assetType(file);
  let content: Buffer | null = null;
  if (type && file.length <= 300 && hasDatabase()) {
    try {
      content = await findBuildAsset(await payloadClient(), file);
    } catch (err) {
      console.error("build-assets: lookup failed", err);
      return new Response("Unavailable", { status: 503, headers: { "cache-control": "no-store" } });
    }
  }
  if (!type || !content) return new Response("Not Found", { status: 404, headers: { "cache-control": "no-store" } });
  return new Response(new Uint8Array(content), {
    headers: { "content-type": type, "cache-control": "public, max-age=31536000, immutable" },
  });
}
