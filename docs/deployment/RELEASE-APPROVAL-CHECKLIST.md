# Production decision — HOLD

No approvals are inferred. Each gate needs the responsible person's name, date, artifact hash and evidence link in the release record. Do not deploy when a required gate is open.

| Gate | Local evidence | Remaining requirement | Status | Approver |
|---|---|---|---|---|
| 1 Quality | Build, static checks and isolated tests | Confirm hosted release artifact and acceptance | Partially Verified | QA lead |
| 2 Security | Role tests, startup and cookie simulation | Hosted TLS, MFA decision, privacy and independent findings review | Partially Verified | Security |
| 3 Database | No local drift, synthetic recovery | Live backup, restore evidence, migration review and separate authority for DDL | Approval Required | DBA |
| 4 Integrations | SMTP capture and mock advice | External storage, sender validation and AI or payment authorization if required | Approval Required | Service owners |
| 5 Performance | Bounded QA batches | Representative staging load, sustained capacity and resource plan | Partially Verified | SRE |
| 6 Operations | Probe and backup templates | Activate and test alert delivery, schedule, recovery and rollback | Not Verified | Operations |
| 7 Business | No release consent | Verify official content, recruitment, procurement, safeguarding, privacy and explicit production approval | Approval Required | NGO leadership |

Staging deployment, live messaging, paid AI, real payments, provisioning, production migrations and public release require separate authorization.
