# Technical SEO

## Framework and domain
- Next.js Metadata API and `generateMetadata` are used.
- The canonical fallback is `https://alljobmitra.in`.
- Set `NEXT_PUBLIC_APP_URL` to the exact production HTTPS origin; do not include an alternate www/canonical host unless redirects are configured consistently.

## Crawling and indexing
- Public pages are server-rendered and publicly accessible.
- Auth and private routes carry noindex metadata and robots exclusions.
- Filtered `/jobs` and `/services` results noindex and canonicalize to the base route.
- Missing dynamic records render a real empty/not-found state and missing jobs have noindex metadata.
- Dynamic active jobs and public professionals are added to the sitemap.

## Rendering and caching
- Public content is rendered on the server.
- Dynamic database records do not require static rendering of private content.
- Private routes remain authenticated and must not be added to the sitemap.

## Images
- The existing hero uses `Next/Image`, with a priority/preload image and responsive sizes.
- Existing service and professional images use `Next/Image` with dimensions or fill containers where applicable.
- Preserve existing asset paths; no asset rename is performed unless references are migrated safely.
