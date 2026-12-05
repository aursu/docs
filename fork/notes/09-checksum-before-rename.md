# 09 — Install snippets check the checksum before renaming the binary

Date: 2026-12-05. Merge only after aursu/minio aursu.9 and the aursu/mc
release that follows `RELEASE.2026-12-01T13-56-00Z.aursu.4` are published.

## What

The Linux install snippets download the release asset under its own name
(`minio-linux-<arch>`, `mc-linux-<arch>`), run `sha256sum -c` on the
`.sha256sum` file as published, and only then rename the binary to `minio`
or `mc`:

- `includes/minio-server-installation.rst`,
  `includes/minio-mc-installation.rst` (amd64, arm64): the check and the
  rename in one `(cd … && sha256sum -c … && mv …)`, so a failed check
  leaves no `minio` / `mc` behind;
- `operations/deployments/baremetal-deploy-minio-on-redhat-linux.rst`,
  `…-on-ubuntu-linux.rst` (amd64, arm64): `curl -fLO` of both files,
  `sha256sum -c`, `mv`.

## Why

Until aursu/minio aursu.8 and aursu/mc aursu.4, the `.sha256sum` file of a
release asset reads `<sha256>  minio` (`mc`): the check passes only after
the binary has been saved as `minio`, which is what the snippets did (note
03). From aursu/minio aursu.9 (aursu/minio #134, its note 90) and the next
aursu/mc release (aursu/mc #21, its note 14) the file names the asset,
`<sha256>  minio-linux-<arch>`, the output of `sha256sum` on the file as
published. With that file the old snippets fail
(`minio: No such file or directory`).

The snippets use `releases/latest`, so they follow the newest release, and
the change must wait for both releases. The site's download pages make the
same change (aursu/aursu.github.io #5 and #6).

## Alternatives rejected

- **Accept both formats** (check, and on failure rename first and check
  again): longer instructions for a state that ends with the next release.

## Not changed

- Snippets that download without a checksum (`wget -O minio …` in the
  upgrade and common installation includes, the `mc` quickstart): not
  affected by the file name.
- No minisign check in the snippets: the site's download pages do not have
  one either; `mc admin update` and `mc update` check the signature
  themselves (note 07).
