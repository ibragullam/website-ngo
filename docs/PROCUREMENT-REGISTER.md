# Procurement and supplier management

## Local demonstration

Use the existing development organization and PostgreSQL database on loopback. The additive migration and sample import were run here already. For a fresh development copy, verify DATABASE_URL, then run these commands from the project root in PowerShell.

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

Use localhost in the browser. The demo gate compares the host to both configured origins. Use fictitious information. Demo mode replaces the public listing with dated sample fixtures. The normal listing reads published CMS records. Restart without NGO_DEMO to review actual approved notices. Demo mode suppresses sitemap entries. Never promote a demo database or local private files to production.

Visit /supplier-portal/register. Choose a fictional address under example.invalid. Open the path in the last matching line of .private/supplier-mail.jsonl on the same localhost origin. Complete confirmation within 30 minutes. Treat the capture as a secret. Reset uses the same mechanism. Seed accounts example1@supplier.invalid and example2@supplier.invalid have random passwords. Use local reset for access. New registration does not grant prequalification.

For the extended committee, contract and reporting workflow, see the [admin console guide](ADMIN-CONSOLE.md).

## Navigation

* /{en,sw,fr}/work-with-us/procurement contains the opportunity board. Child routes are categories, prequalification, awards, archive and each approved notice slug. Legacy tenders and consultancies redirect to the board. Use browser print on a detail page.
* /supplier-portal contains login, register, confirm, reset, dashboard, profile, applications, documents, inbox and notifications. Private documents use /api/supplier-documents/[id].
* /admin/procurement redirects to /admin/cms/procurement. Manage notices, templates, types, reviews, roles, awards and publication there. Use /admin/procurement/reports for notice totals.
* /admin/procurement/register provides Overview, Categories, Requirements, Suppliers, Applications, Prequalification, Communications, Evaluations and Audit according to permission. The export subroute returns a protected CSV. Use browser print on the register or reports.

## Data and operation

The existing CMS settings store keeps reviewed notice snapshots, history, roles, type definitions, document requirements and communication templates. Notice category codes are stored alongside the approved snapshot. Procurement type remains the legacy category field. Use the category register to approve display text, maintain groups and activate a category. Create a new reference for a new year. The importer preserves 26 supplied reference strings and descriptions, skips existing rows and defaults them to inactive. The year 2027 prequalification publication lock requires a separate release after policy approval.

Migration 20261223120000_supplier_register adds SupplyCategory, Supplier, SupplyCase, SupplyEvent, SupplyMessage and SupplyDocument. Each supplier, notice and category combination is unique. Messages have unique event keys and delivery state on the inbox row. The supplier role uses the existing Auth.js JWT session with a version checked against PostgreSQL. Supplier files are stored privately as bytes. The development PDF check validates declared type, size and boundary markers only.

CMS read access is a prerequisite for procurement staff. Assign extra roles through procurement settings. Full CMS administrators retain the existing procurement administrator override. Content publishers release approved notices. Reviewers review content. Procurement officers record physical or email receipts, request clarification, set criteria and propose outcomes. Assign a separate Evaluation Committee Member to score eligibility, technical and optional financial factors. Approvers decide outcomes. Auditors have read and export access. Evaluation members only see assigned cases and cannot export. The proposer and evaluator cannot approve their own decision. Awards are published separately through notice approval.

Use a current approved notice with opening and closing times, linked active codes and an email or physical method for staff receipt. Record each permitted category independently. Expired notices refuse new receipts. Staff must document reasons. Only the public instructions authorize a submission method. The supplier portal has no bid submission endpoint. Suppliers follow the approved clarification channel in the message or public notice.

Communication templates use subject | body. Variables include {name}, {company}, {title}, {reference}, {category}, {date}, {deadline}, {status}, {organization}, {contact} and {instructions} when available. Set PROCUREMENT_CONTACT only to an approved address. Capture locally writes a private per-message file with up to three attempts. External delivery is disabled.

## Release review

Keep the production database unchanged pending authorization. Review the migration, test backup restoration, apply on staging and import approved category data separately. Review old notice slugs for collisions with the four new section names. Validate department roles and audit retention. Review privacy wording, retention, supplier identity verification, registration recovery, approved templates and sender configuration. Add a monitored asynchronous mail dispatcher with delivery reconciliation, quarantine and malware scanning before enabling external supplier services. Plan storage encryption, access reviews, log monitoring, load tests, pagination for large registers and manual keyboard and assistive technology testing. Maintain the electronic bidding prohibition until sealed bid procedures are separately authorized and tested.

Current limits include manual clarification via the approved channel, public notice attachments only in inbox links, a shared register export, and partial translation of the extended screens. No sealed proposals or automatic award decisions are implemented. Registration, verification, reset and file transfer are local demo functions. No production email worker runs. Only the most recent 200 communication and audit entries are displayed in their respective admin views.


## Files in this change

- `docs/PROCUREMENT-REGISTER.md`
- `prisma/migrations/20261223120000_supplier_register/migration.sql`
- `prisma/schema.prisma`
- `prisma/supply.json`
- `scripts/supply.ts`
- `src/app/admin/(cms)/cms/procurement/page.tsx`
- `src/app/admin/(cms)/procurement/register/export/route.ts`
- `src/app/admin/(cms)/procurement/register/page.tsx`
- `src/app/api/supplier-documents/[id]/route.ts`
- `src/app/procurement.css`
- `src/app/robots.ts`
- `src/app/supplier-portal/[[...path]]/page.tsx`
- `src/app/supplier-portal/layout.tsx`
- `src/app/supplier-portal/loading.tsx`
- `src/auth.config.ts`
- `src/auth.ts`
- `src/components/layout/workspace.tsx`
- `src/features/procurement/actions.ts`
- `src/features/procurement/board.tsx`
- `src/features/procurement/demo.ts`
- `src/features/procurement/editor.tsx`
- `src/features/procurement/model.ts`
- `src/features/procurement/public.tsx`
- `src/features/procurement/register-actions.ts`
- `src/features/procurement/supplier-actions.ts`
- `src/features/procurement/supply.ts`
- `src/features/recruitment/rate-limit.ts`
- `src/lib/navigation.ts`
- `src/lib/public-routes.ts`
- `src/lib/staff-callback.ts`
- `src/proxy.ts`
- `src/types/next-auth.d.ts`
- `tests/isolated-recruitment.mjs`
- `tests/procurement.mjs`
- `tests/supply.mjs`

## Verification on Windows

The local migration applied to the existing development database and the disposable QA cluster. The importer reported 26 rows. Production build, TypeScript, ESLint and 33 unit tests passed. The final build generated 136 static pages. The existing integration harness used loopback SMTP capture. It emitted a PostgreSQL client concurrent-query deprecation warning during recruitment testing.

The isolated tests in tests/isolated-recruitment.mjs require a disposable migrated ngoqa PostgreSQL instance on 127.0.0.1 port 55486, QA_DATABASE_URL, a production build and Playwright. Run with BROWSER_CHANNEL=msedge. Run SUPPLY_TESTS=1 separately from the non-demo run with PROCUREMENT_TESTS=1, IMPORT_TESTS=1 and PORTAL_TESTS=1. Demo mode deliberately suppresses the sitemap.

* Demo checks passed for the 26 references, nine groups, public sections, registration, verification, login, inbox, owner download, cross-account denial, reset revocation, offline intake, duplicate prevention, closing time enforcement, evaluation permissions, approval separation, protected exports, mock capture and three failed delivery attempts with inbox retention.
* Non-demo checks passed for staff and recruitment boundaries, editor recovery, publication and withdrawal, filters, deadline changes, cancellation, recruitment imports, candidate portal and test mail. The final presentation adjustment was verified on the demo build.
* Edge checks covered public and supplier layouts at 320, 768, 1440 and 3840 pixels and staff editor layouts including 390 pixels. Desktop visual inspection prompted a two-column statistics adjustment. The final local preview showed matching row positions and a successful registration page response. No physical device tests, independent penetration test or formal accessibility certification were performed.
