# 80 — MinIO aursu.20: the release the pages name

Date: 2026-12-24. `RELEASE.2026-12-24T09-32-06Z.aursu.20` is released
(aursu/minio `86d26be82`, [release
text](https://github.com/aursu/minio/blob/master/fork/releases/aursu.20.md)).
aursu/operator #109 makes it the default MinIO image of the next Operator
release, `v7.1.1-aursu.20`.

## What changed

- **The startup output `Version: ...`** on the Red Hat and Ubuntu baremetal
  pages. It is taken from the aursu.20 image on the build host:
  `Version: RELEASE.2026-12-24T09-32-06Z.aursu.20 (go1.27.5 linux/amd64)`.
- **`includes/k8s/tenant-values.yaml`** (2 places), as in the tenant chart of
  aursu/operator #109.
- **The upgrade pages for a Tenant and for a baremetal deployment.** The
  "older than" sentence names aursu.20 as well, and three aursu.20 lines join
  the short list: the requests now refused (bodies over a limit, anonymous
  `response-*`, `__XLDIR__` keys, access key changes by restricted
  credentials), the 503 of a restarted server with notification targets until
  its bucket rules are loaded, and the Signature V2 switch.

## Not changed

- Mentions of aursu.19 that record what a release changed. These are history.
- The pages whose text says what aursu.19 does and aursu.20 changes, and the
  `versionchanged` entries for aursu.20. They are a separate PR (note 81).
- The Operator upgrade page, `ext-tenant-crd.md` and the rest of the chart
  values copies. The build regenerates them from the latest Operator tag, so
  they follow the tag `v7.1.1-aursu.20` in their own PR. Until then a Pages
  build names `.19`, and its CRD reference and tenant values say aursu.19.
