# 51 — Reference: the overview pages and the kubectl plugin page

Date: 2026-12-19. Docs audit, Reference section: `reference/kubernetes.rst`,
`reference/baremetal.rst`, `reference/minio-mc.rst`,
`reference/minio-mc-admin.rst` and the orphan
`reference/kubectl-minio-plugin/kubectl-minio-init.rst` (Karl's register
D177-D181).

## How it was checked

- **mc.** The full command tree of the bundled mc of the aursu.18 image,
  `RELEASE.2026-12-15T01-27-25Z.aursu.9`, was read from `--help` of every group
  (252 commands, 52 of them groups, aliases resolved) and compared with the
  command tables of both pages. The global options were compared with
  `mc --help`, and their behaviour with `cmd/flags.go`, `cmd/globals.go` and
  `cmd/main.go` at that tag; the first release of each flag comes from the
  history of aursu/mc. The quickstart commands were run against the audit
  server.
- **kubectl plugin.** `kubectl-minio/cmd/init.go` and
  `kubectl-minio/cmd/helpers/constants.go` at `v5.0.14` of aursu/operator.
  Upstream deleted the plugin in commit `6a3d80e6` ("Deprecate the Krew
  plugin"), first in `v5.0.15`: `v5.0.14` has 28 files under
  `kubectl-minio/`, `v5.0.15` none, and upstream's `v5.0.14` release carries
  14 `kubectl-minio` binaries, `v5.0.15` none.
- `kubernetes.rst` and `baremetal.rst` are indexes (toctrees only); every
  entry resolves.

## What

- **kubectl plugin page** (D177). The page reads as current, but it describes
  a tool the fork does not ship. It gains a note like the one on the legacy
  Operator upgrade page, whose note said the plugin was removed in 6.0.0; both
  say 5.0.15 now (the legacy page itself moves plugin installs to 5.0.15 by
  Kustomize). The plugin page's example said it installs
  `|operator-version-stable|`, which the build replaces with the fork's current
  Operator; the plugin installs `minio/operator:v5.0.14`. `--image` defaulted
  to "the latest release" on `github.com/minio/operator`; the default is
  `DefaultOperatorImage`, `minio/operator:v5.0.14`. `--prometheus-name` and
  `--prometheus-namespace` "defaulted" to `PROMETHEUS_NAME` /
  `PROMETHEUS_NAMESPACE`; they are unset by default and, when set, become
  those environment variables of the Operator deployment (the namespace flag
  does not deploy Prometheus). `--sts` was documented but missing from the
  syntax block.
- **`mc admin` quickstart** (D178). The example used `mc config host add`;
  mc aursu.9 answers "`config` is not a recognized command". It is
  `mc alias set` now, with the prompt sentence of the `mc` page.
- **Command tables** (D179). The `mc admin` table had no `mc admin config`
  row; the description of `mc-admin-config.rst` ended with the marker
  `end-mc-admin-bucket-remote-desc` (a copy from the bucket remote page), so it
  could not be included; the marker is `end-mc-admin-config-desc` now. The `mc`
  table missed `mc batch cancel`, `mc support top net` and
  `mc support top rpc`, which have pages and run in mc aursu.9.
- **Global options** (D180). Missing: `--autocompletion`, `--copyright`
  (aursu.6, mc note 18), `--custom-header, -H` (`RELEASE.2025-02-15T10-36-16Z`,
  mc commit `089f833c`), `--limit-download` and `--limit-upload` (global
  since `RELEASE.2022-12-13T00-23-28Z`, `dbc1f6ad`; parsed with
  `humanize.ParseBytes`). `--quiet` "suppresses console output"; it disables
  the progress bar and the colour theme, and the results are still printed.
  `--version` gains `-v` and the `-vv`/`-vvv` forms of aursu.6.
- **Hidden SUBNET commands** (D181). `mc-support.rst` said the commands that
  talk to SUBNET "appear only when SUBNET credentials are configured". They
  are hidden unconditionally (`Hidden: true`, mc commit `8480f7a6`, mc note
  09, which rejected showing them to users with credentials) and still run
  when typed. The page says so, and `mc-license.rst` gains the same note.

## Not changed

- `mc admin top` is not in the `mc admin` table: it is deprecated in favour of
  `mc support top` and has its page under `reference/deprecated/`.
- The `mc` table lists groups such as `mc idp ldap accesskey` and
  `mc replicate resync` as one line instead of every subcommand; that is the
  table's style.
- `mc anonymous links` runs in mc aursu.9 but is missing from the usage text
  of `mc anonymous --help`; that is a help-text matter for aursu/mc, not for
  the docs.
- The flags of the kubectl plugin page otherwise match `init.go` at `v5.0.14`.
