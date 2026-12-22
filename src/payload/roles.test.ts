import { describe, expect, it } from "vitest";
import { hasRole, isMailOnly } from "./roles";

describe("isMailOnly", () => {
  it("is true only when Mail is the sole role", () => {
    expect(isMailOnly(["mail"])).toBe(true);
    expect(isMailOnly(["mail", "mail"])).toBe(true);
  });
  it("is false for super admins and for Mail with any other role", () => {
    expect(isMailOnly(["super_admin"])).toBe(false);
    expect(isMailOnly(["super_admin", "mail"])).toBe(false);
    expect(isMailOnly(["editor", "mail"])).toBe(false);
    expect(isMailOnly(["finance"])).toBe(false);
  });
  it("is false with no roles", () => {
    expect(isMailOnly([])).toBe(false);
    expect(isMailOnly(undefined)).toBe(false);
    expect(isMailOnly(null)).toBe(false);
  });
  it("differs from hasRole, which lets super admins through", () => {
    expect(hasRole({ roles: ["super_admin"] } as never, "mail")).toBe(true);
    expect(isMailOnly(["super_admin"])).toBe(false);
  });
});
