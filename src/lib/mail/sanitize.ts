import sanitizeHtml from "sanitize-html";

/**
 * Received HTML is shown in a sandboxed iframe without scripts, but is also
 * cleaned here: no scripts, forms, embeds or event handlers; links open in a
 * new tab; remote images are hidden until the reader asks for them (they let
 * senders track when a message is opened).
 */
export type SanitizedEmail = { html: string; blockedImages: number };

const isRemote = (src: string) => /^(https?:)?\/\//i.test(src.trim());

export function sanitizeEmailHtml(html: string, opts: { showImages?: boolean } = {}): SanitizedEmail {
  let blockedImages = 0;
  const clean = sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "style",
      "center",
      "font",
      "span",
      "u",
      "s",
      "strike",
      "small",
      "big",
      "sup",
      "sub",
      "colgroup",
      "col",
    ],
    allowVulnerableTags: true, // <style>: harmless inside the script-less sandbox, and emails rely on it
    allowedAttributes: {
      "*": ["style", "class", "align", "valign", "width", "height", "bgcolor", "color", "dir", "title", "lang"],
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "width", "height", "border", "data-blocked-src"],
      font: ["face", "size", "color"],
      table: ["border", "cellpadding", "cellspacing", "role"],
      td: ["colspan", "rowspan", "nowrap"],
      th: ["colspan", "rowspan", "nowrap", "scope"],
      col: ["span"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" },
      }),
      img: (tagName, attribs) => {
        if (!opts.showImages && attribs.src && isRemote(attribs.src)) {
          blockedImages++;
          const { src, ...rest } = attribs;
          return { tagName, attribs: { ...rest, "data-blocked-src": src } };
        }
        return { tagName, attribs };
      },
    },
  });
  return { html: clean, blockedImages };
}

export { emailDocument, textToHtml } from "./document";
