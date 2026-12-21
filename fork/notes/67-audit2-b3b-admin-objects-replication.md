# 67 — Second audit, batch B3b: batch jobs, replication, object management, SSE

Date: 2026-12-21. The second half of the second audit's non-critical findings
on the administration section (B3a, note 66): 46 findings on batch jobs, bucket
replication, concepts, the Console pages, object management and tiering,
server-side encryption and the shared includes they use.

## How each finding was checked

Against docs `main` at `5406eca`, MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19`,
mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`, aursu/console `master` and
minio-go v7.0.90. Live on the build host: `mc mirror` between buckets
(user metadata is copied; `Content-Type` was not kept as set), `--rewind` with
an ISO 8601 value (refused), the dotted and RFC 3339 forms (accepted).

A tier pointing back at the same deployment hung the tier operations of the
test server (`mc ilm tier ls` stopped answering) until it was recreated; the
`--prefix` rule was then checked in the code instead.

- 42 confirmed and 4 confirmed in part, fixed here. In part: the keyrotate
  sample and `path:` were partly documented already; `mc mirror` copies user
  metadata but not every header as set; the Console session cap is 12 hours,
  while the claimed `MINIO_STS_DURATION` precedence was not checked and is left
  out.

## What changed

- **A code defect, documented.** In `keyrotate` jobs `createdAfter` and
  `createdBefore` select the opposite objects
  (`cmd/batch-rotate.go:327-335` compares the other way round than batch
  replicate and expire). The page warns until the code is fixed.
- **Steps that fail.** SSE-KMS and SSE-S3 setup exported the KES variables in a
  shell and restarted with `mc admin service restart`, which keeps the old
  environment: the variables now go into the environment file and the service
  restarts. A remote tier bucket that holds data needs an empty prefix (MinIO
  refuses otherwise). `--noncurrent-transition-tier` needs the days with it.
  `mc replicate add` needs a distinct `--priority` per rule. The `--enc-c`
  example key was 31 bytes plus a newline. `--rewind` takes the dotted forms or
  RFC 3339, not ISO 8601. `mc replicate resync status` names the alias.
- **Behaviour described wrongly.** Versions pending a replicated delete are
  hidden from listings; lone delete markers expire with `--expire-days`;
  `mc replicate add` enables delete replication by default and keeps
  `metadata-sync` on; the lifecycle S3 API uses XML; ILM expiry rules can
  replicate between sites; the Console neither deletes KMS keys nor shows
  notification target details; it shows a new secret key once; a KMS
  configuration (not a bucket default) cannot be removed; the TLS handshake
  does not authenticate users; `mc mirror` copies user metadata.
- **Missing reference.** `s3:ForceDeleteObject` on the object delete page; the
  keyrotate fields' places in the YAML; the replicate job's `tags` and
  `metadata` filters; `admin:ListBatchJobs` covers `mc batch status`; S3
  remotes for batch replicate; `s3:ResetBucketReplicationState` added to the
  example replication admin policy (the resync page now says it is included).
- **Smaller.** Command names (`mc admin bucket remote add`), removed outline
  steps, "one-way active-active", placeholders on the MinIO tier page, the
  MinIO tier's `--region` (stored, not used), the Azure shared key vs service
  principal, `mc` needing only the source cluster, the expiration page asking
  for tier permissions, SSE-S3 vs SSE-KMS labels.

## Not changed here

- MinIO: the inverted `keyrotate` date filters; `--region` ignored by the MinIO
  tier client; a tier pointing at its own deployment hanging the tier
  operations (seen once, not analysed).
- mc: `metadata-sync` cannot be switched off with `--replicate`.
