# Editorial redesign handoff

Use [the local demo](http://localhost:3000/en) to inspect the full example or [the regular site](http://127.0.0.1:3000/en) for the existing records on this loopback instance. The preview is intentionally tied to the configured localhost host. For normal authentication use the configured origin with the demo flag off. See [setup and safeguards](../content/DEMO-CONTENT-GUIDE.md).

| Surface | Earlier capture | New demo |
| --- | --- | --- |
| Phone | [390px](../design/screenshots/routing-after/en-390-light.jpg) | [390px](editorial/home-390-light.jpg) |
| Tablet | [768px](../design/screenshots/routing-after/en-768-light.jpg) | [768px](editorial/home-768-light.jpg) |
| Laptop | — | [1280px](editorial/home-1280-light.jpg) |
| Desktop | [1440px](../design/screenshots/routing-after/en-1440-light.jpg) | [1440px](editorial/home-1440-light.jpg) |
| Desktop dark | [1440px](../design/screenshots/routing-after/en-1440-dark.jpg) | [1440px](editorial/home-1440-dark.jpg) |

[Normal content](../design/screenshots/editorial-live-after/en-1440-light.jpg) · [Project browser](editorial/projects-1440-light.jpg) · [Regional selection](editorial/region.jpg) · [Gallery](editorial/media-photo-gallery-1440-dark.jpg) · [Resource library](editorial/media-publications-1280-light.jpg).

## Validation

- Baseline type check and source snapshot completed before the editorial changes. Final Next.js 16.4.6 production build, TypeScript, ESLint and git diff whitespace checks passed. All ten existing unit tests passed.
- Normal mode passed 102 localized route checks, 56 query-preserving redirects, 55 sitemap URLs, 312 disclosures and 1,014 link checks. The disabled preview asset returned 404. No fictional homepage markers were found in the ordinary response.
- Demo mode returned an empty sitemap, with noindex on the localized pages. The test exercised slide changes, regional selection, project search, region and status filters, pagination, dialogs, video placeholders, resource years and local draft review in both themes. Sample opportunities contain no form or application link.
- The separate recruitment suite exercised Staff Hub permissions, registration, alerts, preferences, saved roles, drafts, submissions, duplicate protection, resume access, recovery, authorization, decision concurrency, CSV export, CMS publishing, invalid slugs and historical redirects. Mail was captured locally. The disabled AI service triggered the expected manual-review fallback. No external delivery or live AI test was performed. The disposable test service was stopped.
- The last localization and footer polish was followed by a production build, type check, lint and the demo browser suites. The normal-mode and isolated regression runs preceded that polish. The final ordinary host was rechecked for normal content, sitemap and asset isolation.

[Responsive evidence](RESPONSIVE-TEST-REPORT.md) · [Accessibility](ACCESSIBILITY-REPORT.md) · [Performance](PERFORMANCE-REPORT.md) · [Changed files](EDITORIAL-FILES.md) · [Content inventory](../content/CONTENT-INVENTORY.md) · [Release checklist](../content/PRODUCTION-CONTENT-CHECKLIST.md).
