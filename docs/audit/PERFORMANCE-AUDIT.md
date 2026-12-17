# PERFORMANCE AUDIT

Recruitment lists in src/features/recruitment/data.ts at baseline lines 23, 160 and 185 lack pagination. The CSV route buffers up to 5,000 rows. Add stable ordering, cursor pagination and streaming export. Compare query plans and p95 latency at representative volumes in staging. No load or bundle benchmark was performed.
