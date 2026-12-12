/** Browser-safe helpers for showing a message (no sanitizer here: bodies arrive already cleaned). */

/**
 * The document placed in the iframe. Its CSP is a second lock: no scripts at all,
 * and remote images (including CSS backgrounds) only when the reader allowed them.
 */
export function emailDocument(body: string, opts: { showImages?: boolean } = {}): string {
  const img = opts.showImages ? "data: https: http:" : "data:";
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${img}; style-src 'unsafe-inline'; font-src data:">
<base target="_blank">
<style>body{margin:0;padding:4px 2px;font:14px/1.5 Arial,Helvetica,sans-serif;color:#202124;word-wrap:break-word;overflow-wrap:anywhere}img{max-width:100%;height:auto}img[data-blocked-src]{display:none}table{max-width:100%}pre{white-space:pre-wrap}blockquote{margin:0 0 0 .8ex;border-left:1px solid #ccc;padding-left:1ex}</style>
</head><body>${body}</body></html>`;
}

/** Plain-text messages shown as HTML: escaped, with links clickable and line breaks kept. */
export function textToHtml(text: string): string {
  const escaped = text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
  return `<div style="white-space:pre-wrap">${escaped.replace(
    /\bhttps?:\/\/[^\s<>"']+/g,
    (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer nofollow">${u}</a>`,
  )}</div>`;
}
