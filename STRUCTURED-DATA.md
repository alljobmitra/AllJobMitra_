# Structured Data

## Implemented
- Organization and WebSite JSON-LD in the root layout.
- JobPosting JSON-LD in active, real job detail records.

## JobPosting safeguards
- Added only on an active database record.
- Removed from missing/expired vacancy flows.
- Uses the employer name, location, title, description, published date, deadline, and employment type only when present/valid.
- No fabricated salary, rating, review, or baseSalary data.
- Search listing pages do not emit JobPosting for multiple jobs.

## Not implemented
- FAQPage is not emitted by the global layout. FAQ content may be marked up only after Google eligibility and visible-page review.
- LocalBusiness is not used because the platform is not represented by a verified local brick-and-mortar business record.
- Article and author schema require genuine authored/approved editorial records.

## Validation
Run Google Rich Results Test for deployed URLs and the Schema.org validator or a JSON-LD parser during release verification.
