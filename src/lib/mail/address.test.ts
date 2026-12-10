import { describe, expect, it } from "vitest";
import {
  formatAddress,
  isValidLocalPart,
  localPartOf,
  messageIds,
  normalizeSubject,
  parseAddress,
  parseAddressList,
  parseSearch,
  replySubject,
  snippetOf,
} from "./address";

describe("addresses", () => {
  it("parses names, quotes and bare addresses", () => {
    expect(parseAddress("Ali Mensah <Ali@Example.org>")).toEqual({ name: "Ali Mensah", email: "ali@example.org" });
    expect(parseAddress('"Kwaw, Ama" <ama@example.org>')).toEqual({ name: "Kwaw, Ama", email: "ama@example.org" });
    expect(parseAddress("x@y.co")).toEqual({ email: "x@y.co" });
    expect(parseAddress("not an address")).toBeNull();
  });

  it("splits lists on commas outside quotes, dedupes and reports invalid entries", () => {
    const r = parseAddressList('"Kwaw, Ama" <ama@example.org>, b@example.org; B@example.org, nope');
    expect(r.valid.map((a) => a.email)).toEqual(["ama@example.org", "b@example.org"]);
    expect(r.invalid).toEqual(["nope"]);
  });

  it("quotes names with special characters and strips header injection", () => {
    expect(formatAddress({ name: "Kwaw, Ama", email: "a@b.co" })).toBe('"Kwaw, Ama" <a@b.co>');
    expect(formatAddress({ name: "Evil\r\nBcc: x", email: "a@b.co" })).toBe('"EvilBcc: x" <a@b.co>');
  });

  it("validates mailbox names", () => {
    expect(isValidLocalPart("ali.mensah")).toBe(true);
    expect(isValidLocalPart("-ali")).toBe(false);
    expect(isValidLocalPart("a..b")).toBe(false);
    expect(isValidLocalPart("Ali")).toBe(false);
  });

  it("finds our local part and ignores +tags and other domains", () => {
    expect(localPartOf("Ali+news@Fund.org", "fund.org")).toBe("ali");
    expect(localPartOf("ali@other.org", "fund.org")).toBeNull();
  });
});

describe("subjects and snippets", () => {
  it("normalizes reply and forward prefixes", () => {
    expect(normalizeSubject("Re: FWD: re[2]:  Hello   World")).toBe("hello world");
    expect(replySubject("Re: Hi", "reply")).toBe("Re: Hi");
    expect(replySubject("Hi", "forward")).toBe("Fwd: Hi");
  });

  it("skips quoted lines in snippets", () => {
    expect(snippetOf("Thanks!\n> old text\nSee you")).toBe("Thanks! See you");
  });

  it("extracts message ids", () => {
    expect(messageIds("<a@b> <c@d>\r\n <e@f>")).toEqual(["<a@b>", "<c@d>", "<e@f>"]);
  });
});

describe("search", () => {
  it("parses Gmail-style operators", () => {
    const q = parseSearch('from:ali@x.org subject:"monthly report" has:attachment is:unread after:2026-01-01 budget');
    expect(q.from).toBe("ali@x.org");
    expect(q.subject).toBe("monthly report");
    expect(q.hasAttachment).toBe(true);
    expect(q.unread).toBe(true);
    expect(q.after?.toISOString().slice(0, 10)).toBe("2026-01-01");
    expect(q.text).toEqual(["budget"]);
  });
});
