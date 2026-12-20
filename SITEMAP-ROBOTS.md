# Sitemap and Robots

## Robots
- Public pages: allowed.
- `/api`, `/admin`, dashboards, accounts, messaging, notifications, payments, wallets, earnings, invoices, subscriptions, tracking, auth flows: disallowed.
- Sitemap declared as `https://alljobmitra.in/sitemap.xml` unless `NEXT_PUBLIC_APP_URL` overrides it.

## Sitemap
The dynamic sitemap includes:
- canonical static public routes;
- published, unexpired jobs;
- worker profiles that have an active service profile.

It excludes private routes and API routes by construction. Static route `lastmod` values are omitted rather than fabricated. Database record lastmod values come from `updatedAt`.

## Validation
Deploy, fetch `/robots.txt` and `/sitemap.xml`, validate XML and status 200, and confirm sitemap URLs return canonical indexable responses. The live deployment was not available to verify in this session.
