# Administration console and procurement workspace

## Design and navigation

The previous CMS and HR layouts already rendered the same Workspace. Its navigation opened every group, the bell routed to just one queue and the procurement entry led to the notice editor. The updated shell keeps the current group open, uses a 272 px rail with a 72 px compact mode and replaces it with a dialog below desktop width. Ctrl or Command + K searches authorized destinations and records. Creation actions, notification queues and account controls share the header. Inter and Plus Jakarta Sans come from DocumentShell. The live palette comes from brand.css and the approved logo component. Console sizing, spacing and status treatments are scoped in admin/console.css.

[Before](admin-preview/before.png) · [Dashboard](admin-preview/dashboard.png) · [Procurement](admin-preview/procurement.png) · [Mobile](admin-preview/procurement-mobile.png) · [Notices](admin-preview/opportunities.png) · [Categories](admin-preview/categories.png) · [Contracts](admin-preview/contracts.png) · [Brand draft](admin-preview/appearance.png) · [Recruitment](admin-preview/recruitment.png)

| Staff navigation | Destinations and functions |
|---|---|
| Dashboard | Organization overview, activity period, shortcuts, customizable widgets, reviews |
| Website management | Website overview, homepage studio, pages, contact settings |
| Media & communications | Library, posts, media, taxonomies, partnerships, impact statistics, training |
| Recruitment management | Dashboard, job postings, applications, communications, job creation |
| Procurement management | Overview, opportunities, categories, prequalification, supplier register, submissions, evaluations, contracts and awards, communications |
| Engagement | Contact channels and enquiries |
| Reports & analytics | Search visibility, traffic, procurement reports |
| User management | Existing CMS users and role controls |
| System settings | Site settings, branding and appearance, system health |

The menu adapts to actual capabilities. Collections remain in the existing CMS. Shortlisting and interviews remain in recruitment. No placeholder payment, database maintenance or external messaging controls were added. Sidebar and theme preferences are per browser. The branding proposal under /admin/settings/branding saves an organization-specific draft. A preview validates white text on primary and secondary colours. The accent is for decoration only. The draft never replaces public assets or the approved admin theme.

## Procurement routes

/admin/procurement opens /admin/procurement/overview. Existing notice editor URLs and query links remain valid. The following paths are relative to /admin/procurement.

| Path | Purpose |
|---|---|
| overview | Current notice and case totals, links to filters, deadlines, distributions, notifications and expiry counts |
| opportunities | Type and stage tabs, search by title or reference, date range, sort, column controls, selected row exports and editor links |
| categories | Nine editable group labels, 26 supplied references, historical years, usage, grouped view, editor, controlled copy into an empty future year |
| prequalification | Period notices, requirements, category-level cases, valid approvals, unsuccessful and expired applications |
| suppliers | Search by name or email, consultant and company filters, verification, suspension, credentials, participation, expiry and communications |
| applications | Staff receipt, case detail, internal notes, review and clarification |
| evaluations | Assigned case assessments, proposal, optional endorsement and independent final decision |
| awards | Restricted contract register, approved selection linkage, dates, amount, currency, responsible officer, local private PDF, completion and renewal notices |
| communications | Supplier inbox records, notices, delivery status, draft template previews and local capture controls |
| register | Existing detailed forms, configuration, evaluation and audit history |
| reports | Notice statistics and authorized application, contract and delivery reports |

Use /admin/cms/procurement?view=settings for staff assignments, templates and type management. Existing bilingual publication routes and recruitment authentication remain in place. A contract never creates a payment, publishes a public award or executes an agreement. Award notices require their own publication workflow.

## Permissions

| Role | Access |
|---|---|
| Full administrator with CMS user, management and settings rights | All procurement permissions, subject to independent review checks |
| CMS content manager | CMS features according to permission, procurement only when separately assigned |
| HR reader or manager | Recruitment records and manager operations according to existing grants. No implied procurement privileges |
| Tender and Consultancy Editor | Prepare tender and consultancy notices, attach documents and submit for independent review. No supplier records, decisions or publication. |
| Procurement officer | Create and edit notices, receive offline records, assign reviewers, add internal notes, clarify and propose outcomes |
| Reviewer or content publisher | Review or publish notices respectively. No supplier register or contract access by default |
| Procurement approver | Approve notices, decide recommendations, verify documentation, manage account suspension and contract approval |
| Evaluation committee | Assigned cases only, eligibility and scoring, no supplier export or contract access |
| Auditor | Read, inspect private records and export reports. No decisions |
| Supplier or consultant | Own portal account. No staff console |

Staff procurement roles require CMS read access in the existing system. Independent committee members score in sequence and the workflow retains their assessments. Technical weight determines the remaining financial weight. The consolidated score is the arithmetic mean of the weighted evaluations. No score causes automatic selection. Positive recommendations require every assessment to pass eligibility. Officers can request separate endorsement before the final decision. Contract approvers must differ from the creator.

## Development and migration

The previous supplier register migration adds six related tables. Migration 20261223150000_procurement_console adds SupplyContract, a unique application link and organization/reference constraint, a supplier suspension flag and private document review status. Existing rows receive defaults. Settings and audit logs reuse the CMS tables. The previous local supplier migration must be present first. The development database here has already been updated.

On a fresh local development copy with the existing organization seeded, use PowerShell at the repository root. Verify that DATABASE_URL is local before applying migrations.

```powershell
npm.cmd run db:generate
npm.cmd run db:deploy
node --env-file=.env --import tsx scripts/supply.ts --demo
$env:APP_ENV="development"
$env:NGO_DEMO="true"
$env:EMAIL_NOTIFICATIONS_ENABLED="false"
$env:SITE_URL="http://localhost:3000"
$env:AUTH_URL=$env:SITE_URL
npm.cmd run dev -- -H 127.0.0.1 -p 3000
```

Sign in at http://localhost:3000/admin using an existing authorized staff account. Never promote the demonstration database. See [supplier guide](PROCUREMENT-REGISTER.md) for local mail capture. Use only fictional files in local PDF testing.

## Limitations and release gates

* Table selection supports bulk export. Bulk changes, bulk messages and arbitrary announcements remain disabled. Excel export uses SpreadsheetML XML. The full supplier CSV uses a separate audited server route.
* Supplier search uses server batches of 100 with secondary in-browser paging. Communications show the latest 500. Notice and application lists and aggregate views still load organization-scoped records for in-memory processing. Move large registers to paginated queries and database aggregation before high-volume rollout.
* Supplier inbox delivery stays internal. No external delivery worker, automatic expiry dispatch, sealed bid storage, bid opening or electronic bidding is enabled. Staff send eligible renewal reminders manually. Supplier replies follow the approved contact channel. Approved contract metadata is recorded independently of contract execution.
* File transfers are demo-only. Require quarantine, malware scanning, private storage encryption, access reviews, retention, recovery testing and audit monitoring before production. Do not open 2027 prequalification without approved documents and dates. Prepare a backup and review each migration in staging before requesting production approval.
* The branding interface previews a draft. There is no live branding publication action. Favicon settings store a local path. Full device testing, assistive technology review and load testing are outstanding.


[Existing CMS editorial operations and recovery notes](CMS-OPERATIONS.md)

## Verification on 24 December 2026

The production build generated 138 static pages. ESLint, TypeScript and the 33 unit tests passed. The isolated PostgreSQL and Edge checks used synthetic data, a private test origin and local mail capture. They covered all 36 destinations visible to the test administrator, command search, compact sidebar persistence, the mobile drawer, responsive widths from 320 through 3840 pixels, category CSV export, contract authorization, contrast validation and saving an appearance draft. No navigation or overflow issues were reported by the final workspace audit. Anonymous Edge sessions reached staff login from the administration root, procurement overview and restricted awards screen.

The supplier suite verified two sequential evaluators, score consolidation, separate endorsement and final approval, duplicate receipt rejection, ownership, private downloads, inbox retention and three simulated delivery failures. The earlier procurement and recruitment suites passed notice publication, extension, cancellation, withdrawal, applicant access and recruitment messaging. The final CMS regression passed independent publishing, trash recovery, private document release and withdrawal, revision rollback and homepage updates. A PostgreSQL client concurrency deprecation warning occurred during the test run. Review the shared test client before upgrading pg.

The browser suites use tests/isolated-recruitment.mjs with BROWSER_CHANNEL=msedge and the isolated database described in the supplier guide. Run SUPPLY_TESTS=1 with ADMIN_WORKSPACE=1 for console screenshots, or PANEL_TEST=1 for committee coverage. Run CONSOLE_TESTS=1 separately without demo mode. The reports describe automated browser checks and desktop visual inspection, not physical device or formal accessibility certification.

## Workspace file inventory

This combined inventory includes the preceding supplier portal changes that were already present before the console redesign.

- `docs/ADMIN-CONSOLE.md`
- `docs/admin-preview/appearance.png`
- `docs/admin-preview/before.png`
- `docs/admin-preview/categories.png`
- `docs/admin-preview/contracts.png`
- `docs/admin-preview/dashboard.png`
- `docs/admin-preview/opportunities.png`
- `docs/admin-preview/procurement.png`
- `docs/admin-preview/procurement-mobile.png`
- `docs/admin-preview/recruitment.png`
- `docs/CMS-OPERATIONS.md`
- `docs/PROCUREMENT-REGISTER.md`
- `prisma/migrations/20261223120000_supplier_register/migration.sql`
- `prisma/migrations/20261223150000_procurement_console/migration.sql`
- `prisma/schema.prisma`
- `prisma/supply.json`
- `scripts/supply.ts`
- `src/app/admin/(cms)/cms/procurement/page.tsx`
- `src/app/admin/(cms)/dashboard/page.tsx`
- `src/app/admin/(cms)/procurement/[section]/page.tsx`
- `src/app/admin/(cms)/procurement/loading.tsx`
- `src/app/admin/(cms)/procurement/register/export/route.ts`
- `src/app/admin/(cms)/procurement/register/page.tsx`
- `src/app/admin/(cms)/procurement/reports/page.tsx`
- `src/app/admin/(cms)/settings/branding/contrast.ts`
- `src/app/admin/(cms)/settings/branding/page.tsx`
- `src/app/admin/(cms)/settings/branding/preview.tsx`
- `src/app/admin/(workspace)/recruitment/jobs/page.tsx`
- `src/app/admin/console.css`
- `src/app/admin/find.ts`
- `src/app/admin/layout.tsx`
- `src/app/admin/procurement/route.ts`
- `src/app/api/admin/procurement/[kind]/[id]/route.ts`
- `src/app/api/supplier-documents/[id]/route.ts`
- `src/app/procurement.css`
- `src/app/robots.ts`
- `src/app/supplier-portal/[[...path]]/page.tsx`
- `src/app/supplier-portal/layout.tsx`
- `src/app/supplier-portal/loading.tsx`
- `src/auth.config.ts`
- `src/auth.ts`
- `src/components/layout/data-table.tsx`
- `src/components/layout/staff-shell.tsx`
- `src/components/layout/workspace.tsx`
- `src/features/procurement/actions.ts`
- `src/features/procurement/board.tsx`
- `src/features/procurement/console-actions.ts`
- `src/features/procurement/data.ts`
- `src/features/procurement/demo.ts`
- `src/features/procurement/editor.tsx`
- `src/features/procurement/model.ts`
- `src/features/procurement/public.tsx`
- `src/features/procurement/register-actions.ts`
- `src/features/procurement/supplier-actions.ts`
- `src/features/procurement/supply.ts`
- `src/features/procurement/template-preview.tsx`
- `src/features/recruitment/rate-limit.ts`
- `src/lib/navigation.ts`
- `src/lib/public-routes.ts`
- `src/lib/staff-callback.ts`
- `src/proxy.ts`
- `src/types/next-auth.d.ts`
- `tests/admin-workspace.mjs`
- `tests/console.mjs`
- `tests/isolated-recruitment.mjs`
- `tests/procurement.mjs`
- `tests/supply.mjs`
