# Archive: content removed from the documentation

Material the fork's documentation no longer carries, kept so it can be
restored. Nothing here is built: Sphinx reads only `source/`.

`upstream/` holds the **upstream versions** of the files involved, as
`minio/docs` had them at `0f20cb5c6` (this repository's fork point), at their
original paths. To restore a part, copy it from there back into `source/`
and bring it up to date: the links that notes 01 and 02 changed (`aursu`
repositories, `:doc:` references, no `dl.min.io`, no SUBNET) apply to it too.

## Removed (note 03, 2026-12-01)

The fork publishes `minio` and `mc` binaries for **Linux amd64 and arm64
only** (aursu/minio note 76, aursu/mc note 11). Unsigned macOS and Windows
binaries were rejected: macOS quarantines a browser download until
`xattr -d com.apple.quarantine`, notarisation needs a paid Apple Developer
account, and Windows SmartScreen warns about unsigned executables.

| Content | Where it was | Archived file(s) |
|---|---|---|
| macOS deployment | `operations/deployments/baremetal-deploy-minio-on-macos.rst`, `includes/macos/*` | same paths under `upstream/source/` |
| Windows deployment | `operations/deployments/baremetal-deploy-minio-on-windows.rst`, `includes/windows/*` | same paths |
| macOS and Windows install tabs (`minio`, `mc`; `dl.min.io` downloads) | `includes/minio-server-installation.rst`, `includes/minio-mc-installation.rst` | same paths |
| `mc` for macOS and Windows in the container quickstart | `includes/container/quickstart.rst` (dropdowns "MacOS", "Windows") | same path |
| Homebrew (`brew install minio/stable/minio`, `…/mc`) | macOS pages, install includes, container quickstart | the files above |
| RPM and DEB packages (`dnf install minio.rpm`, `dpkg -i minio.deb`), "MinIO strongly recommends the RPM or DEB installation routes", package-installed `systemd` unit | `includes/common-installation.rst`, `includes/linux/common-installation.rst`, `includes/linux/deploy-standalone.rst`, `includes/linux/steps-deploy-minio-single-node-single-drive.rst`, the RHEL and Ubuntu deployment pages, `baremetal-decommission-server-pool.rst`, `includes/linux/steps-upgrade-minio-deployment.rst` | same paths |
| ppc64le / s390x downloads | `includes/minio-server-installation.rst`, `includes/minio-mc-installation.rst`, `includes/linux/common-installation.rst`, the RHEL page | same paths |
| References to the macOS/Windows pages | `operations/deployments/installation.rst`, `baremetal.rst`, `baremetal-deploy-minio-server.rst` (toctree), `index.rst` (Baremetal tab) | same paths |
| Download substitutions `\|minio-rpm\|`, `\|minio-deb\|`, `\|minio-binary\|` … and the script that filled them from `min.io/assets/downloads-minio.json` | `source/default-conf.py` (`rst_prolog`), `sync-minio-version.sh`, `Makefile` target `sync-minio-version` | `upstream/source/default-conf.py`, `upstream/sync-minio-version.sh`, `upstream/Makefile` |

## Restoring

- **macOS / Windows binaries**: add `darwin` and `windows` builds to the
  `dist` stage of `Dockerfile.release` in `aursu/minio` and `aursu/mc`
  (the CI already cross-compiles them, `make crosscompile`), version checks
  on `macos-*` / `windows-*` runners, then restore the pages and tabs above
  with `releases/latest/download/<binary>-{darwin,windows}-<arch>` links.
  Signing and notarisation are what made this a "no".
- **RPM / DEB**: a package definition (nfpm or an RPM spec) with the binary
  in `/usr/local/bin/minio` and the unit in
  `/usr/lib/systemd/system/minio.service`, built and attached by
  `release-binaries.yml`; then restore the package tabs.
- **Homebrew**: a tap repository with a formula pointing at the macOS
  binaries, updated on every release; needs the macOS binaries first.
