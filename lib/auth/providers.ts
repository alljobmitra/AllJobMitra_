type ProviderEnvironment = {
  [key: string]: string | undefined;
  AUTH_GOOGLE_ID?: string;
  AUTH_GOOGLE_SECRET?: string;
  EMAIL_PROVIDER?: string;
  EMAIL_FROM?: string;
  RESEND_API_KEY?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASSWORD?: string;
};

export type EmailProvider = "resend" | "smtp";

export function getGoogleAuthCredentials(env: ProviderEnvironment = process.env) {
  const clientId = env.AUTH_GOOGLE_ID?.trim();
  const clientSecret = env.AUTH_GOOGLE_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export function isGoogleAuthConfigured(env: ProviderEnvironment = process.env) {
  return getGoogleAuthCredentials(env) !== null;
}

export function getConfiguredEmailProvider(env: ProviderEnvironment = process.env): EmailProvider | null {
  const hasSender = Boolean(env.EMAIL_FROM?.trim());
  const resendConfigured = hasSender && Boolean(env.RESEND_API_KEY?.trim());
  const smtpConfigured =
    hasSender &&
    Boolean(env.SMTP_HOST?.trim()) &&
    Boolean(env.SMTP_PORT?.trim()) &&
    Boolean(env.SMTP_USER?.trim()) &&
    Boolean(env.SMTP_PASSWORD?.trim());
  const requestedProvider = env.EMAIL_PROVIDER?.trim().toLowerCase();

  if (requestedProvider === "resend") return resendConfigured ? "resend" : null;
  if (requestedProvider === "smtp") return smtpConfigured ? "smtp" : null;
  if (requestedProvider) return null;
  if (resendConfigured) return "resend";
  if (smtpConfigured) return "smtp";
  return null;
}
