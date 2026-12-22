import type { Config, Plugin } from "payload";

/**
 * Staff-facing wording for sign-in and two-step verification.
 *
 * payload-totp spreads its own English strings over `config.i18n`, so these
 * overrides only stick when applied after that plugin. This plugin touches
 * nothing but translations, so it can safely run after it.
 */
const TOTP_EN = {
  verify: { title: "Two-step verification" },
  setup: {
    title: "Set up two-step verification",
    description:
      "Every staff account confirms sign-in with an authenticator app, such as Google Authenticator, Microsoft Authenticator or 1Password. Scan this QR code with the app, then type the code it shows.",
    enterCode: "Enter the {digits}-digit code from your authenticator app.",
  },
};

export const authCopy: Plugin = (config: Config): Config => {
  const translations = config.i18n?.translations ?? {};
  const en = (translations.en ?? {}) as Record<string, Record<string, unknown>>;
  const totp = (en.totpPlugin ?? {}) as { setup?: object; verify?: object };
  return {
    ...config,
    i18n: {
      ...config.i18n,
      translations: {
        ...translations,
        en: {
          ...en,
          authentication: { ...en.authentication, login: "Sign in" },
          totpPlugin: {
            ...totp,
            verify: { ...totp.verify, ...TOTP_EN.verify },
            setup: { ...totp.setup, ...TOTP_EN.setup },
          },
        },
      },
    },
  };
};
