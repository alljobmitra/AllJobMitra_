# AllJobMitra SEO Audit

**Audit date:** 2026-12-21  
**Configured production origin:** `https://alljobmitra.in`  
**Framework:** Next.js 16.5.3, React 19.3.1

## Production domain
The application previously used `alljobmitra.com` in the fallback layout, robots, sitemap, environment template, and mail examples. Implementation now defaults to `https://alljobmitra.in`. A live DNS/deployment response could not be verified in this session; production must set `NEXT_PUBLIC_APP_URL=https://alljobmitra.in` exactly.

## Public routes reviewed
- `/`, `/services`, `/jobs`, `/for-workers`, `/for-employers`, `/how-it-works`, `/about`, `/contact`
- `/services/[category]`, `/services/[category]/[service]`
- `/jobs/[slug]`
- `/professionals/[id]`
- `/legal/[page]`

## Private/admin routes reviewed
- `/login`, `/register`, password and email verification flows
- `/dashboard`, `/account`, `/profile`, role-specific dashboards
- `/admin`, `/employer`, `/worker`, `/job-seeker`, `/customer`, `/business`, `/recruiter`, `/messages`, `/notifications`, `/payments`, `/wallet`, `/earnings`, `/invoices`, `/subscriptions`, `/track`

## Findings addressed
- Added a canonical domain utility and changed fallback configuration to `.in`.
- Added authentication noindex metadata at the shared auth layout.
- Added private/admin route protection metadata where layouts already exist.
- Job and service search parameter variants now canonicalize to base listings and noindex filtered variants.
- Unknown dynamic service slugs can noindex while known database categories/services can index.
- Job details now index only published, unexpired records and expose JobPosting schema only for real records.
- Sitemap now includes static public pages plus published jobs and professional profiles with database timestamps.
- Robots now disallows private/auth/API routes and points to the `.in` sitemap.
- Removed request-time sitemap `lastModified: new Date()` behavior.
- Root Organization and WebSite JSON-LD added.

## Remaining findings
- The environment/runtime value, DNS, HTTPS, redirects, and current `.com`/`.in` deployment state must be confirmed by the deployment operator.
- There is no blog/editorial route or genuine article data in the existing application.
- Individual professional pages are public, but profile publication/privacy policy and visibility fields should be added if public indexing is intended.
- Location pages do not exist yet and should not be created until meaningful local coverage is verified.
- Core Web Vitals require deployed-origin measurement; local build data is not a substitute.
- Search Console, Bing Webmaster, GA4, and GSC API credentials are not confirmed by repository inspection.
