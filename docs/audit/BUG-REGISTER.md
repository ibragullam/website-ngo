# BUG REGISTER

Baseline locations precede batch 1. Code changes await isolated workflow verification.

| ID | Severity | Finding | Location | Disposition | Validation |
|---|---|---|---|---|---|
| NGO-001 | High | GET mutated HR decisions | api/hr/action/route.ts 28 | POST confirmation added | Verify preview and submit |
| NGO-002 | High | Stale decision links | screening-service.ts 209 | Seven-day stage guard added | Test expiry and replay |
| NGO-003 | High | Skipped write could still notify | screening-service.ts 99 | Commit gate added | Race two workers |
| NGO-004 | High | Read then write race | screening-service.ts 106 | Conditional writes added | Verify one event per transition |
| NGO-005 | High | AI mismatch | ai-screener.ts 11 | Manual fallback added | Exercise inconsistent output |
| NGO-006 | High | Three high package entries | package.json 32?34 | Open | Retest auth and SMTP after review |
| NGO-007 | High | No durable retry | api/applications/route.ts 125 | Open | Restart during screening |
| NGO-008 | Medium | CSV cap | export/route.ts 41 | Open | Export 5001 records |
| NGO-009 | Medium | Search absent from export | applications/page.tsx 104 | Open | Compare filters |
| NGO-010 | Medium | Unbounded lists | recruitment/data.ts 185 | Open | Benchmark pagination |
| NGO-011 | Medium | Initial language fixed | app/layout.tsx 18 | Open | Inspect localized HTML |
| NGO-012 | Medium | Port conflict | docker-compose.yml 10 | Open | Allocate distinct port |
| NGO-013 | Medium | Postgres version mismatch | docker-compose.yml 3 | Open | Test aligned image |
| NGO-014 | Medium | Local media | account-actions.ts 457 | Open | Test shared storage |
| NGO-015 | Medium | Limited tests | package.json 16 | Partial | Expand integration coverage |
| NGO-016 | High | Untracked source | Git status | Snapshot only | Verify clean checkout |
| NGO-017 | Low | Beta authentication | package.json 32 | Review | Compatibility tests |
| NGO-018 | Medium | Prerender crypto | auth/login/page.tsx 34 | Request boundary added | Check dev logs |
| NGO-019 | High | UntrustedHost | .env configuration | Set AUTH_URL per environment | Session must return 200 |
