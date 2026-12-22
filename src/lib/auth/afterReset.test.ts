import { describe, expect, it } from "vitest";
import { afterResetTarget } from "./afterReset";

const token = (payload: object) =>
  ["eyJhbGciOiJIUzI1NiJ9", Buffer.from(JSON.stringify(payload)).toString("base64url"), "sig"].join(".");

describe("afterResetTarget", () => {
  it("sends Mail-only staff to Webmail", () => {
    expect(afterResetTarget(token({ roles: ["mail"] }))).toBe("/webmail/inbox");
  });
  it("sends everyone else to the admin, where 2-step setup is forced", () => {
    expect(afterResetTarget(token({ roles: ["super_admin"] }))).toBe("/admin");
    expect(afterResetTarget(token({ roles: ["editor", "mail"] }))).toBe("/admin");
    expect(afterResetTarget(token({ roles: ["super_admin", "mail"] }))).toBe("/admin");
    expect(afterResetTarget(token({ roles: ["editor"] }))).toBe("/admin");
    expect(afterResetTarget(token({}))).toBe("/admin");
  });
  it("falls back to the admin for missing or broken tokens", () => {
    expect(afterResetTarget(undefined)).toBe("/admin");
    expect(afterResetTarget("not-a-jwt")).toBe("/admin");
    expect(afterResetTarget("a.%%%.c")).toBe("/admin");
  });
});
