# Careers portal

The public entry points are /en/careers, /sw/careers and /fr/careers. Use the same host for SITE_URL, AUTH_URL and the browser. For local development use http://localhost:3000.

## Publishing

Only published, active vacancies in the configured organization are listed. A closing date includes the full UTC date. New and closing-soon badges use seven-day windows. The closing date filter means on or before that date. Results contain eight roles per page.

Include the country in the location, for example “Dar es Salaam, Tanzania”. Country search matches location text. Vacancy content and salary ranges display as authored. Review the inclusion statement, process, photographs and any sample listings before launch.

## Candidate data

The additive migration 20261216095000_candidate_job_tools creates CandidateJobItem and CandidateJobAlert. A candidate can save a role or explicitly save the text of an incomplete application. The dashboard shows active saved vacancies and drafts. Drafts omit files and consent. On submission the matching stored draft and bookmark are cleared in the submission transaction. Closed vacancies disappear from saved lists. Set a retention policy for dormant drafts and candidate records before production.

## Vacancy emails

Keep email disabled until SMTP delivery and the organization domain are approved. Set SITE_URL, SITE_NAME, SMTP_HOST, SMTP_PORT, FROM_EMAIL and SMTP credentials if required. Use EMAIL_NOTIFICATIONS_ENABLED=true and a separate random JOB_ALERT_SECRET with at least 32 characters. Never put secrets in URLs or logs. Restart after changing configuration. If settings are absent, new subscriptions are hidden.

Candidates request a confirmation email while signed in. The link expires after 24 hours. Opening it does not opt anyone in. An explicit confirmation POST enables the subscription. Candidates can unsubscribe on the dashboard.

Schedule the following command in the deployment environment with the same SITE_URL and JOB_ALERT_SECRET. Do not run it against the live service during tests.

```sh
node --env-file=.env scripts/deliver-job-alerts.mjs
```

With injected variables omit --env-file. A scheduler can invoke it every five minutes. Each invocation checks up to 25 subscriptions whose last check was over an hour ago. Increase frequency or worker capacity for larger audiences. Jobs require publishedAt timestamps. The worker claims a ten-minute lease and advances the checkpoint after successful processing. An interrupted send may be retried. Monitor rejected sends, backlog and SMTP errors. No external schedule is installed by this repository.

## Verification

Run npm run db:generate after installing dependencies, then npm run lint, npm test and npm run build. tests/isolated-recruitment.mjs expects the built app and QA_DATABASE_URL for a disposable ngoqa PostgreSQL cluster at 127.0.0.1 port 55486 with migrations applied. It creates synthetic records and captures SMTP on loopback. It must never target a working database.
