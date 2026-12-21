# 74 — The legacy Operator upgrade page

Date: 2026-12-21. The second audit flagged three findings on
`operations/deployments/k8s-upgrade-minio-operator-4.5.7-earlier.rst`
(batch B8, note 73). The page is `:orphan:`, so no toctree lists it, but the
Operator upgrade page links it for upstream's path from Operators older than
6.0. Alexander's decision: keep the page and fix it.

## How it was checked

The page was checked against:

- upstream `minio/operator` at `v4.2.2`, `v4.2.3`, `v4.5.8` and `v5.0.15`:
  `UPGRADE.md` and the Helm chart's `_helpers.tpl` and
  `operator-deployment.yaml`;
- the asset names of those GitHub releases.

## What changed

**Upgrade path.** Each section now leads to the next step of the chain
4.2.2 → 4.2.3 → 4.5.8 → 5.0.15 → upstream 7.1.1 → the fork's guide, as the
page's own table says. Before, these sections sent the reader straight to the
fork's guide (written for v6.0.x and later):

- the 3.x section;
- the 4.0.0–4.2.2 section;
- the sentence after 5.0.15.

**Helm, 4.5.8 to 5.0.15.**

- `helm upgrade` pins `--version 5.0.15`. Without it, Helm takes the
  repository's latest chart, 7.1.1.
- The pod selector is `app.kubernetes.io/name=operator`, the chart's selector
  label. `name=minio-operator` is the Kustomize label, and the Kustomize tab
  keeps it.

**Tenant changes in 5.0.**

- `.spec.configuration`, not the removed `.spec.credsSecret`, holds the
  sensitive variables.
- Prometheus listens on port 9090 (upstream `UPGRADE.md`), not 9001.

**Plugin downloads.**

- `wget -O`, not `-o`. `-o` writes wget's log, and the next command then
  tried to run that log.
- The 4.2.2 plugin comes from the `v4.2.2` release, not `v4.2.3`.
- The 4.5.8 plugin include uses `curl -fL`. GitHub serves release files
  through a redirect, and without `-L` curl saved the redirect page.

**YAML example (3.x).** The `volumeClaimTemplate` and `securityContext` of
both zones are indented correctly.

## Not changed

- The procedures themselves (upstream's).
- The `kubectl minio` plugin: it still exists for these old releases, and the
  include's note already says the fork does not build it.
