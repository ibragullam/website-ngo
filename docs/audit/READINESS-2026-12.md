# System audit • 17 December 2026

## Executive assessment

The local site already built and served public and staff routes. The main release risk found in this review was early CMS publication after a second person approved scheduled material. The repaired workflow retains future UTC dates for pages and posts. Settings now load only editable configuration, notice dates reject impossible calendar values, and the staff dashboard tolerates damaged or unavailable storage.

**Local validation only. Production sign-off remains pending.** There was no deployment, migration, live messaging, dependency change or real account modification. The [inventory](READINESS-MAP.md) covers 238 source files and 40 Prisma models. It records discovery scope. Detailed review focused on the workflows and boundaries below. This is neither exhaustive line coverage nor a penetration test.

## Findings

Counts apply to this pass only. Critical 0, High 1, Medium 5, Low 2, Informational 1. No known unresolved critical implementation defect was confirmed.

| ID | Severity | Module | File | Finding | Root Cause | Implemented Fix | Validation | Status |
|---|---|---|---|---|---|---|---|---|
| R1 | High | Publishing | features/cms/content-actions.ts, workflow.ts, cms-forms.tsx | Approval could release content before its date | Review mapped to draft with no timestamp, approval always used now | Retain review date and use later of schedule or approval, clarify label | Time unit tests and page review scenario below | Fixed |
| R2 | Medium | CMS and procurement | lib/publishing-time.ts, both action modules | Impossible dates could roll forward | Date construction normalizes invalid days | Check calendar round trip before UTC or EAT conversion | Leap day, offsets, invalid hours | Verified |
| R3 | Medium | Procurement | features/cms/content-actions.ts | Existing generic page could be renamed into a notice collection | Guard only ran on insert | Allow reserved prefixes only on same existing organization page with unchanged slug | Branch review and type check, no dedicated rename test | Fixed by inspection |
| R4 | Medium | Settings | cms/settings/page.tsx, settings-keys.ts, account-actions.ts | Settings fetched unrelated history and configuration | Negative prefix filter | Restrict query to 14 names tied to write types | Static query check, type check | Fixed |
| R5 | Medium | Staff dashboard | widgets.tsx, workspace.tsx, dashboard-preferences.ts | Damaged preferences or disabled storage could interrupt rendering | Unguarded parse and storage calls | Validate arrays and fall back to in-memory preferences | Malformed and valid layout tests | Verified parser |
| R6 | Low | Repository | .gitignore | Runtime uploads and logs eligible for accidental addition | Missing exclusions | Ignore public uploads and log files | Git ignore check | Fixed |
| R7 | Low | Test tooling | package.json, editorial.mjs, procurement-public.mjs | Demo and normal checks defaulted to same port and procurement status test was separate | Stale defaults and test list | Separate loopback origins and include both regression suites | Local checks below | Fixed |
| R9 | Medium | Loading UI | app/design.css | Homepage shifted vertically during streaming | 44px skeleton margin collapsed through the body | Move spacing inside loading container with block padding | Browser layout shift traces below | Fixed |
| R8 | Informational | Operations | docs/DEPLOYMENT.md | Production capacity and recovery unproven | No representative hosted environment in scope | Document staging gates | Requires infrastructure | Open |

## Architecture, trust boundaries and data

Next.js 16.4.6 App Router with Cache Components, React 19.3, Auth.js credentials, Prisma 7.10.1 and PostgreSQL. Public localized content, candidate sessions and staff navigation share the app. Role checks must stay on server actions, data access and route handlers even where menus hide controls. CMS review and notice history use organization-scoped settings. That storage pattern increases the importance of narrow queries. Scheduled drafts remain DRAFT until approval. Public queries must require published status and a due timestamp.

- **Environment** — Node 26.13.1, npm 11.20, TypeScript 5.9.3, ESLint 9.39.5, Chromium via Playwright 1.66.0. PostgreSQL 18 locally, Compose declares 17. Compose configuration validated without starting containers. Verify target version parity in staging.
- **Data** — Prisma schema validation and migration status passed with eight migrations current. No schema, index or seed changes. Normal database comparisons use read-only counts, which cannot detect same-count edits. Workflow writes run on a disposable loopback cluster with synthetic records and captured mail.
- **Auth and APIs** — Staff callbacks, anonymous redirects, candidate ownership, application exports, HR origin checks, private resumes and role boundaries have automated coverage. The source inventory lists handlers including auth, resource delivery, recovery and administrative endpoints. A route listing does not attest to every HTTP verb or tenant combination.
- **Media** — Public CMS files must be approved for publication. Ignore rules only affect future Git additions. Keep private applications and controlled documents outside public assets. Validate retention, scanning and persistent volumes before go-live.
- **Security** — npm reported no known advisories across severities and no dependency tree problems. Outdated listing had 21 entries. No upgrades were necessary for identified advisories. Config includes frame denial, nosniff, strict-origin referrer policy and private-route indexing restrictions. Confirm HTTPS, secure cookies, proxy trust, CSP rollout, shared rate limiting, rotation of local credentials and monitoring at the deployed origin. No evidence of compromise was established.
- **Public experience** — Local route checks cover localized navigation, redirects, demo isolation, metadata and sitemap. Automated accessibility scans are limited to rendered states. Keyboard and assistive technology acceptance, actual phones and translated content review still need human verification.
- **Recovery** — Local Git ref `refs/rollback/before-readiness-9bf07e4` captures pre-audit source independently of the real index. Inspect with `git show --stat refs/rollback/before-readiness-9bf07e4`. Compare individual paths before restoring any file. Secrets, runtime assets, databases and logs require their own backups. See [change inventory](READINESS-FILES.md).

## Reproduction

Run `npm ci` in a clean checkout with the documented environment, generate Prisma client, validate schema and check migration status. Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. Start normal production mode on localhost port 3000 with NGO_DEMO=false. Use a separate demo process on 127.0.0.1 port 3010 with NGO_DEMO=true and matching SITE_URL and AUTH_URL. Keep both loopback-only. Run the scripts below with Node. For isolated-recruitment.mjs configure QA_DATABASE_URL and DATABASE_URL only for the disposable PostgreSQL fixture on 127.0.0.1 port 55486 and enable STAFF_TESTS, PROCUREMENT_TESTS and CONSOLE_TESTS with value 1. Never target operational data.

## Verification ledger

| Check | Evidence | Outcome |
|---|---|---|
| npm test | Recruitment validation, CMS formatting, procurement status, schedule and preference tests | 17 passed, 0 failed, 0 skipped |
| npm run lint, npm run typecheck | ESLint and TypeScript | Both passed |
| Production compilation | Webpack, partial prerendering, 113 generation steps | Passed |
| routing.mjs | 99 localized page checks, 55 redirects, 58 sitemap URLs, 312 menus, 936 group checks including keyboard and language behavior | Passed |
| editorial.mjs | 33 entries × 13 widths from 320 to 3840 × two schemes, 66 automated axe scans, reduced motion, gallery, map, projects and contact draft | 858 layout checks passed, zero recorded errors, overflow or violations |
| procurement-public.mjs | Filters, pagination, demo samples, redirects and sitemap separation | 52 layout checks passed |
| isolated-recruitment.mjs | Registration, sessions, alerts and opt-out, saved roles, drafts, duplicate submission, private files, decisions, concurrency, recovery, 5,001 unique export rows and captured SMTP | Passed with expected manual screening fallback when AI unavailable |
| staff-access.mjs | Seven role destinations, read-only and confidential access, callback and module navigation | 64 layout checks and access scenarios passed |
| procurement.mjs | Creation, approval, publication, extension, cancellation and withdrawal | Passed |
| console.mjs | Ten viewport checks, immediate approval and future approval remaining private, trash, restoration, private documents, block preview, homepage rollback | Passed |
| readiness.mjs | Normal homepage, careers, procurement and staff login at 375 and 1366, axe WCAG A/AA tags | See measurements below |

The second pass reviewed both date branches, approval behavior, typed settings keys, ignore patterns and layout traces. The first idle repeat exposed the loading shift and prompted the final CSS adjustment. The full workflow and demo matrix preceded that spacing-only change. Normal database table-count digests matched across 41 tables before and after the workflows. The disposable database was stopped afterward.

**Coverage limits** — No failing completed suites. The separate legacy responsive script and optional UI_TESTS portal matrix were not run in this pass. No direct automated test of post review, legacy notice editing or blocked browser storage. Live AI, SMTP delivery, production backup restoration, hosted TLS and load testing remain unverified. Browser coverage uses Chromium. Node emitted a module-type inference warning reading TypeScript in standalone navigation scripts. Application package semantics remain unchanged.

## Readiness scores

Scores are engineering judgments out of ten. Up to four points for working local behavior, three for regression evidence, two for failure handling and one for representative operational verification. No category received the operational point. Scores are not compliance ratings.

| Area | Score | Evidence and limitation |
|---|---:|---|
| Architecture | 7 | Shared server permissions and feature modules, flexible JSON history increases coupling |
| Code quality | 8 | Strict compilation, lint and shared validation, compact legacy actions remain |
| Security | 7 | Role and privacy tests plus dependency checks, hosted controls pending |
| Database | 7 | Current migrations and concurrency tests, no restore drill |
| Performance | 6 | Local browser measurements, no production traffic profile |
| Public website | 8 | Three locales, redirects and sitemap, content sign-off outstanding |
| Administration Console | 8 | Staff routes, settings and layout tests, blocked storage untested |
| CMS | 8 | Review timing, recovery and document tests, post path lacks dedicated end-to-end case |
| Recruitment Management | 8 | Candidate lifecycle and export tested, delivery and AI integrations unverified |
| Procurement Management | 8 | Lifecycle and demo checks, legacy content needs additional fixtures |
| Accessibility | 7 | Automated checks and menu keyboard coverage, manual screen reader pass pending |
| Responsive design | 8 | Broad viewport and theme coverage in one browser engine |
| Automated testing | 8 | Unit and isolated workflow coverage, remaining browser matrix |
| Documentation | 8 | Reproduction, findings, inventory and recovery references, production runbook needs hosting specifics |

## Release decisions in priority order

1. Before public traffic, identify the deployment owner, production origin and storage provider. Rehearse an encrypted restore and rollback on staging, provision independent credentials, disable demo mode, check private downloads and confirm monitoring and alert ownership.
2. Obtain content, translation, job deadlines, procurement review policy and data retention sign-off. Test approved mail and optional AI providers with synthetic records. Keep manual screening available.
3. Benchmark expected traffic and document volumes on staging. Consider indexes or dedicated notice and revision tables only if query plans justify them and a migration is approved separately.
4. Expand WebKit, Firefox, physical phone and screen reader coverage. Recheck every release after content or theme changes.

## Local performance observations

Eight final Chromium checks passed without page errors, horizontal overflow or axe findings. Each cell shows baseline, idle repeat before CSS adjustment and final build in order. Resource bytes exclude the document and show baseline and final only. Shift is the sum of observed shifts without recent input during load. These are single local observations, not field percentiles or proof of a sustained speedup. The separate overlap.json sample ran concurrently with workflow testing and showed up to 2036 ms LCP. The idle trace showed the body moving by 44 pixels as the skeleton appeared and disappeared. Raw evidence is in before.json, pre-spacing.json and after.json alongside this report.

| Route and width | LCP ms | Shift | Resource bytes |
|---|---|---|---|
| /en 375 | 616 / 496 / 1596 | 0.05178 / 0.10355 / 0.00017 | 1065637 / 1065642 |
| /en/work-with-us/careers 375 | 472 / 164 / 592 | 0.00018 / 0.00000 / 0.00018 | 401332 / 401329 |
| /en/work-with-us/procurement 375 | 428 / 424 / 520 | 0.00000 / 0.00000 / 0.00000 | 355223 / 355213 |
| /admin/login 375 | 88 / 100 / 124 | 0.00000 / 0.00000 / 0.00000 | 340867 / 340866 |
| /en 1366 | 564 / 548 / 536 | 0.09226 / 0.09226 / 0.02784 | 2113820 / 2113820 |
| /en/work-with-us/careers 1366 | 428 / 328 / 236 | 0.00006 / 0.00003 / 0.00002 | 567760 / 567202 |
| /en/work-with-us/procurement 1366 | 464 / 492 / 472 | 0.00006 / 0.00005 / 0.00006 | 355945 / 355942 |
| /admin/login 1366 | 140 / 168 / 248 | 0.00000 / 0.00000 / 0.00000 | 383119 / 383118 |
