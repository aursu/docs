# 53 — The Operator CRD references, generated at build time

Date: 2026-12-20. Docs audit, Reference step R6: the Tenant and PolicyBinding
references against the Operator's API types (Karl's register D137).

## Problem

- `source/includes/k8s/ext-tenant-crd.md` was a copy of upstream's reference
  from 2025-02, converted by hand with `sync-minio-operator-crd.sh`. It lacked
  `spec.prometheusOperatorScrapeMetricsPaths`,
  `spec.pools[].terminationGracePeriodSeconds` and the whole status, the
  fork's `status.restart` and `status.configuration` included. The page said
  so in a note.
- PolicyBinding had no reference page; four pages linked the AsciiDoc files
  in aursu/operator on GitHub instead of a page here.
- The conversion lost text and links:
  - the descriptions of `spec.image` and `spec.kes.image` were empty.
    asciidoc renders table cells in a process of its own that gets only the
    attributes of the command line, and drops a line that names any other
    attribute ("Defaults to {minio-image}");
  - the links to the string types (`HealthStatus`, `PoolState`) and to
    `TenantList` led nowhere: a string type's heading "PoolState (string)"
    gets the anchor `#poolstate-string`, and TenantList has no section. The
    build does not warn: `myst.xref_missing` is suppressed;
  - links to `github.com/minio/kes` (the wiki among them) and to an example
    in `minio/operator` that is not in the fork.

aursu/operator #87 (its note 69) regenerated the references from the types
with the status, and checks them in CI. Release `v7.1.1-aursu.16` carries
them.

## What

- `sync-minio-operator-crd.sh`:
  - takes the release from `OPERATOR_TAG` (the latest release without it);
  - converts both references, `ext-tenant-crd.md` and the new
    `ext-policybinding-crd.md`;
  - gives asciidoc `minio-image` and `kes-image` on the command line, from
    `DefaultMinIOImage` and `DefaultKESImage` in the release's
    `pkg/apis/minio.min.io/v2/constants.go`. The template's own values are
    upstream's Docker Hub images;
  - points the links to string types at their `-string` anchors and makes
    the TenantList link text;
  - maps the upstream links the new references carry: the tenant deployment
    page, the Kubernetes overview, the STS page, the KES fork and its
    documentation's policy configuration, the fork's KES configuration
    example;
  - runs asciidoc with a Python that has its module: Debian's `asciidoc`
    command runs the `python3` of `PATH`, which in a virtualenv or under
    `actions/setup-python` is not the system's;
  - removes the heading rule that replaced `minio.min.io/v2` everywhere in
    the text ("the MinIO Operator `Operator CRD v2 Reference` CRD"): the
    API group stays a heading of its own.
- `build-pages.sh` runs it after the SDK pages, with the release it names
  (`OPERATOR_TAG`, the same as `|operator-release|`). The site's references and
  chart values are those of that release at every build. The committed copies
  in `source/includes/k8s/` are what `v7.1.1-aursu.16` gives. They serve a
  build without the sync.
- `.github/workflows/build.yml` installs `asciidoc-base` and `pandoc`;
  aursu/aursu.github.io #31 does the same for Pages.
- `reference/operator-crd.rst`: the note "predates the fork" gives way to
  what the reference is (generated from the named release, `spec` and
  `status`), that `status` is the Operator's, how to read it, and links to the
  annotations-and-status page and the PolicyBinding page.
- `reference/operator-policybinding-crd.rst`, new, in the Kubernetes
  Reference: what a PolicyBinding is for (link to the STS page), the two
  served versions (`v1beta1` stored, `v1alpha1` with the same schema; the
  reference covers `v1beta1`), and that the Operator does not write its
  status.
- Links to the AsciiDoc files on GitHub become links to the two pages:
  `includes/k8s/deploy-operator.rst`,
  `operations/deployments/k8s-minio-operator.rst`,
  `includes/openshift/steps-deploy-minio-tenant.rst`,
  `developers/sts-for-operator.rst`.

## Why not the obvious alternatives

- **A converter of our own instead of asciidoc and pandoc.** The structure
  of the AsciiDoc is regular, but the descriptions are free text from Go
  comments; a converter of ours would handle the subset it was written for
  and lose the rest without a sign. asciidoc and pandoc install in about 7 s
  on Ubuntu 24.04.
- **Keep the copy committed and synced by hand.** That is how it fell 22
  months behind; at build time the reference is the release the site names.

## Not changed

- The Go comments and the template in aursu/operator still carry upstream's
  links and Docker Hub images; the sync maps them here. Fixing them at the
  source belongs to a later Operator release.
- The tables stay HTML from pandoc; their look is a matter of the site's
  design.

## Tests

On the build host (`node:24.22.3-bookworm`, the sync pointed at the release
pull request's branch, whose content `v7.1.1-aursu.16` gets):

- 438 HTML pages (`main`: 437, plus the PolicyBinding page), the same 10
  warnings as `main`;
- the rendered pages against the AsciiDoc of aursu/operator #87: every field
  in order (Tenant 159, PolicyBinding 16), a description wherever the
  AsciiDoc has one; every `href="#…"` has its `id`; no link to `min.io/docs`,
  `docs.min.io`, Docker Hub, `github.com/minio/kes` or `minio/operator`; the
  default images are `ghcr.io/aursu/minio:RELEASE.2026-12-18T14-49-06Z.aursu.18`
  and `ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.1`. On `main` the same
  check finds three broken anchors, three upstream links and empty image
  descriptions;
- `shellcheck` 0.10.0 on `sync-minio-operator-crd.sh` and `build-pages.sh`.
