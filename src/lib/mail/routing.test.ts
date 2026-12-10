import { describe, expect, it } from "vitest";
import { folderAfterIncoming, nextMailStatus, pickThread, routeRecipients, spamVerdict } from "./routing";

const boxes = [
  { userId: 1, localPart: "ali", catchAll: false },
  { userId: 2, localPart: "hello", catchAll: true },
];

describe("routeRecipients", () => {
  it("delivers to matching mailboxes, including +tags and display-name forms", () => {
    expect(routeRecipients(["Ali <ali+x@fund.org>", "someone@else.org"], boxes, "fund.org")).toEqual([1]);
  });
  it("sends unknown addresses on our domain to catch-all", () => {
    expect(routeRecipients(["nobody@fund.org", "ali@fund.org"], boxes, "fund.org").sort()).toEqual([1, 2]);
  });
  it("returns nobody when no address is ours", () => {
    expect(routeRecipients(["a@other.org"], boxes, "fund.org")).toEqual([]);
  });
});

describe("pickThread", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  it("joins a recent thread with the same correspondent", () => {
    const t = { id: 5, participants: ["Bob@x.org"], lastMessageAt: "2026-12-01T00:00:00Z" };
    expect(pickThread([t], "bob@x.org", now)).toBe(t);
  });
  it("does not join an old thread or a stranger's thread", () => {
    expect(
      pickThread([{ participants: ["bob@x.org"], lastMessageAt: "2026-09-01T00:00:00Z" }], "bob@x.org", now),
    ).toBeNull();
    expect(
      pickThread([{ participants: ["carol@x.org"], lastMessageAt: "2026-12-09T00:00:00Z" }], "bob@x.org", now),
    ).toBeNull();
  });
});

describe("folders and statuses", () => {
  it("brings replies back to the inbox but leaves trash and spam alone", () => {
    expect(folderAfterIncoming("archive", false)).toBe("inbox");
    expect(folderAfterIncoming("sent", false)).toBe("inbox");
    expect(folderAfterIncoming("trash", false)).toBe("trash");
    expect(folderAfterIncoming("spam", false)).toBe("spam");
  });
  it("only moves delivery status forward", () => {
    expect(nextMailStatus("delivered", "sent")).toBe("delivered");
    expect(nextMailStatus("sent", "bounced")).toBe("bounced");
    expect(nextMailStatus("bounced", "delivered")).toBe("bounced");
  });
  it("flags failed authentication as spam", () => {
    expect(spamVerdict({ "Authentication-Results": "mx; spf=pass; dkim=pass; dmarc=fail" })).toBe("dmarc-fail");
    expect(spamVerdict({ "X-Spam-Flag": "YES" })).toBe("spam-flag");
    expect(spamVerdict({ "authentication-results": "spf=pass dkim=pass dmarc=pass" })).toBeNull();
  });
});
