# Private staging acceptance

Use separate origin, VPN or identity gateway, credentials, PostgreSQL cluster and storage. Inject .env.staging.example values without copying any local secrets. Load only synthetic fixtures. Disable demo mode, live delivery, payments and AI. Run mock email and AI checks in the isolated test profile. Never point staging at operational services.

- [ ] Check TLS, redirects, cookies, logout, expiry and all role boundaries.
- [ ] Check multilingual public routes, sitemap, keyboard and screen reader behavior and small displays.
- [ ] Verify CMS approval timing, private downloads, vacancy submission, HR decisions and procurement review.
- [ ] Verify database isolation, recovery, file checksums, monitoring and contact escalation.
- [ ] Repeat controlled traffic runs and inspect CPU, memory, query latency and service restart behavior.
- [ ] Capture evidence for every gate and obtain separate approval before any infrastructure change.
