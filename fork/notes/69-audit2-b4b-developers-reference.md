# 69 — Second audit, batch B4b: developers, integrations, glossary, Operator and S3 reference

Date: 2026-12-21. The second half of the second audit's non-critical findings
on the reference, developers and integrations sections (B4a, note 68, held the
server settings): 32 findings.

## How each finding was checked

Against docs `main` at `34c0191`, MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19`,
aursu/operator `v7.1.1-aursu.17` and `master`. The STS `Policy={}` refusal was
seen live in B2a.

- 14 confirmed and 1 confirmed in part, fixed here. In part: the glossary's
  single-node single-drive entry was already corrected; only the "filesystem"
  synonym was left.
- 9 already fixed by earlier PRs (most of the integrations and glossary
  findings, docs #57), or synced at build time (the chart image tags).
- 4 fixed in the Operator chart (#92) and shown with the next Operator release:
  `serviceAccountAnnotations` as a map, the `MINIO_OPERATOR_RUNTIME` example,
  `imagePullSecret` as one secret, "Operator Console pods".
- 4 need the Operator source: the generated CRD reference (two findings, already
  in the backlog), the chart's `sidecarImage.pullPolicy` example (never read) and
  its `volumeMounts:` example (the key is `additionalVolumeMounts`).

## What changed

- **Requests that fail.** `--sftp` needs `ssh-private-key`; SFTP uses one port,
  no data port range; the STS examples no longer send `Policy={}` (refused) and
  no longer claim to use every argument; `WebIdentityAccessToken`, required with
  `claim_userinfo`; the LDAP STS response has no `AssumedRoleUser` and carries a
  `RequestId`; `AssumeRoleWithWebIdentity` spelled right; the Operator STS takes
  a projected token for `sts.min.io` and the field is
  `.spec.template.spec.serviceAccountName`.
- **Statements the code contradicts.** Parity: writes survive one drive fewer
  when parity is half the set; the custom token is opaque; the certbot example
  sets `--console-address` (otherwise the browser is redirected to a random
  port); `v1.min.io/restart-target` marks StatefulSets and pre-pull pods;
  `PROMETHEUS_NAME` with several Prometheus resources; where the Operator's
  environment variables go; `ListDirectoryBuckets` is not implemented.
