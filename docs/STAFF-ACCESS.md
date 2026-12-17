# Staff Access and unified administration

## Entry points

The public header contains a localized home logo, four dropdowns, Contact and Donate. The footer contact group provides Staff Access in English, Kiswahili and French. Its destination remains /staff-hub. The job seeker sign-in remains /auth/login.

| Path | Purpose and permissions |
| --- | --- |
| /staff-hub | Private, non-cacheable gateway. Ignores caller-supplied destinations. |
| /admin/login | Existing Auth.js staff credentials form. Only local administration callbacks are accepted. |
| /admin | Chooses a landing page from the current staff permissions. |
| /admin/dashboard | Unified dashboard for staff with CMS read access. Recruitment counts require explicit recruitment read permission. |
| /admin/website | Website overview and localized links. Editing controls depend on CMS permissions. |
| /admin/content | Checked redirect to the CMS library. |
| /admin/recruitment | Existing recruitment workspace, including vacancies, screening, applications and documents. |
| /admin/procurement | Checked redirect to the existing organization-scoped notice editor. |
| /admin/procurement/reports | Published notice counts and categories. Requires procurement access. |
| /admin/engagement | Verified contact and social channel review. Requires CMS settings permission. |
| /admin/seo | CMS metadata coverage and public previews. Editing requires CMS management permission. |
| /admin/users | Checked redirect to the existing user administration page. |
| /admin/settings | Checked redirect to the existing website settings. |

The default destination for a website administrator is Website management. Editors land in Content management. Dedicated recruitment and procurement staff land in their respective workspaces. Procurement auditors enter the notice dashboard with read-only procurement access. Super administrators and staff with recruitment plus procurement or CMS management enter the unified dashboard. A permitted explicit deep link still takes precedence at login. Use Ctrl+K or Command+K to find authorized modules. A staff member with several roles can change modules from the sidebar without signing in again.

## Architecture and safeguards

Previously the gateway prioritized recruitment and the two workspace shells assembled different permissions. Both now use the same request-scoped principal lookup. Auth.js provides identity and the server rechecks active account, organization, role assignments and permission keys. CMS, recruitment and procurement keep their own server-side guards. The sidebar never grants a capability. Candidate identities are excluded from the staff principal. Recruitment management still requires recruitment read and manage permissions. Procurement grants are resolved within the organization independently of recruitment. An auditor role does not remove separately assigned permissions. Assign only CMS read plus the procurement Auditor grant for a read-only auditor.

The public header and footer use separate link lists. Existing private path exclusions, X-Robots-Tag headers, authentication providers, session lifetime, password hashing and recruitment APIs remain in place. The gateway and aliases issue HTTP redirects. Streamed Next.js pages can send a shell with HTTP 200 before redirecting the browser, so the access checks also verify destinations and protected resource responses.

No database migrations, production data edits, dependency changes or external deployment were made. The local Git rollback snapshot is 195990fbab6892d84f957036c022b0070a085a5e. Inspect it in a separate worktree before selectively restoring files. It excludes ignored files, local credentials, uploads and database data. See the [file inventory](testing/STAFF-ACCESS-FILES.md).

## Validation

- Production build, TypeScript, ESLint, 12 project unit tests and the separate procurement deadline test passed.
- Public routing covered 99 localized pages, 55 redirects, 58 sitemap entries, 312 menu interactions and 936 dropdown links. The suite checks the header order, absence of staff links in primary navigation and presence of exactly one visible footer link across themes and widths.
- An isolated PostgreSQL cluster and Chromium exercised seven role combinations, a credentials sign-in, safe callback fallback, search shortcut, private route denials, settings access, candidate separation and direct application, export and résumé requests. Tested 64 staff layouts at 320, 390, 768 and 1440 pixels, covering eight views in light and dark modes.
- Existing CMS, recruitment and procurement suites passed. These included document release and withdrawal, review, revision recovery, publishing, vacancy workflows, application duplicates, private résumé access, screening fallback, email capture, decision concurrency, 5,001 export records, procurement deadlines, cancellation and withdrawal. The procurement public suite passed 52 layout checks. QA data and staff screenshots are synthetic. The disposable cluster was stopped.
- Run npm run build, npm run typecheck, npm run lint and npm test for core validation. Run node tests/routing.mjs with the regular site on localhost port 3000. Set STAFF_TESTS, CONSOLE_TESTS and PROCUREMENT_TESTS to 1 with the existing isolated database harness tests/isolated-recruitment.mjs. The harness requires a disposable loopback PostgreSQL instance on port 55486 and refuses other destinations.

## Evidence and follow-up

[Public header](testing/staff/header.jpg) · [Footer](testing/staff/footer.jpg) · [Dashboard](testing/staff/dashboard1440light.jpg) · [Mobile dark](testing/staff/dashboard390dark.jpg) · [Recruitment](testing/staff/recruitment1440light.jpg) · [Website](testing/staff/website1440dark.jpg)

The checks used local Chromium and simulated screen sizes. Test assistive technology and physical devices before rollout. Live AI and external email delivery were disabled. Engagement and SEO currently use website settings and CMS metadata. No external analytics or campaign service was connected. Existing sign-in has no additional MFA provider configured. Evaluate MFA for privileged roles and periodically review combined roles.
