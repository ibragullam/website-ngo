# TEST RESULTS

## Baseline and batch 1

| Check | Result |
|---|---|
| git status --short, git diff --stat, git ls-files, rg --files | Eight tracked changes plus untracked functionality before edits |
| node -v, npm -v, git --version, npm run, npm ls --depth=0 | Direct dependencies resolved |
| Get-Service *postgres*, netstat -an, docker compose config --quiet, docker ps | Native PostgreSQL active, Docker config access warning and engine unavailable |
| Prisma validate, migrate diff and read-only metadata | Passed, no schema drift |
| npm audit and npm outdated | Online audit superseded offline zero. Three high entries. Outdated needed cache access after ENOTCACHED and EPERM |
| npm test | 7 baseline, 10 after changes. Initial tsx Windows lookup ENOMEM resolved outside sandbox |
| npm run build | Two builds passed, 85 pages generated each time |
| Local next start | Root 307. English, French, Kiswahili, careers, news and HR confirmation returned 200 |
| Production session | 500 UntrustedHost without canonical origin, 200 with process-local AUTH_URL |
| Local next dev | Crypto prerender error reproduced on login and dashboard. Final login, registration, staff login, English home and session 200. Dashboard 307. No final dev log errors |

Production dashboard returned a streamed redirect marker with HTTP 200. Verify browser navigation independently. Synthetic HR input tested rendering and negative POST validation only. No live hiring decisions or external messages were sent.
Final TypeScript check with incremental output disabled and npm run lint both exited 0.
