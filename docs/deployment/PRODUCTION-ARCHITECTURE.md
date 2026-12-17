# Hosting decision

Start staging with one supervised Ubuntu Node service behind a TLS reverse proxy, private managed PostgreSQL with point-in-time recovery and persistent separate mounts for CMS images, released documents and résumés. This fits current filesystem writes and Next after-response work. Reserve enough database connections for every process and maintenance. Benchmark before sizing. A single application host is a failure domain.

| Option | Tradeoffs |
|---|---|
| Ubuntu VPS with local PostgreSQL | Low recurring complexity for a small installation, manual patching, backups, monitoring and failover. Shared resource contention and host failure affect both tiers. |
| Docker on Linux | Reproducible artifact, easier rollback and resource caps. Requires persistent mounts, image scanning and orchestration for high availability. |
| Azure App Service or container platform with managed PostgreSQL | Managed identity, metrics and redundancy options. Validate writable storage, networking, warmup and post-response execution. Higher service cost and provider coupling. |
| Managed database with Ubuntu or another cloud VM | Independent backup and HA policy, flexible Node release, extra network latency and database cost. App patching and storage replication remain operator duties. |

Route DNS through optional WAF/CDN and TLS edge to loopback Node. Cache only immutable approved assets. Bypass caches for staff, personalized, preview and protected content. Permit inbound 443 and redirect-only 80. Limit management to VPN and restrict private PostgreSQL 5432 to app and recovery identities. Deny direct 3000, database, private file and monitoring access. Allow outbound traffic only to approved DNS, time, storage and integration endpoints. Separate backup credentials and private metrics networks.

The blackbox exporter and Prometheus suit readiness probes, Grafana suits dashboards. Uptime Kuma is a simpler availability alternative. Cloud monitoring can supply managed alerts. Consider OpenTelemetry traces or a redacted Sentry configuration only after privacy review. No remote collector is active. Configure alert ownership and thresholds per [operations guide](../RELEASE-GATES.md).
