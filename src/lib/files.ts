/**
 * Payload gives uploads a full address on the site's own domain
 * (https://…/api/media/file/…). next/image only accepts paths on this site
 * unless remote hosts are configured, so keep just the path for our own files.
 */
export function localFileSrc(url: string): string {
  if (url.startsWith("/")) return url;
  try {
    const { pathname, search } = new URL(url);
    return pathname.startsWith("/api/") ? pathname + search : url;
  } catch {
    return url;
  }
}
