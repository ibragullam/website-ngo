# DEPLOYMENT

Provision an isolated staging database and persistent storage. Set AUTH_URL and SITE_URL to the same canonical origin. Configure AUTH_SECRET and DATABASE_URL outside source control. Validate schema, generate the Prisma client in the build environment, run tests and lint, then npm run build and npm start. Confirm /api/auth/session, login redirects and static media before traffic. Apply only reviewed migrations after a restore drill. Retain the last working artifact and configuration for rollback.

Follow the [current runtime contract and deployment gates](RELEASE-GATES.md) before starting staging or production.
