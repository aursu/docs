# 64 — Second audit, batch B2a: deployment pages and shared includes

Date: 2026-12-21. The second audit's non-critical findings on the operations
section are worked through in two halves. B2a holds the 57 on the deployment
pages (`operations/deployments/`) and the shared `includes/` they render.

## How each finding was checked

Against docs `main` at `568b98d`, MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19`
(code and `fork/releases/`), mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`,
aursu/operator `v7.1.1-aursu.17`, aursu/console `master` and the minio/operator
v4.5.8 release assets. Live on the build host: `AssumeRole` with `Policy={}`
against MinIO aursu.19, and `kustomize build` of the base example at
`?ref=v7.1.1-aursu.17`.

- 43 confirmed and 3 confirmed in part (the Linux guides' version banner and the
  expansion page's overwrite rule were already fixed; their `TODO` step and the
  85% preference were not) — fixed here.
- 5 already fixed by earlier PRs.
- 6 are about the generated CRD reference (`includes/k8s/ext-tenant-crd.md`).
  The site copies it from the Operator release, so they are fixed in the
  Operator's Go comments, not here: the v1 conversion sentence, `configuration`
  marked optional, the security-context field lists, the pool name and size
  rules, `spec.autoCert`, the certificate `type` marked required. They go to the
  Operator backlog.

## What changed

- **Operations that fail or lose data.** Decommission: restart without the
  drained pool *before* switching its servers off (until then the servers still
  lock objects on it; aursu.16 release notes, #235); a failed decommission
  resumes at restart, a cancelled one does not. Certificates are copied before
  `chown`, so `minio-user` can read the key. The container examples say the
  image does not start without root credentials. Upgrade pages carry the
  aursu.16 upgrade notes. `mc admin cluster bucket import` does not import
  replication rules or targets and takes archives up to 64 MiB.
- **Requests and settings refused.** `Policy={}` in the LDAP STS example; the
  LDAP filter with a space after `=`; multiple KES endpoints as full URLs;
  secret types `cert-manager.io/v1`/`Opaque` instead of `cert-manager`; the
  tenant chart's `tenant.certificate.requestAutoCert`; `issuer` when Keycloak
  is reached by an in-cluster name; `force-tls` for FTPS.
- **Descriptions that did not match the code.** MinIO starts on read quorum;
  SFTP is on the headless Service only; Services are `ClusterIP` unless
  `exposeServices`; the Operator creates KES certificates whatever
  `requestAutoCert` says; an Operator upgrade restarts the sidecar too; IAM no
  longer waits for an unreachable OpenID provider (aursu.10/.11), so the
  troubleshooting entry describes what still fails; the IAM and bucket exports;
  `1Gi` for GiB/s; `/etc/default/minio` belongs to the systemd unit.
- **Stale and broken text.** `kubectl krew` (the plugin is gone since 6.0.0;
  the legacy 4.5.8 procedure now installs plugin 4.5.8), `TODO` steps, 5.0.x
  sample output, links pinned to an upstream commit, a duplicated validation
  block, a self-link, `myminio` presented as a default alias.

## Not changed here

- The six CRD reference findings above (Operator Go comments).
