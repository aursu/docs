# 85 — MinIO aursu.21: the release the pages name

Date: 2026-12-28. `RELEASE.2026-12-27T10-15-53Z.aursu.21` is released
(aursu/minio `421c32ce5`, [release
text](https://github.com/aursu/minio/blob/master/fork/releases/aursu.21.md)).
aursu/operator #114 makes it the default MinIO image of the next Operator
release, `v7.1.1-aursu.22`.

## What changed

- **The startup output `Version: ...`** on the Red Hat and Ubuntu baremetal
  pages: `Version: RELEASE.2026-12-27T10-15-53Z.aursu.21 (go1.27.5 linux/amd64)`,
  as the release check reports `minio --version` of the published image
  (commit-id `421c32ce52b4a8c42ea98bbc6f0587e6b2ce702e`, go1.27.5 linux/amd64).
- **`includes/k8s/tenant-values.yaml`** (2 places), as in the tenant chart of
  aursu/operator #114.
- **The upgrade pages for a Tenant and for a baremetal deployment.** The
  "older than" sentence names aursu.21 as well, and four aursu.21 lines join
  the short list: `api odirect=off` now turns O_DIRECT off; a force delete or
  a bucket delete without write quorum answers 503; Console sessions signed in
  before the upgrade end when their credentials expire; aursu.22 makes
  `api signature_v2=off` the default.

## Not changed

- Mentions of aursu.20 that record what a release changed. These are history.
- The pages whose text says what aursu.20 does and aursu.21 changes, and the
  `versionchanged` entries for aursu.21. They are a separate PR (note 86).
- The Operator upgrade page, `ext-tenant-crd.md` and the rest of the chart
  values copies. The build regenerates them from the latest Operator tag, so
  they follow the tag `v7.1.1-aursu.22` in their own PR, as in note 80.
