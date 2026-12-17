# ARCHITECTURE REVIEW

Next.js App Router separates public locale routes, staff workspace, CMS and candidate dashboard. Prisma services share a PostgreSQL adapter. API and server action status updates still duplicate policies. Consolidate them behind a transaction service before adding more stages. Store notification work with the committed transition and process it idempotently.
