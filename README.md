# Hand in Hand Eastern Africa — Multilingual site and careers portal

[Website and administration user guide](docs/USER-GUIDE.md) · [Printable PDF](docs/NGO-User-Guide.pdf)

The public website is available in English (default), Kiswahili, and French. Its admin CMS at `/admin` manages localized pages and news, media, site settings, and user roles. Recruitment remains available at `/admin/recruitment`, with candidate accounts, vacancy management, secure applications, AI-assisted screening, and staff review.

## Architecture

- **Web application:** Next.js App Router with strict TypeScript; server components by default, with client components limited to interactive UI.
- **UI system:** Tailwind CSS v4, shadcn/ui (Base UI), Lucide icons, responsive shared site navigation, and a reusable public-page layout.
- **Application layers:** Server actions validate requests at the boundary, delegate to recruitment services, and access data through Prisma. Feature-specific UI and services live under `src/features/<module>`.
- **Persistence:** PostgreSQL with Prisma ORM 7, UUID keys, relational constraints, organization scoping, timestamps, indexed lookups, and soft deletion where records need retention.
- **Security model:** Auth.js credentials sign-in, bcrypt password hashes, organization-scoped RBAC, server-side permission checks, audit events, private resume downloads, candidate-owned application access, and rate limits.
- **Deployment:** Docker Compose provides PostgreSQL for local development. Production deployment must inject secrets through the hosting platform and use managed/backup-enabled PostgreSQL.

### Data model

The Prisma schema defines organizations, users, roles and permissions, departments, branches, projects and project activities/budgets, beneficiary enrollments, donors and donations, employees, volunteers and assignments, expenses and financial transactions, documents and access grants, notifications, audit logs, recruitment jobs, candidate applications, and application-stage history. Currency amounts use fixed-precision decimals. Candidate resumes are stored outside `public/`; organization-scoped permissions protect candidate records and downloads.

## Technology

| Area | Foundation |
| --- | --- |
| Web | Next.js 16, React 19, TypeScript 5 |
| Styling and components | Tailwind CSS 4, shadcn/ui, Base UI |
| Interaction and charts | Framer Motion, Recharts, Lucide React |
| Forms and validation | React Hook Form, Zod |
| Database | PostgreSQL 17, Prisma ORM 7 |
| Authentication | Auth.js v5 credentials with JWT sessions |
| Passwords and AI screening | bcryptjs, Anthropic Claude Haiku |
| Email | Nodemailer over SMTP |
| Themes | next-themes |

Recruitment form validation uses Zod. Resumes use private local storage for development; production should use persistent private object storage.

## Localized pages

The root `/` redirects to English at `/en`. Switch languages from the header; the current page is preserved where available. Recruitment interface copy is translated; vacancy descriptions are shown as authored by staff.

| Page | URL pattern |
| --- | --- |
| Home | `/{en,sw,fr}` |
| About | `/{en,sw,fr}/who-we-are/about-us` |
| Programs | `/{en,sw,fr}/what-we-do/programs` |
| News | `/{en,sw,fr}/media/news` |
| Careers | `/{en,sw,fr}/work-with-us/careers` |
| Vacancy detail | `/{en,sw,fr}/work-with-us/careers/{slug}` |
| Apply | `/{en,sw,fr}/work-with-us/careers/{slug}/apply` |
| Contact | `/{en,sw,fr}/contact` |
| Candidate sign-in / registration | `/auth/login`, `/auth/register` |
| Candidate applications | `/dashboard` |
| Admin CMS dashboard | `/admin` |
| CMS posts, pages, categories, tags, media, users, settings | `/admin/cms/{posts,pages,categories,tags,media,users,settings}` |
| Staff recruitment workspace | `/admin/recruitment` |

[Staff Access](/staff-hub) in the footer opens the authorized dashboard or the shared administration login. See the [unified console guide](docs/STAFF-ACCESS.md). See the [route inventory](docs/architecture/ROUTE-INVENTORY.md) and [CMS publishing guide](docs/architecture/URL-ARCHITECTURE.md). The Job Seeker Portal at `/auth/login` accepts candidate accounts only. The CMS dashboard is the default `/admin` destination; recruitment is at `/admin/recruitment`. Candidate registration and sign-in are at `/auth/register` and `/auth/login`; candidate applications are at `/dashboard`. Applicants must sign in before applying. Resumes accept PDF, DOC, or DOCX files up to 5 MB and are stored outside `public/`.

CMS content is organization-scoped and permission-checked on the server. Super Admins can manage CMS users and assign the built-in Super Admin, Admin, and Editor roles. Published posts appear on the localized news pages, and published CMS pages use their section URL or the generic `/{locale}/{slug}` path. Content is authored in Markdown and rendered as React elements; raw HTML is not executed. CMS images are validated PNG, JPEG, or WebP files (up to 5 MB) stored under `public/uploads/cms`; configure persistent storage and backups before production deployment. Site settings can select a logo and enable a localized maintenance notice.

Applications enter SCREENING and move to manual review by default. Optional production-only Anthropic advice requires explicit approval and AI_REQUEST_LIMIT. SHORTLIST enters the HR review queue. REVIEW and REJECT both enter IN_REVIEW. Only an authorized human may reject a candidate. See [AI processing](docs/integrations/AI-INTEGRATION.md) and [release gates](docs/deployment/RELEASE-APPROVAL-CHECKLIST.md).

The admin API supports job management, application status updates, candidate-scoped application listing, filtered exports, and a one-time bootstrap endpoint. `/api/admin/seed` accepts `username` as an email address and is disabled once a recruitment manager has been assigned; remove `ADMIN_SECRET` after setup. The existing Prisma seed command is also available for local initialization.

Official email contacts and contact-form submissions are unavailable until the organization domain and mail service are configured. The contact page explains this and does not collect or send messages. Expired vacancies and sample news from the ZIP are not presented as current. Metrics from the supplied source should be verified before publication.

## Project structure

```text
prisma/
  migrations/                 Versioned database migrations
  schema.prisma               Relational data model
  seed.ts                     Permission catalogue, recruitment/CMS roles, optional first Super Admin
src/
  app/                        Public pages, Auth.js routes, CMS, and recruitment workspace
  components/
    recruitment/               Public application and staff review components
    cms/                      CMS shell, forms, and safe Markdown rendering
    site/                     Hand in Hand header, footer, and contact availability page
    ui/                       shadcn/ui components
  features/recruitment/       Validation, candidate services, screening, data access, and file handling
  features/cms/               Organization-scoped CMS actions and content helpers
  lib/                        Auth, AI screening, email, locale dictionaries, and shared infrastructure
docker-compose.yml            Local PostgreSQL service
prisma.config.ts              Prisma schema, migration, seed, and connection config
.private/                     Private local resume storage (git-ignored)
```

## Local development

Requirements: Node.js 20.9 or newer, npm, and Docker Desktop (or a compatible Docker Engine).

In PowerShell:

```powershell
Copy-Item .env.example .env
# Generate a random secret and copy its output into AUTH_SECRET in .env
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
# Optionally set SEED_ADMIN_EMAIL and a SEED_ADMIN_PASSWORD of at least 14 characters in .env
docker compose up -d db
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `db:migrate` creates or updates the local schema. The seed creates the organization, Recruitment Manager role, CMS permissions, and built-in CMS roles; if the seed admin variables are set, it creates or updates that staff login and assigns Super Admin. Visit [http://localhost:3000/admin](http://localhost:3000/admin) for the CMS or [http://localhost:3000/admin/recruitment](http://localhost:3000/admin/recruitment) for recruitment. Email notifications are disabled by default with `EMAIL_NOTIFICATIONS_ENABLED=false`; candidate updates remain visible in the portal, and shortlisted applications require manual HR review. When a sending domain and SMTP service are available, configure `EMAIL_NOTIFICATIONS_ENABLED=true`, SMTP credentials, and the HR recipient. For local testing without external delivery, Mailpit is defined in Docker Compose; start it with `docker compose up -d mailpit`, then open [http://localhost:8025](http://localhost:8025). Configure `ANTHROPIC_API_KEY` to enable screening; without it, applications fall back to manual review. Sign in at [http://localhost:3000/admin/login](http://localhost:3000/admin/login). The default organization slug is `chigaitan`; configure `RECRUITMENT_ORGANIZATION_SLUG` consistently if you change it.

To bootstrap the first recruitment manager over HTTP, temporarily set `ADMIN_SECRET` and send `POST /api/admin/seed` with `{ "secret": "...", "username": "admin@example.org", "password": "at-least-14-characters" }`. The endpoint accepts an email as `username`, only works before a recruitment manager is assigned, and should be disabled by removing `ADMIN_SECRET` after use.

Use `/admin/recruitment/jobs/new` to add a real vacancy. No sample jobs or candidate records are seeded.

Useful checks:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run db:deploy` applies committed migrations in a deployment environment. Never commit `.env`; `.env.example` contains local-only sample credentials and must not be used as production configuration.

## Roadmap

1. **Public website:** English, Kiswahili, and French pages; English default; responsive program information and contact links.
2. **Recruitment portal:** Localized vacancy browsing; candidate accounts and application tracking; AI-assisted screening; HR email decisions; job publishing; staff pipeline; status history; protected PDF/DOC/DOCX resumes.
3. **Organization platform:** Permission-filtered dashboard and organization, project, beneficiary, donor, finance, employee, volunteer, and document modules.
4. **Reporting and assurance:** Exports, permission/API tests, privacy review, performance checks, and Tanzanian data-protection review.
5. **Deployment:** Production secrets, managed database migrations, external private object storage, monitoring, and backup/recovery.

## Privacy and security

The supplied ZIP contains a hard-coded administrator secret in its PHP configuration. It was not copied into this application; retire or rotate that legacy credential if the old site was ever deployed. Recruitment sign-in, registration, and application throttles use PostgreSQL-backed HMAC-keyed buckets, shared across app instances without storing raw rate-limit identities. HR action tokens are random, one-use bearer credentials stored as SHA-256 hashes; because email clients may prefetch links, review the HR email-action flow before production use. Local resume storage is private to the application process but requires a persistent, private volume in production; add malware scanning and managed object storage before serverless deployment. The AI integration is decision support and must be monitored for bias and errors; HR must review shortlisted applications. Before collecting real applications, confirm applicable Tanzanian data-protection requirements, publish a privacy notice and retention schedule, and implement data-erasure workflows, backups, and incident response. Production hosting must support Next.js `after()` execution or provide a durable screening queue.

## December 2026 verification

See the [system audit](docs/audit/READINESS-2026-12.md) for local test instructions, known limitations and release gates.

See [controlled release gates](docs/RELEASE-GATES.md) for required APP_ENV profiles, proxy rules, monitoring and recovery checks.

## Final validation

See the [production decision](docs/audit/PRODUCTION-READINESS-REPORT.md), [test ledger](docs/testing/FINAL-TEST-REPORT.md) and [recovery policy](docs/database/BACKUP-STRATEGY.md). Staff with both CMS settings and user permissions can open System administration → System health at /admin/health. Optional LAST_BACKUP_AT, LAST_RESTORE_TEST_AT and LAST_MAIL_TEST_AT accept operator-reported ISO timestamps. They do not certify health.

See the [contact profile and private inbox guide](docs/CONTACT.md) for contact settings, directions and handling enquiries.
