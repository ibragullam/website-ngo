# ARCHITECTURE

Public routes live under src/app/[lang]. CMS and recruitment staff routes use separate admin groups. Candidate sessions are checked before loading dashboard data. Server helpers in src/lib resolve principals. Feature services use Prisma and PostgreSQL. Review the [architecture assessment](audit/ARCHITECTURE-REVIEW.md) before extending workflows.
