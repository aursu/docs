# 79 — Operator `v7.1.1-aursu.19`: KES aursu.2 by default

Date: 2026-12-23. Operator `v7.1.1-aursu.19` (aursu/operator release PR #99)
changes the default KES image to `ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.2`
(aursu/operator #97, Operator note 75) and fixes chart and API comments
(aursu/operator #96, Operator note 74). The CRDs, the ClusterRole and the
default MinIO image do not change.

The site build takes the latest Operator tag for `|operator-release|`, the
chart values and the CRD reference, so this goes in after the tag.

## What changed

- **Upgrade the Operator** (`k8s-upgrade-minio-operator-kubernetes.rst`): the
  KES paragraph names both default KES images, aursu.1 from `.15` and aursu.2
  from `.19`, the three configurations KES aursu.2 refuses (`tls.proxy`
  identities, `keystore.kes`, a `*` before the end of a policy rule), what the
  rolling update does with one of them, and points to "From `.18` to `.19`"
  and "KES aursu.2" in the fork's upgrade guide.
- **KES with Vault on Kubernetes**
  (`includes/k8s/steps-configure-minio-kes-hashicorp.rst`): the commented
  default image in the Tenant example is aursu.2.
- **The copies of the chart values and the CRD reference**
  (`includes/k8s/operator-values.yaml`, `tenant-values.yaml`,
  `ext-tenant-crd.md`): regenerated with `sync-minio-operator-crd.sh` and
  `OPERATOR_TAG=v7.1.1-aursu.19`. The build regenerates them from the latest
  tag anyway; the copies in git were last synced at `.16` and now match what
  the site shows. `ext-policybinding-crd.md` does not change.

## Why the upgrade page does not repeat the measurements

The Operator's upgrade guide has them (a test cluster: the first KES pod started
41 s after the Secret was fixed, the second was replaced 3 s later). This page
names the behaviour and links there, as it does for the other releases.

## Known defect in the generated CRD reference

The `.19` description of `pools.securityContext` reads
"(`runAsNonRoot: true`, …) … the containers' security context". Python
asciidoc takes a backquote followed later by an apostrophe as a single-quoted
span, so the page shows "(‘runAsNonRoot: true<code>, `runAsUser</code>, …".
The source is the Go comment in aursu/operator
(`pkg/apis/minio.min.io/v2/types.go`, `SecurityContext` of `Pool`), and the fix
belongs there, not in this repository: the build would overwrite a local edit.
