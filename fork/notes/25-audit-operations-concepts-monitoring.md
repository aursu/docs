# 25 — Audit against the code: Operations, replication, concepts and monitoring

Date: 2026-12-14.

The third part of the page-by-page check: Site Replication, the 7 concept
pages and the 8 monitoring pages under Operations, checked against aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15` and aursu/mc
`RELEASE.2026-12-11T18-12-32Z.aursu.8`. Site Replication, Erasure Coding,
Healing, Architecture, the healthcheck API, Metrics and Alerts, Grafana and
InfluxDB had nothing the code contradicts.

## What

- **Thresholds and Limits**:
  - object and part sizes as the code limits them: 5 TiB for a single `PUT`
    and for a part (`globalMaxObjectSize`, checked for each part), parts of at
    least 5 MiB, at most 10,000 parts. The code has no 50 TiB object limit
    and no 5 GiB part limit;
  - list multipart uploads returns up to 10,000 uploads (`maxUploadsList`);
  - object versions are not limited by default (`object_max_versions`
    defaults to the maximum int64);
  - read quorum is the data drives, write quorum the data drives plus one at
    half parity (`cmd/erasure-metadata.go`), not `N/2` and `N/2+1`, which hold
    only at half parity.
- **Availability and Resiliency**: read quorum equals the data shards, not the
  parity; with parity below half, write quorum equals the data shards.
- **Object Scanner**: the default delay factor is 2 (`slow` is 10); the
  command is `mc admin scanner status`.
- **Core Operational Concepts**: a decommission can be cancelled
  (`mc admin decommission cancel`); the pool stays out of writes.
- **Logging** (two pages): the webhook targets receive a `POST`, not a `PUT`.
- **Audit log structure**: `tags` holds one entry per erasure set call, named
  after the call, valued `name=<object>,pool=<n>,set=<n>`
  (`auditObjectErasureSet`); there is no `objectErasureMap` or
  `objectLocation` with a list of drives.
- **Metrics version 2**: there is no route for the base path
  `/minio/v2/metrics/`; the per-node endpoint `/minio/v2/metrics/node` is
  named instead.
- **Prometheus**: `mc admin prometheus generate` prints only the
  `scrape_configs` entry, with the alias host as the single target; the
  samples of step 1 no longer show a `global:` block or several targets, and
  the advice that follows says to add them in the Prometheus configuration.

## Why this way

- **The code's limits, not S3's.** The 50 TiB and 5 GiB figures are Amazon
  S3's documented limits, which upstream's page copied. MinIO's code checks
  5 TiB per request and per part and 10,000 parts, and the page now says that.
- **The general quorum formula.** The `N/2` case stays as the example of the
  `K+1` rule, which the erasure coding page already explains.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
