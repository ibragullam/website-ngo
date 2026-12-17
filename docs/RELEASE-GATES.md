# Controlled release checklist • 17 December 2026

**Decision — Hold public deployment.** This is a local verification and deployment preparation record. It authorizes no production action.

## Baseline and scope

[Previous audit](audit/READINESS-2026-12.md) and [inventory](audit/READINESS-MAP.md) cover the scheduling fix, date validation, protected notice slugs, bounded settings query, dashboard preferences, ignore rules, tooling and loading skeleton. Historical evidence included 17 tests, 858 responsive checks and 66 axe scans. This pass targets configuration, security headers, error handling and recovery. The complete historical viewport matrix was not repeated. The earlier advisory report was a point-in-time result. Refresh dependency and image scans on the actual release artifact.

Installed locally on Windows with Node 26.13.1, Next.js 16.4.6 App Router, React 19.3.0, TypeScript 5.9.3, Auth.js 5.0.0-beta.32 and Prisma 7.10.1. Local PostgreSQL 18 and the PostgreSQL 17 Compose declaration differ. Validate the hosting version. The public site supports English, Kiswahili and French.

## Configuration contract

Use the appropriate .env.development.example, .env.test.example, .env.staging.example or .env.production.example as an inventory. These examples do not load automatically. Inject values from a secret store. Keep the local .env and all seed/bootstrap secrets out of release artifacts. Use separate keys, databases, domains and storage for every environment. Never put credentials into NEXT_PUBLIC variables. The local .env has development mode and loopback origins appended where absent. Existing credentials were left unchanged.

- APP_ENV is mandatory. Development and test use loopback origins. Demo data is available only in development with NGO_DEMO=true and both URLs matching the loopback Host. Keep previews bound to 127.0.0.1. Use APP_ENV=test for isolated automated workflows.
- For staging and production use NODE_ENV=production, NGO_DEMO=false and identical canonical HTTPS AUTH_URL and SITE_URL with no path or trailing slash. Set the deployed organization slug explicitly. Supply a freshly generated AUTH_SECRET with at least 32 random bytes encoded as hex. Keep optional recovery and alert secrets independent and of equal quality. Length and diversity checks cannot certify entropy. Replacing the session key invalidates sessions. Sessions use JWT with an eight-hour configured lifetime. Recheck account revocation and privileged access before handover.
- Use PostgreSQL URL credentials and sslmode=verify-full. Only the optional schema parameter is also accepted. Configure trusted CAs through the host and verify the actual connection certificate and hostname. Provision a least-privilege runtime account separately from the migration owner. Startup checks configuration syntax. The health endpoint checks database connectivity using SELECT 1.
- Set RECRUITMENT_UPLOAD_DIR to an existing absolute writable private volume outside the deployment tree, accessible only by the application identity. Confirm it is outside **all** web roots. Persist public/uploads/cms separately and persist .private/cms-documents on a private mount. Startup checks cannot verify ACLs, durability, malware scanning or encryption. Never serve the project from an XAMPP directory alias. Only the Next.js listener should receive forwarded requests.
- Keep EMAIL_NOTIFICATIONS_ENABLED=false until real mail is approved. Hosted enablement requires a sender, HR recipient, site name and authenticated SMTP on 465 with implicit TLS or 587 with mandatory STARTTLS. Test delivery, DNS alignment, bounces and private links on authorized accounts. Do not enable scheduled jobs before ownership and delivery are verified.
- Keep AI_SCREENING_ENABLED=false with no provider key. Production use requires explicit enablement, a key, model and AI_REQUEST_LIMIT between 1 and 1000. Staging blocks external AI and email. Assess consent, minimization, retention, bias, human review, costs and fallback before activation. Mock recommendations and manual fallback have been verified locally.

## Network and observability

Use a private Next.js listener and a TLS terminator. The example in deploy/nginx.conf.example assumes a single trusted proxy. Replace hostnames and certificates, configure unknown-host rejection on the default listener, remove untrusted forwarding headers, and validate with the host's configuration checker. Deny direct origin access at the firewall. The edge redirects HTTP to canonical HTTPS and supplies HSTS. Application proxy checks forwarding metadata. Next redirects can execute before proxy checks, so edge enforcement is essential. Staging needs independent access restrictions even with noindex.

Frame denial, nosniff, strict-origin referrers, permissions limits, CSP and hosted secure cookies are configured. HSTS uses one year without preload or subdomain scope. Only activate HTTPS after verifying certificate renewal and recovery. Production CSP blocks eval, object embedding and third-party scripts. Streaming HTML and theme initialization still use inline scripts and styles. This limits XSS protection. A strict nonce strategy would affect prerendering and needs a separate rendering design and regression plan. Only approved YouTube privacy and Vimeo frame origins are allowed.

Use deploy/blackbox.yml as a module for an authorized HTTPS probe targeting /api/health. Keep probe management interfaces private. Suggested initial alert thresholds are three consecutive failed 30-second probes, certificate expiry within 14 days, sustained 5xx over 1 percent for five minutes with sufficient traffic, and any missed backup deadline. Assign an on-call owner. Collect fixed error events from stderr. Protect framework logs and redact request URLs, query strings, identities, applicant files, tokens and headers at the collector. The proxy template disables access logging until a safe format is approved. Neither infrastructure template was installed or tested on a host.

## Backup and recovery

Run node scripts/qa-restore.mjs only with PG_BIN pointing to PostgreSQL tools and QA_DATABASE_URL for the disposable ngoqa cluster at 127.0.0.1 port 55486, database postgres. Keep writers idle. The script creates a custom archive, SHA-256 sidecar and unique empty rehearsal database, then performs a single-transaction restore and compares public table names and counts. It never drops or overwrites a database. Each run retains a new .private/rehearsal_* archive and database. These local test dumps are unencrypted and restricted to synthetic data. Remove them only under an approved cleanup policy.

For production require encrypted managed snapshots, point-in-time recovery, an independent protected copy and coordinated file snapshots. Agree recovery time and recovery point targets with owners. Restore into a separate network with outbound integrations disabled. Verify checksum against trusted records, roles, grants, migration level, referential integrity, representative files, application access, queues and audit history. Record elapsed time and last recovered transaction. Rehearse failure and rollback before traffic. Local counts cannot establish row-level equivalence, file recovery or production recovery objectives.

## Deployment sequence after separate approval

1. Build from a reviewed snapshot and lockfile. Retain next.config.ts and src/config/startup.ts and runtime.ts with the Node deployment. Preserve the prior immutable artifact, its compatible secret versions and storage snapshots. Run lint, type checks, unit tests, build and hosted smoke tests before promotion.
2. Verify private staging TLS, forwarded identities, redirects, session flags after login, storage permissions, database isolation, backups, role boundaries, localized pages, uploads, accessibility, monitoring and incident contacts. Verify the public and private file stores survive replacement of an instance.
3. Obtain explicit authorization for any infrastructure changes, production migration, live integration or public cutover. No migration is required for this change. Confirm business approval for content and privacy terms. Benchmark representative concurrency and failure recovery on approved infrastructure.
4. Roll out gradually with named ownership. Stop rollout for data integrity errors, broken authentication, failed probes or unexpected error rates. Route traffic back to the previous compatible artifact and configuration. Preserve logs and database state. Never perform an automatic destructive restore.

## Verification record

| Check | Observed local result |
|---|---|
| npm run build, typecheck and lint | Production webpack build and both independent checks passed |
| npm test | 20 passed including runtime rejection, proxy rules and log redaction |
| npm audit --audit-level=low | Zero known advisories on this run, superseding the older three-entry audit |
| node tests/hosted-smoke.mjs | Synthetic staging on loopback port 3197. Refused demo startup, rejected incorrect host and protocol, verified HSTS, indexing, CSP, permissions, frame and MIME headers and Secure, HttpOnly and SameSite=Lax on the Auth.js CSRF cookie. No real TLS or authenticated hosted session was exercised |
| node tests/local-release.mjs | Chromium on normal port 3000 across seven public and login views. No CSP violations, page errors or failed image responses observed. Normal/demo sample isolation confirmed with port 3010 |
| Small local traffic check | 40 successful requests over 10 batches of four including health, English, Kiswahili and careers. Median 74 ms, p95 128 ms, maximum 156 ms. Warm loopback sample only |
| node scripts/qa-restore.mjs | Synthetic PostgreSQL 18 rehearsal_4c41f162a4d09b8c. Custom archive and digest 2464 ms, restore with count verification 6672 ms. All 41 public table counts matched |
| tests/isolated-recruitment.mjs with STAFF_TESTS, CONSOLE_TESTS and PROCUREMENT_TESTS enabled | Passed on the final build, including registration, session boundaries, captured SMTP, manual AI fallback, private resumes, 5,001 exported records, seven role routes, 64 staff layouts, procurement approval and withdrawal, ten console viewport checks, two-person scheduled publishing and document access. QA cluster stopped afterward. |

During verification the initial instrumentation-only approach did not reliably terminate invalid startup. Validation now also runs in server configuration loading. A TypeScript test fixture mismatch was corrected. A CSP probe from Zod was eliminated by disabling browser JIT, and the Next image optimizer's headerless public file reads were restored through a narrowly scoped exception. The browser suite checks for failed image responses. The CSP continues to prohibit production eval.

