# 50 — Reference: the deprecated mc commands against mc aursu.9

Date: 2026-12-19. Docs audit, Reference section: the 16 pages under
`reference/deprecated/` and the table of `reference/minio-mc-deprecated.rst`
(Karl's register D174-D176).

## How it was checked

On the bundled mc of the aursu.18 image, `RELEASE.2026-12-15T01-27-25Z.aursu.9`:
every deprecated command of the pages and of the table was run with `--help`
and against an alias, and every replacement was run with `--help`. The
"Version of Change" column was checked in the history of aursu/mc: the
replacement's file exists at the named tag and not at the tag before
(`mc ilm rule`, `mc ilm tier`, `mc quota`, `mc replicate backlog`,
`mc idp`, `mc admin policy create`, `mc admin replicate update`,
`mc support top`, `mc admin logs`).

## What

- **`mc admin bucket remote`** (D174). The page and the table named
  `mc admin bucket remote update`; the subcommand was `edit`
  (`cmd/admin-bucket-remote-edit.go` at `RELEASE.2022-12-13T00-23-28Z`), and it
  still prints "use 'mc replicate update'". `ls` was removed in
  `RELEASE.2022-12-24T15-21-38Z` (mc commit `c32ab495`) and `bandwidth` in
  `RELEASE.2023-02-16T19-20-11Z` (`a0c075b3`): mc aursu.9 answers "`ls` is not
  a recognized command". The page says so, its `ls` entry is in the past
  tense, and the table gains the missing `bandwidth` row.
- **`mc admin console`** (D175): the table dated its replacement by
  `mc admin logs` to `RELEASE.2022-06-26T18-51-48Z`, the release that
  introduced `mc support logs show`; `mc admin logs` came in
  `RELEASE.2022-12-02T23-48-47Z` (`cmd/admin-logs.go`), as the page itself says.
- **Links** (D176): the console page linked that release on `github.com/minio/mc`
  and the earlier one on `github.com/aursu/mc`; both point to the fork's tag now
  (the tag exists in aursu/mc).

Everything else matches: each deprecated command either prints its
replacement (`admin bucket quota`, `admin console`, `admin idp ...`,
`admin profile`, `admin speedtest`, `admin tier`, `admin top locks`,
`admin policy add|set|unset|update`) or still runs as a hidden alias of it
(`ilm add|edit|export|import|ls|rm`, `replicate diff`, `admin replicate
edit|remove`, `admin tier ls`); every replacement exists.

## Not changed

- The versions of `mc admin profile` and `mc admin speedtest` were not
  settled: `admin profile` already pointed to `mc support profile` before
  `RELEASE.2023-04-06T16-51-10Z` (as information, an error from that release),
  and `support perf` existed before `RELEASE.2022-07-24T02-25-13Z`.
- The syntax and examples of the deprecated pages describe the old commands
  as they were; they are kept as history.
