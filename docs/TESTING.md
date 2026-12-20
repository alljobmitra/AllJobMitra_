# Testing

## Existing checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
npx prisma validate
npm run prisma:generate
```

## Test environments

Use isolated test accounts and a disposable PostgreSQL database. Never use real Razorpay transactions or live payment credentials in automated tests.

## Required end-to-end workflow coverage

Customer booking, worker onboarding, job-seeker applications, employer recruitment, payment reconciliation, administration, authorization denial and responsive public pages must be exercised in staging.

The repository unit suite validates lifecycle transitions and Phase 9 permission/rate-limit behavior. Full Playwright multi-user workflow automation requires a configured staging environment and test fixtures.
