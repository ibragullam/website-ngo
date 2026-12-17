# Sitemap and crawler controls

[The sitemap](../../src/app/sitemap.ts) reads the configured organization at request time and builds one map per language. Entries contain localized built-in pages, published CMS pages, populated collections, published articles and active vacancies. Real update timestamps are included where stored. Static copy receives no artificial modification date.

No applicant routes, submissions, sign-in pages, APIs, Staff Hub, staff pages, drafts, preview records or former URLs belong in the output. [Robots](../../src/app/robots.ts) describes crawl restrictions and links to the sitemap. Response headers add noindex to private routes. Server-side checks continue to enforce access.

After a publishing change, check /sitemap.xml, visit the canonical URL and verify that removal, expiration or unpublishing removes the entry. For a much larger catalogue, paginate the queries and split sitemaps before reaching crawler limits.

## Local demonstration

The loopback preview returns an empty XML sitemap and sets X-Robots-Tag to noindex, nofollow, noimageindex on localized pages. Verify the ordinary host separately. See [demo mode](../content/DEMO-CONTENT-GUIDE.md).
