# 49 — Reference: environment-only settings against aursu.18

Date: 2026-12-19. Docs audit, Reference section, the batch left by note 37:
environment-only settings, `heal`, the variables of server flags (Karl's
register D172-D173).

## How it was checked

Every `"MINIO_..."` string literal in the non-test Go code of
`RELEASE.2026-12-18T14-49-06Z.aursu.18` (357 names) against every `MINIO_...`
name in `source/` (593 names), and both against the variable names the
server's configuration help prints (`mc admin config set <alias> <subsys>
--env`, 281 names, from note 48's server).

- **In the code, not in the docs: 43 names.** One is new since aursu.15:
  `MINIO_UPDATE_MIRROR_URLS`. The other 42 were looked up in the aursu.15
  audit (note 40) and left out on purpose: variables of hidden server flags
  (`MINIO_LISTENERS`, `MINIO_MEMLIMIT`, timeouts and buffer sizes, log
  directory flags...), internal or test variables (`MINIO_CI_CD`,
  `MINIO_DSYNC_TRACE`, `MINIO_HOTFIX`...), deployment markers
  (`MINIO_OPERATOR_VERSION`, `MINIO_PCF_TILE_VERSION`...), dead legacy
  notification fields and prefixes.
- **In the docs, not read by the server: 229 names.** Most are names with a
  target suffix (`_PRIMARY`, `_SECONDARY`, `_<ID>`), prefixes in text
  (`MINIO_NOTIFY_KAFKA_SASL_`), Operator variables, KES configuration
  placeholders, substitution names and alert names. Deprecated variables are
  on the Deprecated Settings page and say they are no longer read. One is a
  typo (below).
- **Variables of server flags.** `minio server --help` names three:
  `MINIO_CONFIG`, `MINIO_ADDRESS`, `MINIO_CONSOLE_ADDRESS`; all three are
  documented. The rest belong to hidden flags, which the pages leave out.
- **`heal`**: every documented key, `drive_workers` included, and its default
  match the server (note 48).

## What

- **`MINIO_UPDATE_MIRROR_URLS`** (D173), new in aursu.18, documented under
  "Update Mirrors" on the core settings page: HTTPS prefixes, comma separated;
  `mc admin update` accepts a mirror URL only under one of them, each server
  checks the binary URL against its own list, redirects must stay under a
  prefix, one invalid entry refuses every mirror, `env://` is refused
  (`cmd/update-security.go:44-46,133-160,173-182,201-246,270-305`). Checked on
  an aursu.18 server without the variable: `mc admin update a
  https://mirror.example.net/minio/minio.sha256sum` is refused with "update
  URL is not the default release feed and not under MINIO_UPDATE_MIRROR_URLS".
- **`mc admin update`**: a "changed in aursu.18" block and a line under
  `MIRROR_URL`: the mirror must be listed on every server; the signed comment
  must name the asset and the tag (`verifyUpdateSignature`,
  `cmd/update-security.go:343-358`) and the release must be newer
  (`cmd/update.go:669`); a blank `MINIO_UPDATE_MINISIGN_PUBKEY` is refused
  (`cmd/update-security.go:545-560`); no server commits unless all verified;
  an aursu.17 node cannot coordinate the update to aursu.18 (release text of
  aursu.18, "Upgrade notes").
- **Redis target example** (D172): `MINIO_NOTIFY_REDIS_REDIS_ADDRESS_SECONDARY`
  is `MINIO_NOTIFY_REDIS_ADDRESS_SECONDARY`.

## Not changed

- The other aursu.17 and aursu.18 changes that clients and administrators
  see: next batch.
- The 42 names left out in the aursu.15 audit: not looked up again.
