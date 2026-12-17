# Access validation

The isolated suite covers staff and candidate credentials, callback safety, sign-out, seven permission profiles, direct URL refusals, API ownership, HR confirmation, private résumé and document access, procurement reviewer restrictions and second-person publication. Health requires active staff CMS read, settings and user administration permissions. Restricted website managers cannot access the module. Screening counts additionally require recruitment read access. Health reports process-level signals and no applicant details.

Password creation uses bcrypt cost 12. Session configuration is JWT with an eight-hour lifetime. Hosted CSRF cookies were simulated on loopback. Real session expiry, cross-device revocation and a full hosted cookie lifecycle remain unverified. No MFA or self-service password-reset workflow was identified. Require an approved identity and recovery procedure before launch, including a decision on privileged MFA.
