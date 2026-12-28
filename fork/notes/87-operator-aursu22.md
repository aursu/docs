# 87 — Operator `v7.1.1-aursu.22`: default MinIO image aursu.21

Date: 2026-12-28. Operator `v7.1.1-aursu.22` (aursu/operator release PR #115,
tag on `8d2d6a84`) is the code of `.21` with the default MinIO image
`RELEASE.2026-12-27T10-15-53Z.aursu.21` (#114, Operator note 88). The CRDs,
the ClusterRole and the default KES image do not change.

The site build takes the latest Operator tag for `|operator-release|`, the
chart values and the CRD reference, so this goes in after the tag.

## What changed

- **Upgrade the Operator** (`k8s-upgrade-minio-operator-kubernetes.rst`):
  aursu.21 is the default MinIO image of `.22`, with what a Tenant notices
  (O_DIRECT, 503 for a force or bucket delete without write quorum, Console
  sessions); "MinIO aursu.21" is the section to read first; a paragraph says
  that `.22` keeps the code and CRDs of `.21` and points to "From `.21` to
  `.22`" in the fork's upgrade guide.
- **`includes/k8s/operator-values.yaml`**: regenerated with
  `sync-minio-operator-crd.sh --values-only` and
  `OPERATOR_TAG=v7.1.1-aursu.22`; the three image tags move to `.22`.
  `tenant-values.yaml` comes out unchanged (note 85 moved it).
- **`includes/k8s/ext-tenant-crd.md`**: the default MinIO image in the
  `image` field's description. The release's CRD reference differs from
  `.21`'s only in `:minio-image:` (Operator note 88), so that one line is what
  a full run of the script would change; the PolicyBinding reference names no
  image.
