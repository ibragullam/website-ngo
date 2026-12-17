# Routing verification

The local production build was tested at http://localhost:3000. [Source change list](routing-files.txt), [routing results](navigation/results.json), [responsive and axe results](../design/screenshots/routing-after/results.json).

| Test | Observed result |
| --- | --- |
| Next.js production webpack build | Passed, 93 generated pages |
| TypeScript, ESLint and git diff --check | Passed |
| npm test | 10 passed |
| Navigation route requests | 102 destinations, 34 per locale, HTTP 200, canonical, description, sharing tags, language tags and JSON-LD checked |
| Redirect checks | 56 direct 308 mappings with query preservation |
| Negative routes | Nine missing or invalid localized paths returned 404 |
| Sitemap | 55 unique reachable canonicals with no private or noindex destinations. robots.txt references the configured sitemap |
| Metadata sample | Parsed 114 JSON-LD scripts across all sitemap pages. No repeated titles or descriptions within a language |
| Chromium disclosure tests | 312 primary menu openings and 1,014 individual link checks across three locales, 13 sizes and two themes. Checked order, destinations, bounds, Escape, arrow focus, outside dismissal and switching language |
| Responsive regression | 312 checks, 12 representative routes in both themes. No reported overflow, page exceptions or selected axe violations |
| Staff Hub | Fixed redirects verified for anonymous, synthetic candidate and authorized staff sessions |
| Isolated public content | Seven CMS collections, draft exclusion, JobPosting, application noindex, duplicate and reserved slug rejection, two successive job renames and direct historical redirects passed |
| Recruitment | Synthetic account, mail capture, preference, draft, application, file access, role, recovery, concurrency, ownership, pagination and 5,001-row export checks passed |

## Reproduction

Build with the configured origin and start Next on port 3000. Run `node tests/routing.mjs`, then `node tests/responsive.mjs`. The TypeScript configuration import uses Node 26 type stripping and produces an informational module format warning. Run `node tests/isolated-recruitment.mjs` only with the disposable migrated loopback QA cluster described in the design test report. Its own Next runtime uses a copy under .next/qa-instance to isolate revalidation. Never point synthetic tests at the working database.

Initial runs detected soft 404s, translated menu overlap, an invalid relative proxy response and cross-instance cache contamination. The final runs used pre-stream checks, responsive menu breakpoints, configured absolute redirect destinations and separate QA cache files. Sample publication times precede the request to avoid clock precision differences.

## Evidence

[Media Centre](navigation/media-1440-light.jpg) · [Desktop dropdown](navigation/1440-light.jpg) · [Phone accordion](navigation/390-light.jpg) · [Desktop dark](navigation/1440-dark.jpg) · [Phone dark](navigation/390-dark.jpg)

## Scope limits

Only Chromium was used for this routing pass. The matrix covers the navigation on a representative nested page and a separate sample of public and access layouts. It does not cover every record at every width. No live AI, external mail, payments, production indexing, rich-result eligibility, physical-device or screen-reader checks were performed. AI failures in the isolated suite deliberately exercised the manual fallback. The CMS slug-history code shares the tested history helper with recruitment. An editor-driven CMS rename and CMS-only staff sign-in were not separately simulated. Review [editorial dependencies](../CONTENT-GAP-REGISTER.md) before release.
