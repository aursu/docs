# 82 — Operator `v7.1.1-aursu.20`: default MinIO image aursu.20, Tenant CRD

Date: 2026-12-24. Operator `v7.1.1-aursu.20` (aursu/operator release PR #110,
tag on `6827de71`) makes `RELEASE.2026-12-24T09-32-06Z.aursu.20` the default
MinIO image (#109), regenerates the Tenant CRD (#106), fixes Tenants that
stopped the Operator or a neighbouring Tenant (#101–#103), accepts again an
SFTP host key mounted through `additionalVolumes` (#104), and links its CRD
reference to this site (#100, #108). The ClusterRole and the default KES image
do not change.

The site build takes the latest Operator tag for `|operator-release|`, the
chart values and the CRD reference, so this goes in after the tag.

## What changed

- **Upgrade the Operator** (`k8s-upgrade-minio-operator-kubernetes.rst`):
  - the default MinIO image of `.20` is aursu.20, with what it refuses and the
    503 of a restarted server with notification targets; aursu.19 is now the
    default of `.17` to `.19` (the page said `.17` and `.18`); which "MinIO
    aursu.N" sections of the fork's guide to read for which running release;
  - the Tenant CRD of `.20` and how it is applied (`helm upgrade` with
    `operator.installCRDs`, the Kustomize `resources/`, or by hand when the
    CRDs are managed apart);
  - the SFTP host key through `additionalVolumes`, accepted again.
- **The copies of the chart values and the CRD reference**
  (`includes/k8s/operator-values.yaml`, `tenant-values.yaml`,
  `ext-tenant-crd.md`): regenerated with `sync-minio-operator-crd.sh` and
  `OPERATOR_TAG=v7.1.1-aursu.20`. The CRD reference now carries the
  Operator's own links to this site (the network encryption, Tenant and
  Kubernetes pages) and the default images aursu.20 and KES aursu.2;
  `ext-policybinding-crd.md` does not change.

## Checked

The conversion gave no `‘` in the Tenant reference (the `securityContext`
quote of note 79 is fixed at the source, Operator note 76) and no link to
min.io or docs.min.io. The five "no output from filter" warnings are the empty
cells of list types (`TenantList.items`, `PolicyBindingList.items` and
others), as in the build of `.19`.
