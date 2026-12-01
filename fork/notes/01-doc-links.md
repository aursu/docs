# 01 — Links point at this fork and at live pages

Date: 2026-12-01. The first change of `aursu/docs`, the documentation of the
`aursu/minio` fork (fork of `minio/docs` at `0f20cb5c6`). The same pass as
`aursu/minio` notes 70 and 71 and `aursu/console` note 19, over the
documentation source. Content only: no build script, theme or template
changes.

## Why

Upstream took the community documentation off `docs.min.io` on 2025-10-10:
every address under `docs.min.io/community/` now redirects to the
documentation of AIStor, a different product, so the pages' links to
themselves, to KES and to DirectPV led there. `minio/console` and
`minio/mds` are deleted; `minio/minio`, `minio/mc`, `minio/operator` and
`minio/kes` are archived. The text also sent readers to MinIO Inc.'s paid
support (SUBNET), its Slack and its product pages, none of which apply to
the fork. About a hundred other addresses moved, and some died.

## What

Three passes, each checked with an HTML build (`sphinx-build -b html -n`)
and Sphinx `linkcheck` against the upstream tree.

1. **Links to this documentation and to forked repositories**
   - Links to `docs.min.io/community/minio-object-store/<path>.html` in
     prose are `:doc:` (Markdown: `{doc}`) references. Server output and
     systemd `Documentation=` lines shown verbatim keep the address the
     program prints.
   - The `:minio-docs:` role is gone; its nine uses point at the matching
     pages here (installation, Kubernetes, decommissioning) or at
     `minio/directpv`.
   - A new role `:aursu-git:` (`https://github.com/aursu/%s`). Links and
     commands (`git clone`, `kustomize`, `curl` of raw files) that use
     `minio`, `mc`, `console`, `operator`, `kes` or `docs` go to the forks
     (`kes` is `aursu/minio-kes`). Release pages and their assets, the
     SDKs and other live libraries, `certgen`, `minio-service` and
     `directpv` stay upstream: the forks have no releases, and the rest is
     alive.
   - `:kes-docs:` points at `aursu/minio-kes-docs` (fork of `minio/kes-docs`,
     the source of the KES site): `<path>/` is `content/<path>.md`, a
     section is its `_index.md`. Links to the KES wiki, which a fork does
     not copy, go to the matching kes-docs pages.
   - The Go client API pages are `minio-go/docs/API.md`, with its method
     anchors.
   - The `kubectl minio` plugin's sources are linked at operator `v5.0.14`,
     the last tag that has `kubectl-minio/` (the same version the plugin
     install page downloads).
2. **MinIO Inc.'s commercial channels**
   - `|subnet|` and `|subnet-short|` are plain text: SUBNET stays a name,
     because the `mc license` and `mc support` reference uses it, but not a
     link to the pricing page.
   - Paragraphs and admonitions that send the reader to SUBNET, the MinIO
     Slack or AIStor are removed (data recovery, decommissioning,
     replication resynchronisation, checklists, upgrades, glossary).
     Troubleshooting and `CONTRIBUTING.md` point at the `aursu/minio`
     issue tracker, best effort, as its bug report template says.
   - The hardware checklist's "Recommended tools for MinIO subscriptions"
     is "Recommended diagnostic tools"; it, `mc support` and the common
     `mc support` admonition say that upstream `mc` needs SUBNET
     registration and `aursu/mc` from `RELEASE.2026-11-30T20-44-49Z.aursu.2`
     does not.
   - Product and partner pages, the blog and Slack badges are unlinked.
     The erasure code calculator and the Cohasset assessment still work
     and keep their (final) `www.min.io` address.
   - Unused roles `minio-web`, `minio-blog`, `directpv-docs` are removed.
3. **Moved and dead addresses**
   - Redirects found by `linkcheck` are rewritten to where they lead, both
     written out and inside extlink roles; the InfluxDB and Google Cloud
     roles moved as a whole (`influxdb/v2`, `docs.cloud.google.com`).
   - AWS pages that no longer exist: the IAM actions
     `s3:*ObjectVersion*` and `s3:ListBucketVersions` now name the S3
     operations they control (`DeleteObject` with `versionId`,
     `ListObjectVersions` …); Signature V4 points at the IAM guide;
     `AssumeRoleWithLDAPIdentity`, which AWS does not have, is compared
     with `AssumeRoleWithWebIdentity`, as the server's `docs/sts/ldap.md`
     does.
   - The batch framework's `mc` release is `RELEASE.2022-10-09T21-10-59Z`,
     the first `mc` tag with `batch` commands; `RELEASE.2022-10-08T20-11-00Z`
     is the server's.
   - The MinIO dashboards are gone from grafana.com; the page links the
     dashboard JSON files in `aursu/minio`. A screenshot from the deleted
     `minio/cookbook` is removed.

## Not changed

- **Files synchronised at build time** from other repositories
  (`includes/k8s/ext-tenant-crd.md`, `operator-values.yaml`,
  `tenant-values.yaml`, the metrics lists): the build overwrites them.
- **Download and playground addresses**: `dl.min.io` answers 410 and
  `play.min.io` is gone; the installation pages need rewriting for the
  fork's images, a separate change.
- **Site templates** (`_templates/`: navigation, cookie banner, logo) and
  the build (`Makefile`, `sync-*.sh`, workflows): they belong to
  publishing this documentation.
- **Placeholders** `MINIOLATEST`, `KESLATEST`, `vOPERATOR`,
  `|operator-version-stable|` are filled in by the build.
