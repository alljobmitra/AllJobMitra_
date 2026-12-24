# Deployment

## Environments

Maintain separate development, staging and production environments with separate databases, payment providers, SMTP accounts, storage buckets and Pusher credentials.

## Vercel

1. Import the existing repository.
2. Configure all server-side environment variables from `.env.example`.
3. Configure `NEXT_PUBLIC_APP_URL` as the exact public HTTPS origin and set `AUTH_URL` to that origin followed by `/api/auth` (for this production domain: `https://alljobmitra.in/api/auth`). Keep the Google OAuth authorized redirect URI for the same client ID set to `https://alljobmitra.in/api/auth/callback/google`.
4. Configure managed PostgreSQL and set `DATABASE_URL`.
5. Run `npx prisma migrate deploy` through a controlled release step.
6. Run `npm run prisma:seed` only where initial categories and roles are required.
7. Bootstrap the first super-administrator using the one-time environment-driven script.

## Migrations

Never use `prisma migrate dev` or destructive SQL against production. Create an immutable migration, verify it against a staging database, back up production, deploy, verify health and retain a rollback procedure.

## Domain and DNS

Configure the production domain, HTTPS, WWW/canonical behavior and DNS in the deployment provider. Public pages must use `NEXT_PUBLIC_APP_URL` for canonical and sitemap URLs.
