# 72 — Second audit, batch B7: `mc admin`, deprecated commands, `mc` index

Date: 2026-12-21. This is the last of three batches on the `mc` reference. B7
holds 68 findings:

- `mc admin` pages;
- pages of deprecated commands;
- the deprecated-commands table;
- the `mc` index page (configuration, pattern matching, global options);
- the SUBNET note shared by the `mc support` pages.

## How each finding was checked

Each finding was checked against docs `main` at `736993c`, mc
`RELEASE.2026-12-21T10-46-56Z.aursu.10` (code and help) and MinIO
`RELEASE.2026-12-20T17-23-16Z.aursu.19`. Some were also run on the build host
with mc aursu.10 against MinIO aursu.19:

- `mc admin accesskey info` and `ls`;
- `mc admin cluster bucket export` and `iam export/import`;
- `mc admin config get`, `export`;
- `mc admin info`, `heal`;
- `mc admin policy info`, `list`;
- `mc admin prometheus generate` (v2, v3);
- `mc admin user ls`, `info`;
- `mc admin user svcacct info`.

Results:

- 66 confirmed and fixed here.
- 2 already fixed: the `--expiry-duration` text on `mc admin accesskey create`
  and `edit`, docs #72.

## Deprecated commands still run

`mc admin tier add/edit/ls/info/verify/rm` and `mc ilm add/edit/rm/ls` are
hidden, but they call the same code as `mc ilm tier ...` and `mc ilm rule ...`.
Their pages are therefore corrected, not dropped.

`mc admin bucket remote add` only prints the replacement command. Its page now
says so.

## What changed

**Deprecated pages**

- tier types now include `minio`;
- `--endpoint`, `--storage-class` (`STANDARD_IA`, no `S3_STANDARD`) and
  `--region` per tier type;
- empty tiers can be removed, and `edit` only changes credentials;
- `mc ilm add/edit/ls/rm` examples and syntax, and their flag names.

**`mc admin` pages**

- accesskey: info and ls output, flag groups, the page title;
- cluster export: file names; import: its output;
- config get/export show defaults;
- decommission: statuses;
- heal with only an alias prints the background status;
- info: the pool table;
- kms key create: `KEY_NAME` is required;
- logs: without `--last`, up to 10,000 buffered entries, then a stream;
- policy: `consoleAdmin` among the built-in policies; the 20 KiB limit; the
  info output;
- prometheus: `v2` and `v3`, `--public`, metrics path, YAML;
- replicate update: rules and bytes per second;
- scanner status `--in`; trace: `batch-expiration`, stats columns, 20 entries;
- user info JSON; user ls; svcacct add/edit/info flags and output.

**Deprecated-commands table**

- added `mc policy`, `mc admin bucket info`, `mc admin subnet` and `mc admin
  tier info/rm/verify`, with the release from mc's git history;
- removed `mc admin replicate remove`, which is the command's primary name.

**`mc` index page**

- Windows configuration path `mc\config.json`;
- `--config-dir, -C` is a directory;
- the pattern-matching table, where six of eight results were wrong;
- `-q`, `MC_DISABLE_PAGER`, `MC_RESOLVE`.

## Not changed here

No new code findings.
