# Final system audit • 17 December 2026

This pass extends [prior remediation](READINESS-2026-12.md) and [hosted controls](../RELEASE-GATES.md). The previous 858 responsive checks and 66 automated accessibility scans remain historical. Targeted checks focused on changed behavior. No new package, migration or production deployment was needed.

| Finding and root cause | Correction | Evidence | Residual risk |
|---|---|---|---|
| AI disposition mapped low scores to rejection and review to shortlist | Only SHORTLIST advances for HR review. REVIEW and REJECT go to IN_REVIEW | Mock policy and fallback tests | Provider untested |
| Provider calls lacked an explicit budget | Require positive attempt limit, bound fields and tokens, disable retries, redact common contact text | Unit tests | A global billing ceiling still needs provider action |
| Demo process could reach normal write and mail paths | Refuse preview applications and block outgoing mail. Prevent staging integration activation | Demo POST and configuration checks | Operators must review stored public content |
| Origin comparisons relied on internal request URLs | Compare against the validated public origin when hosted. Preserve canonical legacy redirects | Synthetic proxy regression changed valid unauthenticated request from 403 to 401 while foreign origin remains 403 | Real edge unverified |
| Operators lacked restricted health signals | System administration links to /admin/health with dual permissions, read-time checks and explicit unknown states | Synthetic administrator and limited accounts | Process-local error times exclude other instances |
| Backup, monitoring, CI and approval documentation incomplete | Encrypted recovery scripts, release templates, checks and risk register | Disposable restore and local scripts | Hosted scheduling unverified |

The second review covered configuration, rate-limit identity handling, static SQL, private files, consent, access boundaries, error categories, transport enablement and negative proxy cases. See [security review](../security/SECURITY-HARDENING.md), [validation results](../testing/FINAL-TEST-REPORT.md) and [release decision](PRODUCTION-READINESS-REPORT.md).
