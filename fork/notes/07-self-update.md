# 07 — mc admin update and mc update work again

Date: 2026-12-05.

## What

- `source/includes/linux/steps-upgrade-minio-deployment.rst`, "Update using
  `mc admin update`": the warning that the command cannot work is replaced
  by a `versionchanged:: …aursu.8` note on how a server updates itself now,
  the command, and the limits (Linux amd64/arm64, write permission on the
  binary). Servers on aursu.7 or older need one manual replacement.
- `source/reference/minio-mc-admin/mc-admin-update.rst`: the same note in
  more detail (information file, signature URL, release key,
  `MINIO_UPDATE_MINISIGN_PUBKEY`, a refused binary leaves the version), and
  the mirror layout under `MIRROR_URL`.
- `source/reference/minio-mc/mc-update.rst`: a `versionchanged:: …aursu.4`
  note for `mc update` (information file, release key,
  `MC_UPDATE_MINISIGN_PUBKEY`, the container case); mc aursu.3 or older
  need one manual replacement.

## Why

Note 03 wrote, correctly at the time, that neither command could update a
deployment of the fork: both looked for `dl.min.io`. Server aursu.8
(aursu/minio note 78) and mc aursu.4 (aursu/mc note 13) update from
aursu.github.io and the GitHub Releases, with a minisign signature. The
docs still told readers to replace binaries by hand.

The facts come from aursu/minio note 78 (verified on the build server: an
update through a mirror, a refused signature, a mirror without `.minisig`
refused) and the mc aursu.4 release text.

## Alternatives rejected

- **Drop the manual replacement section.** Servers on aursu.7 or older and
  mc aursu.3 or older cannot update themselves; they need it once.
