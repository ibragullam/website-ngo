# CHANGELOG

## 2026-12-16 ? Recruitment batch 1

- src/app/api/hr/action/route.ts renders confirmation and validates POST.
- src/features/recruitment/{screening-service,actions,validation}.ts and src/app/api/applications/[id]/status/route.ts guard transitions and revoke pending links.
- src/lib/ai-screener.ts delegates mismatches to manual review.
- src/app/auth/{login,register}/page.tsx and src/lib/{candidate,cms,recruitment}-auth.ts defer session work until request time.
- .env.example documents AUTH_URL. tests/recruitment-validation.test.ts adds three checks.
- Added documentation and audit records. No dependency or database migration changes.

Rollback by comparing the archived baseline with these paths in a separate folder. Restore only reviewed files and rebuild. Never replace intervening user work wholesale.
