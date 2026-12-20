# Environment configuration

Copy `.env.example` to `.env.local` for local development. Keep secrets in server environment variables and never place them in `NEXT_PUBLIC_` variables.

Required core configuration:

- `DATABASE_URL`
- `AUTH_SECRET`
- `NEXT_PUBLIC_APP_URL`

Optional integration groups include:

- Google OAuth: `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
- SMTP or Resend: `SMTP_*`, `RESEND_API_KEY`, `EMAIL_FROM`
- Guest contact-form delivery: `RESEND_API_KEY`, `EMAIL_FROM`, `SUPPORT_EMAIL`
- Razorpay: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, public checkout key
- Pusher: `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`, public Pusher variables
- Web Push: `VAPID_*`
- Object storage: `STORAGE_*` and resume/document storage variables
- Maps: public map token and server secret

Before production, verify database connectivity and each configured provider with isolated test operations.
