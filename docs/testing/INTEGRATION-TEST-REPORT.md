# Integrations

| Requirement | Check and evidence | Result | Remaining risk and action | Approval |
|---|---|---|---|---|
| Recruitment notifications | Local SMTP sink and one-time actions in isolated-recruitment.mjs | Passed | Inbox placement, TLS and bounce monitoring unknown | Sender owner before live test |
| AI | tests/advice.test.ts with three synthetic recommendations, malformed and inconsistent payloads, contact filtering and quota | Passed | Provider behavior, bias and global cost limit unknown | Privacy and budget owners |
| Manual fallback | Synthetic application reaches staff review with no provider key | Passed | Validate timeouts under authorized provider conditions | AI owner |
| Payments | No financial transaction exercised | Not Applicable | Keep disabled | Separate finance authorization |
| Procurement and media | Isolated publication, extension, withdrawal, private access | Passed | Persistence and malware scanning unproven | Storage owner |
| Production integrations | No external delivery, storage or AI connections tested | Not Verified | Validate approved providers in restricted environments | Explicit authorization |
