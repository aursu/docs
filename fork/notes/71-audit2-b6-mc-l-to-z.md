# 71 — Second audit, batch B6: `mc` reference pages, `ls` to `watch`

Date: 2026-12-21. The second of three batches on the `mc` reference. B6 holds
the 99 findings on the pages from `mc ls` to `mc watch` and on the MinIO Client
settings page.

## How each finding was checked

Against docs `main` at `c5f4d90`, mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`
(its `--help` for every command of the batch and its code) and MinIO
`RELEASE.2026-12-20T17-23-16Z.aursu.19`. Live on the build host with mc aursu.10
against MinIO aursu.19: `mc stat` on a bucket without `--recursive` and
`mc tag set --exclude-folders --recursive` on a bucket and on a prefix.

- 98 confirmed and fixed here.
- 1 already fixed (the `--rewind` include on `mc-ls`).

## What changed

- **Syntax blocks.** Missing or wrong flags and arguments on `mc ls`, `mc mv`,
  `mc ping`, `mc pipe`, `mc put` (`--if-not-exists`), `mc quota`, `mc rb`,
  `mc replicate add/backlog/export/import/resync/status/update`, `mc share ls`,
  `mc sql`, `mc stat` (`--verbose`), `mc support perf/profile/top net/top
  rpc/upload`, `mc tag list/remove/set`, `mc tree`, `mc version enable`.
  Required and optional are now as the code checks them: `mc replicate update
  --id` is required and `--remote-bucket` is needed only with the target
  settings; `mc sql --query` is optional; `mc support upload --issue` is
  required and must be above 0; `mc share ls` takes only `upload` or
  `download`.
- **Values and defaults.** Durations `1d2h3m4s`; `CRC64NVME`; bandwidth units
  with `M`/`Mi`; `--sync` and `--proxy` of `mc replicate update` take
  `enable|disable`; `mc share upload --expire` has a 168h maximum and no `d`
  unit; `mc support perf --duration` is a Go duration, default `10s`;
  `mc support profile` runs 15 seconds and collects `cpu,mem,goroutines,runtime`
  by default; `mc watch --events` default `put,delete,get`.
- **Behaviour.** `--default` of `mc retention clear/info/set` is refused with
  the version and recursion flags; `mc retention info` only reads;
  `mc rm --non-current` needs `--versions --recursive --force`; `mc undo` needs
  versioning and `--force` with `--recursive`; `mc stat` on a bucket shows the
  bucket; `mc support inspect` writes an encrypted `.enc` file and, without
  SUBNET credentials or with `--legacy`, prints a one-time key; `mc support
  diag` saves `<alias>-health_<timestamp>.json.gz` locally without SUBNET
  credentials; `mc support top locks` lists internal locks, not object locks;
  `--exclude-folders` of `mc tag set` tags only objects at the bucket root;
  `--excluded-prefixes` of `mc version enable` is a `<pattern>*` match from the
  start of the key, and spaces after commas become part of the pattern.
- **Removed.** `--limit-upload`/`--limit-download` as command flags of
  `mc replicate add/status/update` (they are global flags); `--logs`/`--diag`
  of `mc support callhome`; the `ALIAS` argument of `mc share ls`; `--airgap` on
  `mc support top rpc`.
- **Settings page.** `MC_ENC_S3` takes `alias/prefix` paths, no key. New
  entries: `MC_CONFIG_ENV_FILE`, `MC_ROLE_ARN_<alias>`,
  `MC_ROLE_SESSION_NAME_<alias>`, `MC_RESOLVE`, `MC_REGION`,
  `MC_UPLOAD_MULTIPART_SIZE`, `MC_UPLOAD_MULTIPART_THREADS`, `MC_UPDATE`,
  `MC_UPDATE_MINISIGN_PUBKEY`.

## Not changed here

These are code findings. They go to the backlog, and the pages describe what
the code does today:

- mc: `mc replicate status --backlog` is accepted and not used.
- mc: `--exclude-folders` of `mc tag set` skips every object whose key holds a
  `/`, not only the sub-prefixes of the given path. On `myminio/bucket/prefix`
  it tags nothing.
- mc: `--excluded-prefixes` of `mc version enable` does not trim spaces.
- mc: the update check runs unless both `MC_UPDATE` and `MINIO_UPDATE` are
  `off`; `MC_UPDATE=off` alone does nothing.
