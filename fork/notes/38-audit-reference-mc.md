# 38 — Audit against the code: Reference, mc and mc admin (commands and flags), S3 API

Date: 2026-12-14.

The `mc` and `mc admin` reference pages compared with aursu/mc
`RELEASE.2026-12-11T18-12-32Z.aursu.8`. The command tree and the visible
flags of every command were read from the release binary's `--help`, on the
build host. They were compared with the `.. mc::` and `.. mc-cmd::`
directives of the pages, includes resolved. Every flag found only on a page
was then looked up in the mc source, because a hidden flag still works.

## What

- **Wrong names**:
  - `mc ilm tier add` takes `--az-sp-tenant-id`, `--az-sp-client-id` and
    `--az-sp-client-secret`, not `--azure-sp-*` (`cmd/ilm-tier-add.go:78-90`);
  - `mc idp ldap policy entities` takes `--policy` (repeatable), not
    `--policies`, and exactly one argument; the example passed the policies
    as arguments (`cmd/idp-ldap-policy-subcommands.go:252-305`);
  - `mc watch` takes `--events`, not `--event` (`cmd/watch-main.go:37`);
  - `mc admin trace` has no `--response-threshold`. Its description
    belongs to `--response-duration` (`cmd/admin-trace.go:103-115`), and
    the "5ms by default" was not true;
  - `mc support top disk` is `mc support top drive`; `disk` is a hidden
    alias (`cmd/support-top-drive.go:39-41`). The `support top net` syntax
    block showed `support top disk`;
  - `mc replicate resync` had `older-than` without the dashes.
- **Visible flags no page listed**, added:
  - `admin config history --count/--clear`, `admin config set|reset --env`;
  - `admin prometheus generate --public`;
  - `admin scanner status --in`, `admin trace --in`;
  - `admin service restart --dry-run/--wait`;
  - `batch cancel --id`;
  - `cp`/`mirror --max-workers`;
  - `event add --ignore-existing`;
  - `idp ldap accesskey create-with-login --ldap-username/--ldap-password`;
  - `idp ldap policy attach|detach --user/--group`;
  - `ilm rule edit --size-gt/--size-lt`;
  - `legalhold set|clear|info --versions`;
  - `ls --incomplete/--storage-class/--zip`;
  - `mv --checksum/--tags`;
  - `ping --node`;
  - `pipe --concurrent/--part-size`;
  - `replicate backlog --arn/--full/--nodes/--verbose`;
  - `replicate status --backlog/--nodes`;
  - `stat --verbose`.

  The descriptions are those of `--help`.

- **S3 API compatibility**: bucket CORS calls are not needed because MinIO
  answers CORS with the `api cors_allow_origin` origins (`cmd/handler-api.go:205-210`,
  default `*`). The page said CORS was simply enabled for all verbs. The
  bucket CORS handlers answer `NotImplemented` (`cmd/dummy-handlers.go:170-245`),
  as the page's unsupported list says.

## Checked as current

- Flags only on pages that the source still has as hidden: `cp`/`mirror
  --md5`, `admin user svcacct add --comment` (deprecated, use
  `--description`), `idp ldap accesskey create --login`,
  `admin replicate update --sync` (deprecated), `support top locks --stale`,
  the `support perf` tuning flags, and `--airgap`/`--api-key`.
- `replicate diff|edit|reset` and `admin scanner info` are hidden aliases.
- `mc license`, `mc support callhome|proxy|upload|register` still exist as
  hidden commands that need SUBNET credentials (mc `cmd/license.go:31-34`,
  `cmd/support.go:51-59`). Their pages are kept.

## Not in this branch

- Commands with no page:
  - `mc cors` (set, get, remove) and `mc quota` (set, info, clear);
  - `mc idp openid accesskey` (seven subcommands);
  - `mc admin accesskey sts-revoke`, `mc idp ldap accesskey sts-revoke`;
  - `mc admin user policy`, `mc admin user sts`.
- `mc support logs enable|disable|status|show` do not exist; the pages keep
  them as the old names of `mc admin logs` and of callhome.

## Checked

- `build-pages.sh` on the build host: see the PR.
