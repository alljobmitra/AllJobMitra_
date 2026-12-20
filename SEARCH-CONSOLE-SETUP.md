# Search Console and Analytics Setup

## Google Search Console
1. Add the exact `https://alljobmitra.in/` property (use DNS or HTML verification when available).
2. Set `NEXT_PUBLIC_APP_URL=https://alljobmitra.in` in production.
3. Submit `/sitemap.xml`.
4. Verify redirects for `http`, `.com`, and `www` variants according to the chosen canonical host.
5. Inspect Coverage/Pages, excluded URLs, canonical status, mobile usability, and Core Web Vitals after crawl activity.

Do not claim indexing until GSC reports an indexed URL or another reliable source confirms it.

## Bing Webmaster Tools
Create a property for `https://alljobmitra.in/`, submit the sitemap, and configure API credentials only if automated submission is required.

## Google Analytics 4
GA4 can be enabled only after consent/privacy requirements are defined. If implemented, track:
- search submitted;
- service category selected;
- job category selected;
- job details viewed;
- application started/submitted;
- booking started/submitted;
- worker/employer registration milestones.

Use event names and documented parameters. Never include names, emails, phone numbers, resume contents, IDs that can directly identify private users, or payment details in event payloads.

## Remaining credentials
No GSC, Bing, GA4, Keyword Planner, approved keyword API, or verified ranking credentials were found in repository configuration. These integrations remain deployment/configuration tasks.
