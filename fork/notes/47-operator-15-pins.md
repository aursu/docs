# 47 — Operator v7.1.1-aursu.15: chart values, the KES fork's image, the upgrade page

Date: 2026-12-18.

## What

- **Chart values.** `includes/k8s/operator-values.yaml` and `tenant-values.yaml`
  come from the charts at the operator tag `v7.1.1-aursu.15`
  (`sync-minio-operator-crd.sh --values-only`). The Operator image moves from
  `v7.1.1-aursu.11` to `v7.1.1-aursu.15`; nothing synced them in between. The
  tenant image moves to aursu.18. The commented KES example moves to
  `ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.1`, with that image's digest.
- **The Kubernetes KES step** (`includes/k8s/steps-configure-minio-kes-hashicorp.rst`)
  quotes the Operator's `tenant-kes-encryption` example. Its comment now names the
  KES fork's image, as the example does at `.15`. Note 46 left this for `.15`.
- **The Operator upgrade page** names `.15`'s default MinIO image, aursu.18:
  - Console users sign in again once every server runs it;
  - requests that a proxy changes after signing may be refused;
  - it points to "MinIO aursu.18" in the Operator's upgrade guide.

  It also says that a Tenant with KES and without `spec.kes.image` moves to
  the KES fork's image, and that only the KES pods are replaced.
- **`sync-minio-operator-crd.sh`**: the comment on `latest_operator_tag` no longer
  says that the fork publishes no GitHub Releases, as `build-pages.sh` already
  does (note 46).

## Not changed

- The CRD reference (`ext-tenant-crd.md`): the Tenant CRD is the same at `.15`.
- What aursu.18 changes for S3 clients and administrators, such as presigned V2,
  fan-out, unsigned `x-minio-*` headers, Object Lock on folder markers and
  self-update mirrors. That belongs to the server pages, together with aursu.17's
  refusal of unsigned `x-amz-*` headers, which is not documented yet either.
- The bare-metal startup examples still show the aursu.16 version line.
