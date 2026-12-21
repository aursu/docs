# 70 — Second audit, batch B5: `mc` reference pages, `alias` to `license`

Date: 2026-12-21. The second audit's non-critical findings on the `mc`
reference are worked through in three batches. B5 holds the 101 on the pages
from `mc alias` to `mc license register`.

## How each finding was checked

Against docs `main` at `e050a51`, mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`
(its `--help` for every command of the batch, its code and its release notes)
and MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19`. Live on the build host with
mc aursu.10 against MinIO aursu.19: `mc alias import` from STDIN, `mc anonymous
set private`, `mc batch generate ... list`, `mc cp` of a bucket without
`--recursive`, `mc du --depth`, `mc diff` output, `mc cat --tail`, `mc cp
--checksum CRC64NVME`, `mc find --tag`, `mc head --zip`, `mc admin accesskey
create --expiry-duration`.

- 100 confirmed and fixed here (the azure and S3 authentication combinations
  of `mc ilm tier add`, #83, only as far as the syntax block's value
  placeholders).
- 1 already fixed (the "Retrieve" example on `mc-legalhold-clear`, docs #64).

## mc aursu.10 and the mc in the MinIO image

mc aursu.10 (2026-12-21) changed two things these pages describe: 
`--expiry-duration` takes `d` and `w` and refuses a value it cannot parse
(before, `7d` silently made a key without expiry), and `mc idp ldap accesskey
sts-revoke` resolves a login name to the DN on the server. The MinIO image of
aursu.19 still bundles mc aursu.9. The pages describe aursu.10 and say what
earlier releases do. The `--expiry-duration` text is changed on the two
`mc admin accesskey` pages too (they belong to batch B7), so that all six pages
say the same.

## What changed

- **Commands and arguments.** `mc alias import ALIAS [PATH]` (STDIN when
  omitted); keys of `mc alias set` may be omitted; the `mc anonymous` examples;
  `private`; `mc batch generate ... list` and the three job types; `mc batch
  list` columns; `mc cp` on a directory needs `--recursive`; `--legal-hold
  on|off`; `--checksum` values and `--max-workers`; `mc diff` output and what it
  compares; `mc du --depth`; `mc event add` values, the duplicated flag, the
  event names; `mc event ls`/`rm` ARN and `--force`; `mc find --tags`,
  `--metadata`, RE2, `{version}`; `mc head --version-id` and `--zip`; the
  `mc idp` examples, `[USER]`, `create-with-login`, `--login`, the subcommand
  tables; `mc ilm restore --versions` needs `--recursive`; `mc ilm rule add/edit`
  examples, `--noncurrent-transition-tier`, `--expire-days`, `mc ilm rule ls`;
  `mc ilm tier` options per tier type, permissions, `check` vs `info`;
  `mc legalhold` syntax; `mc license` texts, `_MC_SUBNET_API_KEY`.
- **Durations.** `1d2h3m4s`, not `1d2hh3mm4ss`, on `mc cp` and `mc find`.
- **Behaviour.** `mc cp` adds MD5 only when asked or for locked buckets;
  `--preserve` keeps file attributes and metadata, not bucket policies; `mc cat
  --tail` prints the last bytes; `mc ilm rule edit` ignores `--size-gt` and
  `--size-lt` (said so).

## Not changed here

- mc: `mc ilm rule edit` accepts `--size-gt`/`--size-lt` and does not apply them.
