# DATABASE AUDIT

Local PostgreSQL 18.7 returned 39 tables and seven completed migrations. Prisma 7.10.1 validation and migrate diff from the configured datasource to prisma/schema.prisma passed. No migration applied. Compose targets 17 and port 5432 is occupied.

RecruitmentApplication has unique job/email and job/candidate constraints plus an organization, status and submission index. Stage writes now check expected state. Validate transactions with independent clients in an isolated database. No restoration or historical data verification performed.
