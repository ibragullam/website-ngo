# SECURITY AUDIT (historical)

The older advisory counts below are superseded by the [17 December 2026 verification](../RELEASE-GATES.md). Keep this record for context.

Staff helpers check active users and scoped permissions. Private resume storage, hashed HR tokens and Markdown safety tests are present. These controls still need end-to-end authorization tests.

The online npm audit reported three high entries in nodemailer, next-auth and @auth/core. Reachability is unverified. Review compatible releases and exercise mail and session flows before upgrading. Redact HR query strings from proxy logs. Treat email links as sensitive bearer credentials.

GET renders confirmation only. POST requires a validated form and same-origin evidence. Old, superseded or consumed decisions cannot mutate an ineligible application. See [test limits](TEST-RESULTS.md).
