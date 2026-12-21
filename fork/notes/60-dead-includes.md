# 60 — Dead KES and Operator Console includes removed (D210, D211)

Date: 2026-12-21. Docs audit: the include files and sections that no page
renders, found in K1d (KES, register D210) and O1a (Operator Console, register
D211, note 59). They carried text that the audit had shown wrong: `kes
--auth`, the `root` identity, the `keys` setting, `/v1/key/bulk/decrypt`, the
`kes identity of` hash, `kes identity new` without a SAN, and the Operator
Console login.

## How "dead" was established

On `main` at `d8dc67e`:

- **Whole files.** No `.. include::` names the file by its path, and the only
  files that include it are themselves dead. The KES Container steps are
  included by no page (`configure-minio-kes.rst` includes the `k8s` and
  `linux` steps). The Container steps were the only page that included the
  Container `common-minio-kes.rst` and `common-minio-kes-hashicorp.rst`. The
  AD/LDAP page includes the `baremetal` steps, not the `k8s` steps. No file
  defines a label that another page references.
- **Sections of `includes/common/common-minio-kes.rst`.** Nine includes of
  the file on rendered pages (the Linux KES steps, `configure-minio-kes.rst`,
  the SSE-S3 and SSE-KMS pages, the KES settings page) use five marker pairs:
  `encrypted-backend`, `generate-key`, `configuration-minio`,
  `enable-sse-kms` and `play-sandbox-warning`. The other sections were used
  by no page.
- **The anchor** `minio-k8s-deploy-operator-access-console` was referenced
  only by the two dead `k8s` identity steps. It labelled the step "Verify the
  Operator installation", which has no reference of its own.

## What changed

- Deleted the KES files `includes/container/common-minio-kes.rst`,
  `includes/container/steps-configure-minio-kes-hashicorp.rst`,
  `includes/common/common-minio-kes-hashicorp.rst` and
  `includes/linux/common-minio-kes.rst`.
- Deleted the Operator Console files
  `includes/k8s/steps-configure-ad-ldap-external-identity-management.rst`,
  `includes/k8s/steps-configure-openid-external-identity-management.rst` and
  `includes/common/common-k8s-operator-console-jwt.rst`.
- Deleted from `includes/common/common-minio-kes.rst` the unused sections
  `new-existing-minio-deployment`, `generate-kes-certs`, `minio-start-server`,
  `start-server` and `conf-address`, `conf-root`, `conf-tls`, `conf-policy`,
  `conf-keys`, with the comment that introduced the `conf-*` group.
  `new-existing-minio-deployment` was not wrong, but no page used it either.
- Deleted the anchor from `includes/common/common-install-operator-kustomize.rst`.
- Deleted the two commented-out images that note 59 left for this step: the
  Operator Console screenshot in `k8s-deploy-minio-tenant-on-kubernetes.rst`
  together with its file `images/k8s/operator-dashboard.png` (nothing else
  uses it), and the commented copy of the component diagram in
  `includes/k8s/deploy-operator.rst`.

The rendered pages do not change: only text that no page includes is removed.

## Why not the alternative

- **Fix the text instead of deleting it.** Nobody would read it. The rendered
  pages already have correct text for every procedure (K1d, O1a), and keeping
  a second copy means it drifts again.

## Not changed

- `images/k8s/OperatorsComponent-Diagram.png` is rendered on
  `k8s-minio-tenants.rst` and shows a "Console POD" next to the Operator pod.
  The Operator has had no Console since 6.0.0. Whether to remove the image or
  redraw it is a separate decision.
