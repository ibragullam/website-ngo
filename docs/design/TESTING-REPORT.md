# Redesign verification

Local production build on Windows, 16 December 2026. See the [visual audit](UI-UX-AUDIT.md), [responsive matrix](RESPONSIVE-DESIGN.md), [accessibility checklist](ACCESSIBILITY.md) and [rollback instructions](REDESIGN-CHANGELOG.md).

| Check | Result |
| --- | --- |
| npm run typecheck -- --incremental false, npm run lint, git diff --check | Passed |
| npm run build | Passed with Next.js 16.4.6 and webpack, 90 generated pages |
| npm test | 10 passed |
| [Chromium 160 public](screenshots/after/results.json) | 12 routes × 13 sizes × 2 themes, 312 passed |
| [Chromium 160 portals](screenshots/portals/results.json) | 19 routes × 13 sizes × 2 themes, 494 passed |
| [Chrome 159](screenshots/preview-chrome/results.json) and [Edge 159](screenshots/preview-msedge/results.json) | Each passed 12 checks covering home, careers and candidate login at 390px and 1440px in both themes |
| axe-core | 62 desktop scans, no reported violations in the selected rule groups |
| Isolated recruitment regression | Passed with synthetic accounts, local mail capture and disabled live AI |

No document overflow or page exceptions were recorded in the final runs. Public checks included English, French and Swahili homepages, English content pages, login, registration and unauthorized access. Portal checks covered candidate dashboard and application, CMS lists, creation forms, settings, recruitment jobs and applications. Interactions included mobile navigation, staff drawer, jobs table sort state and saved appearance on reload.

The isolated suite exercised registration, role boundaries, saved roles, alerts, drafts, application ownership, duplicate prevention, private resumes, expired links, concurrent decisions, pagination and 5,001 unique export rows. Expected screening failures exercised the manual review path. No external delivery or live AI accuracy was tested.

## Performance sample

On the local English homepage at 1440×900, Playwright observed largest contentful paint at 1,256ms in light mode and 540ms in dark mode. The sum of non-input layout shifts through network idle was 0.061 in each run. Cache state and concurrent tests vary. These single observations cannot establish field Core Web Vitals or a before-and-after speed improvement. Collect mobile field data, including interaction latency, after deployment.

## Repeat

Run the production server at localhost port 3000. Run `node tests/responsive.mjs` for the public matrix. Add `--quick --chrome` or `--quick --msedge` for installed browsers. For portal coverage use `UI_TESTS=1` with `node tests/isolated-recruitment.mjs` only on a migrated disposable PostgreSQL instance configured through QA_DATABASE_URL on loopback port 55486. Keep real accounts out of screenshot tests.

Firefox, Safari, physical devices, real browser zoom, screen readers and every dynamic record or error state remain unverified. Review [manual checks](ACCESSIBILITY.md) before release.
