# Website traffic

Open /admin/traffic using a staff account with cms:settings. The dashboard and sidebar link to this report. Choose a date range, language, screen size or exact public path and apply the filters before exporting CSV. Dates are inclusive in Tanzania time (UTC+3). Refresh to see new visits.

## Launch

- Apply npm run db:deploy to the target PostgreSQL database as part of release. Build with npm run build and serve over HTTPS with APP_ENV=production, NGO_DEMO=false, the canonical SITE_URL and a stable AUTH_SECRET. Ensure WEBSITE_TRAFFIC is unset. Keep /api/traffic reachable on that origin.
- Update the public privacy notice with the analytics purpose, retention and footer control. Review the consent text before launch. No third-party analytics account is required.
- Set WEBSITE_TRAFFIC=off and restart to disable collection. Development and demo sites are off by default. Use APP_ENV=test and WEBSITE_TRAFFIC=preview only with a disposable, separate database. Preview and production use the same table structure.
- Verify on launch by allowing analytics on a public page, visiting a second page and refreshing the report. This counts real views. No historical data is reconstructed.

## Reading the report

Only participating browsers are measured. Declining in Analytics preferences removes the local browser ID and stops future tracking. Browser privacy signals, storage restrictions, JavaScript blocking, network failures and bot filtering can reduce coverage. A random ID expires after 30 days. Multiple browsers, storage resets and ID rotation may count one person more than once. IDs are counted distinctly per period, page and day, so adding daily visitors can overcount. A view is an eligible visible page load or path change, including reloads. Screen size groups are based on viewport width in CSS pixels (below 768, 768–1023, 1024 and above).

PostgreSQL stores an organization-scoped keyed digest, public path, day, screen category and view count. The report excludes query strings, fragments and form fields. Short-lived rate limits also use a keyed digest. The first recorded visit each day triggers removal of traffic older than the rolling 366-day window. If traffic stops, cleanup waits for a new visit. Manage exported CSV files and infrastructure logs separately.

