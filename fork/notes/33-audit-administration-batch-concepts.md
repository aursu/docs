# 33 — Audit against the code: Administration, Batch Framework and Concepts

Date: 2026-12-14.

The last part of the check of the Administration section: the Batch
Framework overview, its three job pages and Core Administration Concepts,
checked against aursu/minio `RELEASE.2026-12-12T17-34-29Z.aursu.15` and
aursu/mc `RELEASE.2026-12-11T18-12-32Z.aursu.8`.

## What

- **Batch Framework**:
  - a job acts on the local deployment with the server's own access: MinIO
    checks only `admin:StartBatchJob` and none of the starting user's bucket
    permissions (no policy checks in `cmd/batch-*.go`); the credentials in
    the definition serve only the remote side of a `replicate` job;
  - the action is `admin:DescribeBatchJob` and the policy `consoleAdmin`.
- **Batch replication**:
  - `type` is `minio` or `s3` (`cmd/batch-replicate.go:90-107`);
  - the replicate API version is `v1` only (`cmd/batch-handlers.go:793,1389`):
    `v2` is refused, and the source `prefix` takes a list under `v1`
    (`BatchJobPrefix`, `:2361-2380`);
  - small objects are batched between MinIO deployments by default, but not
    compressed (`compress` defaults to `false`, `:1800-1820`).
- **Key rotation**:
  - `newerThan` and `olderThan` are Go durations (`time.Duration`, decoded
    by yaml.v3 with `time.ParseDuration`): `7d` is refused, unlike the
    `replicate` and `expire` jobs, which accept days (`xtime.Duration`);
  - the key-id filter is `kmskeyid` (`cmd/batch-rotate.go:131`); with
    non-strict YAML decoding `kmskey` is ignored and the job rotates every
    object;
  - `key` is the KMS key to re-encrypt with; `context` is base64-encoded
    JSON (`:91-119`);
  - the sample YAML uses hours and `kmskeyid`.
- **Concepts**: only SSE-C reads need the client's key.

## Why this way

- **The `mc batch generate` template is described, not changed.** The
  keyrotate template comes from madmin-go (`BatchJobKeyRotateTemplate`) with
  `"7d"` and `kmskey`. That is code outside the documentation; the page says
  which two fields to change and the issue is reported separately.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
