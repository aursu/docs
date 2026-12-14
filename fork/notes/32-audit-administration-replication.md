# 32 — Audit against the code: Administration, Bucket Replication

Date: 2026-12-14.

The fifth part of the check of the Administration section: the Bucket
Replication overview and its five pages, checked against aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15` and aursu/mc
`RELEASE.2026-12-11T18-12-32Z.aursu.8`.

## What

- **Overview**:
  - the destination can be a different bucket on the same deployment; only
    a bucket replicating to itself is refused
    (`cmd/admin-bucket-handlers.go:179-182`);
  - delete and delete marker replication are on by default in
    `mc replicate add` (`--replicate` defaults to
    `delete-marker,delete,existing-objects,metadata-sync`,
    mc `cmd/replicate-add.go:71-72`);
  - synchronous replication is the `mc replicate add --sync` flag;
    `mc admin bucket remote add` is refused by mc as deprecated
    (`cmd/admin-bucket-remote-add.go:36`).
- **One-way, two-way and multi-site pages**: existing-object and delete
  replication are on by default, not "explicitly enabled".
- **Shared replication text**:
  - SSE-C objects replicate, encrypted as stored
    (`cmd/bucket-replication.go:778-803`); SSE-KMS objects keep their key
    name unless `MINIO_KMS_REPLICATE_KEYID=off` (`:896-911`,
    `internal/kms/config.go:69-79`);
  - synchronous replication replicates inside the `PUT` and ignores the
    result (`scheduleReplication`): it costs write latency and reduces stale
    objects, not the reverse;
  - the rule sample no longer refers to a remote-target step that the page
    does not have.

## Why this way

- **"The same MinIO Server version" is kept.** The server does not check the
  remote's version; the requirement is upstream guidance and stays as such.
- **The sample `--replicate "delete,delete-marker,existing-objects"` is
  kept.** It is valid and explicit; the text now says these are defaults and
  how to turn them off.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
