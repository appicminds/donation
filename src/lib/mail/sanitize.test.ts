import { describe, expect, it } from "vitest";
import { emailDocument, sanitizeEmailHtml, textToHtml } from "./sanitize";

describe("sanitizeEmailHtml", () => {
  it("removes scripts, handlers, forms and javascript links", () => {
    const { html } = sanitizeEmailHtml(
      '<p onclick="x()">Hi<script>alert(1)</script></p><form><input></form><a href="javascript:alert(1)">x</a><iframe src="https://e.vil"></iframe>',
    );
    expect(html).not.toMatch(/script|onclick|<form|<input|javascript:|iframe/i);
    expect(html).toContain("Hi");
  });

  it("opens links in a new tab", () => {
    expect(sanitizeEmailHtml('<a href="https://x.org">x</a>').html).toContain('target="_blank"');
  });

  it("blocks remote images until allowed, keeps embedded ones", () => {
    const src = '<img src="https://track.er/p.gif"><img src="data:image/png;base64,AAAA">';
    const blocked = sanitizeEmailHtml(src);
    expect(blocked.blockedImages).toBe(1);
    expect(blocked.html).not.toMatch(/ src="https/);
    expect(blocked.html).toContain("data:image/png");
    const shown = sanitizeEmailHtml(src, { showImages: true });
    expect(shown.blockedImages).toBe(0);
    expect(shown.html).toContain('src="https://track.er/p.gif"');
  });

  it("locks the iframe document with a CSP", () => {
    expect(emailDocument("x")).toContain("img-src data:;");
    expect(emailDocument("x", { showImages: true })).toContain("img-src data: https:");
  });

  it("escapes plain text and links URLs", () => {
    const h = textToHtml("<b>hi</b> https://x.org/a?b=1");
    expect(h).toContain("&lt;b&gt;");
    expect(h).toContain('href="https://x.org/a?b=1"');
  });
});
