type AuthUrlEnvironment = {
  AUTH_URL?: string;
  NEXT_PUBLIC_APP_URL?: string;
  NODE_ENV?: string;
};

export function getAuthBaseUrl(env: AuthUrlEnvironment = process.env): string | undefined {
  const configuredAuthUrl = env.AUTH_URL?.trim();
  if (configuredAuthUrl) return normalizeAuthUrl(configuredAuthUrl);

  if (env.NODE_ENV !== "production") return undefined;

  const publicAppUrl = env.NEXT_PUBLIC_APP_URL?.trim();
  if (!publicAppUrl) return undefined;

  return normalizeAuthUrl(new URL("/api/auth", publicAppUrl).toString());
}

function normalizeAuthUrl(value: string) {
  const url = new URL(value);
  return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
}
