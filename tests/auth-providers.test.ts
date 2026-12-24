import test from "node:test";
import assert from "node:assert/strict";
import { getConfiguredEmailProvider, isGoogleAuthConfigured } from "../lib/auth/providers";

test("Google OAuth is available only when both server credentials are present", () => {
  assert.equal(isGoogleAuthConfigured({ AUTH_GOOGLE_ID: "client-id" }), false);
  assert.equal(
    isGoogleAuthConfigured({ AUTH_GOOGLE_ID: "client-id", AUTH_GOOGLE_SECRET: "client-secret" }),
    true,
  );
  assert.equal(
    isGoogleAuthConfigured({ AUTH_GOOGLE_ID: " ", AUTH_GOOGLE_SECRET: "client-secret" }),
    false,
  );
});

test("email provider selection honors the explicit provider", () => {
  const env = {
    EMAIL_FROM: "AllJobMitra <noreply@example.com>",
    RESEND_API_KEY: "resend-key",
    SMTP_HOST: "smtp.example.com",
    SMTP_PORT: "587",
    SMTP_USER: "user",
    SMTP_PASSWORD: "password",
  };

  assert.equal(getConfiguredEmailProvider({ ...env, EMAIL_PROVIDER: "smtp" }), "smtp");
  assert.equal(getConfiguredEmailProvider({ ...env, EMAIL_PROVIDER: "resend" }), "resend");
  assert.equal(getConfiguredEmailProvider({ ...env, EMAIL_PROVIDER: "other" }), null);
});

test("email provider selection falls back only to a fully configured provider", () => {
  assert.equal(getConfiguredEmailProvider({ EMAIL_FROM: "noreply@example.com", RESEND_API_KEY: "key" }), "resend");
  assert.equal(
    getConfiguredEmailProvider({
      EMAIL_FROM: "noreply@example.com",
      SMTP_HOST: "smtp.example.com",
      SMTP_PORT: "587",
      SMTP_USER: "user",
      SMTP_PASSWORD: "password",
    }),
    "smtp",
  );
  assert.equal(getConfiguredEmailProvider({ EMAIL_FROM: "noreply@example.com" }), null);
});
