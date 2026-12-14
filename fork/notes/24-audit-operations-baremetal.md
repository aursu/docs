# 24 — Audit against the code: Operations, Baremetal pages

Date: 2026-12-14.

The second part of the page-by-page check: the 9 Baremetal pages under
Operations and the includes they pull in, checked against aursu/minio
`RELEASE.2026-12-12T17-34-29Z.aursu.15` and aursu/mc
`RELEASE.2026-12-11T18-12-32Z.aursu.8`.

## What

- **Deploy MinIO on RedHat / Ubuntu Linux**:
  - "Enable TLS Connectivity": MinIO does not verify client certificates
    against its CAs. The `certs/CAs` directory and the system pool are the
    root CAs for MinIO's own connections (`cmd/server-main.go`), and a client
    certificate is requested only with `MINIO_IDENTITY_TLS_ENABLE`
    (`cmd/utils.go`). The text now says what the CAs are for;
  - the `minio.service` unit points `Documentation=` at this site, and the
    `# Built for ${project.name}...` placeholder of upstream's packaging is
    gone (also in the systemd include of the expand page);
  - the startup summary is the one aursu.15 prints under `systemd`: version
    line, API and WebUI endpoints, `Docs: https://aursu.github.io/minio/`,
    the separator lines of a distributed deployment. The root credentials and
    the `CLI:` line are printed only to a terminal, which a sentence after the
    sample now says; there is no `Status:` line any more;
  - the cut-off sentence about `~/.mc/certs/CAs` finished.
- **Deploy MinIO as a Container**: the images use Rocky Linux's `9-ubi-micro`
  (`Dockerfile.release`), not Red Hat's UBI 9 Micro.
- **Install binary include**: the arm64 block moved the binary into `$PATH`
  like the amd64 block, instead of starting a server.
- **TLS include (expand page)**: the systemd step creates `minio-user` without
  a home directory, so the page says to create `.minio/certs`; CAs are needed
  for MinIO servers and for services MinIO connects to, not for clients.
- **Upgrade, Expand**: the backup advice said "prior to starting
  decommissioning", copied from the decommission page.
- **Decommission Server Pools**: the `mc admin decommission status` samples
  show the columns and statuses of mc aursu.8 (`Drives Usage` as
  `<used>% (total: <size>)`; `Active`, `Draining`, `Draining(Failed)`,
  `Draining(Canceled)`, `Complete`). There is no `Pending`: MinIO marks every
  listed pool as started at once and drains them in turn, so a queued pool
  shows `Draining`.
- **Migrate from Gateway or Filesystem Mode**: `mc admin cluster bucket
  export ALIAS` writes `ALIAS-bucket-metadata.zip`, not
  `cluster-metadata.zip`.

## Why this way

- **The sample as the reader sees it.** The deploy procedure reads the
  summary with `journalctl`, where MinIO prints no credentials; the sample
  shows that, and one sentence covers the terminal case, rather than a sample
  that mixes both.
- **Tables regenerated, not hand-edited.** The decommission tables were
  redrawn from the values in the old samples with mc's columns, so the box
  widths stay consistent.

## Checked

- `build-pages.sh` on the branch and on `main`: see the PR.
