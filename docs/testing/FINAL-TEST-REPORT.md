# Validation ledger • 17 December 2026

| Requirement | Test and evidence | Result | Remaining risk | Required action | Approval dependency |
|---|---|---|---|---|---|
| Build and types | npm run build, typecheck and lint | Passed | Hosted runner untested | Verify CI | Repository owner |
| Regression | npm test, 22 passed, zero failed or skipped | Passed | No exhaustive coverage | Keep branch checks | None locally |
| Startup and headers | hosted-smoke.mjs with synthetic origin, invalid demo, cookies, valid and foreign POST, canonical redirect | Passed | No public TLS test | Verify real edge | Staging authorization |
| Public rendering | local-release.mjs across seven views, demo write refusal and image/CSP checks, 40 requests at concurrency four, p95 453 ms on final run | Passed | Chromium only | Real devices and additional engines | QA owner |
| Responsive and accessibility | Existing 858 layouts and 66 axe scans, refreshed staff checks | Partially Verified | Historical matrix | Repeat before promotion | QA owner |
| Access | isolated-recruitment.mjs and staff-access.mjs with seven roles, direct routes, health permission boundary, sign-out and API ownership | Passed | No sign-in expiry wait or MFA | Verify privileged policy | Security |
| CMS | console.mjs with scheduled second-person approval, private releases, trash and restore | Passed | Persistent storage untested | Volume test | Operations |
| Recruitment | Synthetic jobs, duplicate prevention, private résumé, saved roles, alert links, manual review and 5,001-row export | Passed | Live integrations unavailable | Human review drill | HR |
| Procurement | procurement.mjs with author, approver, extension, withdrawal, cancellation and access checks | Passed | Official release review | Validate materials | Procurement |
| Database | Prisma status and schema diff, no changes | Passed | Production drift unknown | Target inspection | DBA |
| Recovery | [Synthetic restore](BACKUP-RESTORE-TEST.md) | Passed | Hosted key and restore untested | Schedule approved drill | Operations |
| Mail and AI | [Integration checks](INTEGRATION-TEST-REPORT.md) | Partially Verified | External delivery and costs | Separate approval | Service owners |
| Performance | [QA traffic](LOAD-TEST-REPORT.md) | Failed | 100-request latency threshold exceeded | Profile on staging | SRE |
| Hosted security and infrastructure | Templates and configuration review only | Not Verified | Network controls unproven | Private validation | Infrastructure owner |
| Release | [Approval gates](../deployment/RELEASE-APPROVAL-CHECKLIST.md) | Approval Required | Live impact | Obtain named sign-offs | NGO leadership |

During development ESLint caught an inconsistent render timestamp and an unused import. Both were corrected. One isolated locale assertion failed before the ramp. Reruns with a separate HTTP status assertion passed. The cause remains unconfirmed. The first hosted-origin simulation returned 403 for a valid site request. The revised comparison was verified on the rebuilt server. Production load, live providers, real payments and infrastructure changes were not executed.
