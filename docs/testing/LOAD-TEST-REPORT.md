# Isolated traffic study

**Partially Verified.** The final ramp stopped at the latency threshold. This is a performance gate failure at that level despite zero HTTP errors.

| Concurrent requests | Requests | Errors | Mean ms | p50 | p95 | p99 | Requests/s | CPU % | RAM % | DB connections | Probe max ms |
|---|---|---|---|---|---|---|---|---|---|---|---|
|10|30|0|243|213|343|344|38.8|50|74|12|5.98|
|25|75|0|828|855|1022|1029|27.3|69|74|12|2.64|
|50|150|0|940|990|1100|1120|46.5|30|75|12|2.16|
|100|300|0|2064|2035|3028|3079|40.1|42|75|12|2.67|

See [last ramp](load-local.json), [previous run](load-100.json) and [initial test](load-first.json). Previous 100-level p95 was 2222 ms. The variance and throughput plateau warrant profiling. No individual SQL bottleneck was established. Connections include the harness. The probe measures pg_stat_activity round-trip latency. CPU measures host activity over the stage and memory is peak sampled host use.

Run isolated-recruitment.mjs only against the disposable cluster with LOAD_TESTS=1 and QA_VUS set to a cap, default 25. Three batches at each level mix home, Kiswahili, projects, news, careers with and without query, procurement, public jobs API and dashboard using one synthetic staff identity. Stop after a batch for any error, 90% CPU or memory, 40 sampled connections or at least 5% over three seconds. The 250 and 500 stages were skipped. This is a burst harness, not sustained independent sessions.

Use Playwright for browser state. For approved staging use k6 or Artillery on a separate generator with distinct identities and think time. Measure route p95, event-loop delay, pool waits and representative query plans. Profile images, fonts and bundles with Lighthouse and inspect dashboard counts before changing caching. Separate static and authenticated requests. Run soak and recovery intervals. No production load testing.
