import { describe, expect, it } from "vitest";
import { RESET_SUBJECT, rerouteRecipient, singleRecipient } from "./staffReroute";

const lookup = (map: Record<string, string>) => (login: string) => map[login] ?? null;

describe("singleRecipient", () => {
  it("reads strings, address objects and single-item lists", () => {
    expect(singleRecipient("Ali@Domain.org")).toBe("ali@domain.org");
    expect(singleRecipient({ name: "Ali", address: "ali@domain.org" })).toBe("ali@domain.org");
    expect(singleRecipient(["ali@domain.org"])).toBe("ali@domain.org");
  });
  it("gives up on several recipients or none", () => {
    expect(singleRecipient(["a@x.org", "b@x.org"])).toBeNull();
    expect(singleRecipient(undefined)).toBeNull();
  });
});

describe("rerouteRecipient", () => {
  const people = lookup({ "ali@domain.org": "ali.raza@gmail.com" });

  it("sends password emails to the personal address", () => {
    expect(rerouteRecipient({ to: "ali@domain.org", subject: RESET_SUBJECT }, people)).toBe("ali.raza@gmail.com");
  });
  it("leaves every other email alone", () => {
    expect(rerouteRecipient({ to: "ali@domain.org", subject: "New memory awaiting review" }, people)).toBeNull();
  });
  it("leaves accounts without a personal address alone", () => {
    expect(rerouteRecipient({ to: "admin@gmail.com", subject: RESET_SUBJECT }, people)).toBeNull();
  });
  it("does nothing when the personal address is the login itself", () => {
    expect(rerouteRecipient({ to: "a@x.org", subject: RESET_SUBJECT }, lookup({ "a@x.org": "A@x.org" }))).toBeNull();
  });
});
