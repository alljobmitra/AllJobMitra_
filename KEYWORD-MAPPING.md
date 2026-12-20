# Keyword-to-Page Mapping

| Cluster | Destination | Publication rule |
|---|---|---|
| Local service discovery | `/services` | Base search listing; filter variants noindex/canonical to base |
| Known service categories | `/services/[category]` | Publish only if the database category is active |
| Known individual services | `/services/[category]/[service]` | Publish only if database service/category is active |
| Job discovery | `/jobs` | Base listing; filter variants noindex/canonical to base |
| Employment category | `/jobs?category=[slug]` | Use only live category slugs; not separate doorway pages |
| Employment type | `/jobs?employmentType=[type]` | Canonical/noindex search variants |
| Published jobs | `/jobs/[slug]` | Index only active, published, unexpired records |
| Employer/recruitment | `/for-employers` | Existing public landing page |
| Worker/freelancer | `/for-workers` | Existing public landing page |
| About/brand | `/about` | Genuine brand page |
| Support/navigation | `/contact`, `/how-it-works` | Genuine platform pages |
| Location | Existing `/jobs` and `/services` | No location city pages until meaningful local data and unique content exist |
| Long-tail informational | `/how-it-works`, future reviewed articles/help | Create only useful standalone content; do not duplicate guides |

## Canonicalization
- Every search/filter variant canonicalizes to `/jobs` or `/services`.
- Dynamic record canonical is the canonical record slug.
- No location, state, or city URL is published without verified service/job coverage and distinct useful content.
