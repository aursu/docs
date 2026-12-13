# 18 — Reference: the fork's Operator annotations, status and events

Date: 2026-12-13.

## What

- A new reference page, `reference/operator-annotations-status-events.rst`
  ("MinIO Operator Annotations, Status, and Events"), in the Kubernetes
  reference toctree after the CRD reference:
  - the Tenant annotations the Operator reads: `v1.min.io/restarts`,
    `v1.min.io/apply-configuration`, `v1.min.io/pdb`,
    `v1.min.io/pdb-max-unavailable`;
  - the labels and annotations it writes on its own objects (restart target,
    patch record, rendered and sources Secrets, pre-pull and check pods);
  - the status fields: `status.restart`, `status.configuration`, and what the
    fork changes in `currentState`, the health fields and `pools[].state`;
  - the events, in three tables (restart, configuration, pool and
    StatefulSet), with their type.
- **Operator environment variables** (`reference/operator-environment-variables.rst`):
  `OPERATOR_SIDECAR_IMAGE` and `OPERATOR_POOL_DISRUPTION_BUDGETS`, in the
  page's `envvar` style.
- **CRD reference** (`reference/operator-crd.rst`): a note that its content
  comes from the upstream Operator and predates the fork, with a link to the
  new page.
- The concept page (note 15) gets one line that links to the new page.

## Why this way

- **Only what the upstream Operator does not have.** The upstream events
  (Services, certificates, users, buckets, KES) and the CRD's spec fields are
  documented elsewhere or unchanged; the page says so.
- **Lists taken from the code, not the notes.** The events are every
  `recorder.Event` call in `pkg/controller` and the `restartFailed` reasons;
  the annotations and labels are the constants in
  `pkg/apis/minio.min.io/v2/constants.go`, `pkg/controller/pdb.go`,
  `restarts.go` and `config_check.go`.
- **The CRD include is not regenerated.** `sync-minio-operator-crd.sh` builds
  it from aursu/operator `docs/tenant_crd.adoc`, which the fork has not
  regenerated since upstream's "Release 7.1.0": a full sync would bring no
  fork field. Regenerating that file is a change in aursu/operator.

## Sources

- aursu/operator `v7.1.1-aursu.10`: `pkg/apis/minio.min.io/v2/types.go`
  (`RestartStatus`, `ConfigurationStatus`, `TenantStatus`, pool states),
  `constants.go`, `labels.go`; `pkg/controller/restarts.go`,
  `config_check.go`, `configuration.go`, `pools.go`, `tenant_sync.go`,
  `decomission.go`, `pool-recreate.go`, `pdb.go`, `monitoring.go`;
  `pkg/configuration/rendered.go` (the Secret names); `docs/env-variables.md`;
  notes 11, 12, 19, 26, 30, 31.
