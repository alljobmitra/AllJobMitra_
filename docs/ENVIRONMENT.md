# Environment configuration

Copy `.env.example` to `.env.local` for local development. Keep secrets in server environment variables and never place them in `NEXT_PUBLIC_` variables.

Required core configuration:

- `DATABASE_URL`
- `AUTH_SECRET`
- `NEXT_PUBLIC_APP_URL`

Optional integration groups include:

- Google OAuth: `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`. Set production `AUTH_URL=https://alljobmitra.in/api/auth` to match the configured public origin; the application also derives this from `NEXT_PUBLIC_APP_URL` in production when `AUTH_URL` is omitted. The production callback URI is `https://alljobmitra.in/api/auth/callback/google`. Local development on port 3000 sends `http://localhost:3000/api/auth/callback/google`; add that exact URI to the same Google OAuth client for local sign-in, or test OAuth on the deployed production origin. `AUTH_URL=http://localhost:3000/api/auth` does not bypass Google's callback allowlist.
- Supabase PostgreSQL: direct `db.<project-ref>.supabase.co:5432` connections may require IPv6. If local registration reports Prisma `P1001` on an IPv4-only network, use the project's Supabase shared **session pooler** connection string (port 5432) from Database > Connect, or enable the IPv4 add-on. Do not substitute transaction-pooler settings without confirming Prisma compatibility.
- Transactional email: `EMAIL_FROM` plus either `RESEND_API_KEY` or the full `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASSWORD` group. Set `EMAIL_PROVIDER` to `resend` or `smtp` to choose explicitly; when omitted, configured Resend is preferred over SMTP.
- Guest contact-form delivery: `RESEND_API_KEY`, `EMAIL_FROM`, `SUPPORT_EMAIL`
- Razorpay: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, public checkout key
- Pusher: `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`, public Pusher variables
- Web Push: `VAPID_*`
- Object storage: `STORAGE_*` and resume/document storage variables
- Maps: public map token and server secret

Before production, verify database connectivity and each configured provider with isolated test operations.
