import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/lib/cms", () => ({ hasDatabase: () => true, payloadClient: async () => ({ auth }) }));

const { getMailSession } = await import("./session");

type Who = { roles: string[]; hasTotp?: boolean; _strategy?: string };
const signIn = (who: Who | null) =>
  auth.mockResolvedValue({ user: who ? { id: 1, collection: "users", ...who } : null });

describe("getMailSession: 2-step for Webmail", () => {
  beforeEach(() => auth.mockReset());

  it("lets Mail-only staff in with a password when 2-step is off", async () => {
    signIn({ roles: ["mail"], _strategy: "local-jwt" });
    expect(await getMailSession()).toMatchObject({ ok: true, twoStepOn: false });
  });

  it("asks Mail-only staff who turned 2-step on for their code", async () => {
    signIn({ roles: ["mail"], hasTotp: true, _strategy: "local-jwt" });
    expect(await getMailSession()).toEqual({ ok: false, reason: "needs-2fa" });
  });

  it.each([[["super_admin"]], [["super_admin", "mail"]], [["editor", "mail"]]])(
    "refuses a password-only session for %j without 2-step set up",
    async (roles) => {
      signIn({ roles, _strategy: "local-jwt" });
      expect(await getMailSession()).toEqual({ ok: false, reason: "needs-2fa-setup" });
    },
  );

  it("asks enrolled super admins for their code", async () => {
    signIn({ roles: ["super_admin"], hasTotp: true, _strategy: "local-jwt" });
    expect(await getMailSession()).toEqual({ ok: false, reason: "needs-2fa" });
  });

  it("lets a super admin in once the code is entered", async () => {
    signIn({ roles: ["super_admin"], hasTotp: true, _strategy: "totp" });
    expect(await getMailSession()).toMatchObject({ ok: true, twoStepOn: true });
  });

  it("still refuses people without the Mail role, and signed-out visitors", async () => {
    signIn({ roles: ["editor"], hasTotp: true, _strategy: "totp" });
    expect(await getMailSession()).toEqual({ ok: false, reason: "no-role" });
    signIn(null);
    expect(await getMailSession()).toEqual({ ok: false, reason: "signed-out" });
  });
});
