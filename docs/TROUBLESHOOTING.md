# TROUBLESHOOTING

## Session returns 500
Check for UntrustedHost and configure AUTH_URL to the canonical origin. Restart and repeat the session request. Preserve host checks.

## Docker cannot bind 5432
Check Get-Service *postgres* and netstat -an. Use a separate published port for Compose and match DATABASE_URL.

## Screening stalled
Check the latest application event and worker logs. Escalate to HR for manual review before retrying. Avoid duplicate messages.
