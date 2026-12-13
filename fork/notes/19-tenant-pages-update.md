# 19 — Tenant pages: modify, expand, upgrade, and the troubleshooting page

Date: 2026-12-13.

## What

- **Modify a MinIO Tenant** (`operations/deployments/k8s-modify-minio-tenant-on-kubernetes.rst`):
  - three lines after the introduction that link to the concept page
    (note 15), the procedures (note 16) and the troubleshooting page
    (note 17);
  - "Decommission a Tenant Server Pool": the upstream paragraph (Operator
    4.4.13, "drop the pool from the StatefulSet") replaced by what the fork's
    Operator does and a link to "Remove a Pool" on the procedures page.
- **Expand a MinIO Tenant** (`k8s-expand-minio-tenant-on-kubernetes.rst`):
  - the new pool goes at the end of `spec.pools` / `tenant.pools` (the pool
    order must not change);
  - after the procedure: the restart of the existing servers, the ResourceQuota
    rule with a link to "Add a Pool", and the `PoolInitialized` event.
- **Upgrade a MinIO Tenant** (`k8s-upgrade-minio-tenant-on-kubernetes.rst`):
  - the paragraph about a rolling restart that refuses writes until half the
    servers run the new image (behaviour before `v7.1.1-aursu.9`) replaced by
    the pre-pull, the configuration check and the in-place patch; the advice to
    change the image on its own; links to the concept and troubleshooting
    pages;
  - the end of both procedures: the upgrade is done when
    `status.restart.phase` is `Done`.
- **Troubleshooting** (`operations/troubleshooting.rst`), "Version Alignment",
  "MinIO Operator":
  - upstream's claim that an Operator upgrade does not upgrade existing
    Tenants replaced: a Tenant without `spec.image` moves to the new release's
    default image; a Tenant with `spec.image` keeps it;
  - the list of upstream Operator 4.5.5-4.5.8 releases and the pointer to a
    quay.io link removed: the fork's Operator does not use them, and quay.io no
    longer serves upstream's images.

## Why this way

- **Edit the upstream pages, do not replace them.** Each page keeps its
  structure and procedures; only the statements the fork's Operator makes
  wrong change, and the details are linked, not copied, so the procedures
  page stays the one place for them.
- **The default image is not written into the Tenant.** `EnsureDefaults`
  (`pkg/apis/minio.min.io/v2/helper.go`) sets `spec.image` in memory on every
  reconcile from `DefaultMinIOImage` (or `TENANT_MINIO_IMAGE`) and never
  updates the Tenant's spec, so the next Operator release's default applies.
  The Operator upgrade page and the procedures page already say so; the
  troubleshooting page contradicted them.

## Not changed

- "Add Trusted Certificate Authorities" on the modify page still describes the
  removed Operator Console (`Custom Certificates` switch). The CRD field is
  `spec.externalCaCertSecret`; a fix needs its restart class checked first.
- The Operator Console tab of the Kustomize upgrade procedure stays: it is how
  a Tenant deployed with the old Console gets a base configuration.

## Sources

- aursu/operator `v7.1.1-aursu.10`: `pkg/apis/minio.min.io/v2/helper.go`
  (`EnsureDefaults`, `GetTenantMinIOImage`), `constants.go`
  (`DefaultMinIOImage`); `pkg/controller/main-controller.go`, `status.go`
  (where defaults are applied).
- Docs notes 13, 15, 16, 17.
