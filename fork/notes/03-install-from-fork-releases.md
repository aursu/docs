# 03 — Installation from the fork's releases; a local sandbox instead of play.min.io

Date: 2026-12-01.

## What

**Downloads.** Every `dl.min.io` address is gone from the documentation:

- **Linux** (`minio-server-installation`, `minio-mc-installation`,
  `common-installation`, `linux/*`, the RHEL and Ubuntu deployment pages,
  the quickstarts): the binaries of the latest
  [`aursu/minio`](https://github.com/aursu/minio/releases) and
  [`aursu/mc`](https://github.com/aursu/mc/releases) release, by the stable
  address `releases/latest/download/<binary>-linux-{amd64,arm64}`, with a
  `sha256sum -c` of the `.sha256sum` file next to each.
- **RPM and DEB** tabs and the advice to prefer packages are removed: the
  fork publishes none. The RHEL and Ubuntu deployment pages download the
  binary and ask to *create* the `systemd` service file the packages used to
  install; other pages that assumed the packages say the same.
- **macOS and Windows** pages, tabs and dropdowns, and **Homebrew**
  (`minio/stable/…`), are removed: the fork publishes no binaries for them.
  Unsigned binaries were rejected (macOS quarantines browser downloads and
  notarisation needs a paid Apple account; Windows SmartScreen warns). The
  container pages keep their notes on Docker hosts running macOS or
  Windows: those are about running the image.
- **Archive**: everything removed is kept in `fork/archive/` as upstream had
  it (`minio/docs` `0f20cb5c6`), with what came from where and how to bring
  each part back (`fork/archive/README.md`).
- **Other architectures** (ppc64le, s390x): built from source with
  `make build GOARCH=<arch>`.
- **Unused download machinery**: the `|minio-rpm|`, `|minio-deb|`,
  `|minio-binary|` … substitutions, `sync-minio-version.sh` (it read
  `min.io/assets/downloads-minio.json`) and its Makefile target.
- **Upgrades**: `mc admin update` and `mc update` download from
  `dl.min.io`, which no longer serves binaries, and the fork's release
  files are not in its layout. The upgrade page says so and keeps the
  binary replacement.

**play.min.io.** MinIO's public sandbox no longer answers.

- The Quickstart's **Sandbox** tab starts a local server from
  `ghcr.io/aursu/minio` (`docker run … server /data --console-address
  :9001`) and creates the alias `myminio` (`http://localhost:9000`,
  `minioadmin` / `minioadmin`).
- The alias **`play` becomes `myminio`** in every example (147 uses in 59
  files); where an example already used `myminio` as the other side, the
  second deployment is `otherminio`. The include that states which alias
  examples assume points at the Quickstart sandbox.
- **Console** "try it" note, **AWS CLI** and **presigned upload**
  integrations, `mc alias import/export`, `MC_HOST_*`, `mc share upload`,
  `mc ping` and `mc admin info` output: the local sandbox's address and
  credentials.
- **KES**: the public `play.min.io:7373` KES sandbox and its published root
  key are gone. The SSE-S3 and SSE-KMS procedures use a KES server at
  `https://kes.example.net:7373`, set up per the KES getting started guide,
  with an identity allowed to create and list keys; the sandbox warning is
  now about evaluation KES servers.

## Checks

- On the build server: the Quickstart sandbox commands and the Linux `mc`
  install commands, run as written (amd64): `sha256sum -c` → `OK`,
  `mc` `RELEASE.2026-12-01T08-16-46Z.aursu.3`, alias, bucket, upload,
  `mc stat`; the Console answers on port 9001.
- `build-pages.sh`: 410 pages, 9 warnings and the 3 upstream Keycloak
  errors, as before this change.

## Not changed

- Notes on Docker hosts running macOS or Windows (paths, `--security-opt`)
  in the container pages, `mc`'s configuration paths on Windows in the
  reference, and the Operator's `kubectl` plugin for macOS/Windows (upstream
  binaries).
- Hidden `cond:: windows` blocks (`minio-logging`, `publish-events-*`):
  the build never renders them.
- `minio-linux-*` assets exist from the release that carries aursu/minio
  note 76; until then the server binary links answer 404, the `mc` ones
  work.
