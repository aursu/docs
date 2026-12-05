# 10 — Container images on ghcr.io; MINIOLATEST filled; Java JAR link

Date: 2026-12-05.

## What

**Container images.** `quay.io/minio/minio` answers 401 and Docker Hub's
`minio/minio` repository 404. Every user-facing reference is now
`ghcr.io/aursu/minio`:

- container quickstart and the "Deploy MinIO as a container" page;
- `includes/container/common-deploy.rst`: one registry (ghcr.io) instead
  of the quay.io / DockerHub pair;
- `includes/container/common-minio-kes.rst`,
  `includes/container/steps-configure-keycloak-identity-management.rst`
  (the latter pinned upstream `RELEASE.2023-02-22T18-23-45Z`);
- `extra/examples/minio-dev.yaml` (`ghcr.io/aursu/minio:latest`, used by
  the Kubernetes quickstart);
- the certbot integration page;
- the Tenant upgrade page: `image: minio/minio:|minio-tag|` rendered as
  `minio/minio:MINIOLATEST`.

**Containers and `mc admin update`.** The upgrade include gets a note
next to note 07's text: upgrade a container by pulling the new image and
re-creating it. A binary replaced inside a container is lost on
re-creation, and the image's `/usr/bin` is 0555 (aursu/minio note 17).

**`MINIOLATEST`.** `|minio-latest|` and `|minio-tag|` were filled in by
upstream's `sync-minio-version.sh` (removed in note 03), so the build left
the placeholder in the pages. `build-pages.sh` now takes the latest
aursu/minio release tag (the `releases/latest` redirect, as for KES) and
substitutes it; `|minio-tag|` links to the aursu/minio release.

**Java SDK JAR link.** `developers/minio-drivers.rst` linked to the
literal text `|java-jar-url|`: reStructuredText does not substitute inside
a hyperlink target. The substitution `|java-jar-link|` now holds the whole
link (`JAVAURL`, which `sync-docs.sh` already fills with the Maven Central
directory of the SDK version).

## Checks

See the pull request: `build-pages.sh` on the build server before and
after the change, warnings compared, the changed pages read in the HTML.

## Not changed

- **SDK pages** (`developers/*/API.md`, `quickstart.md`): their links to
  `min.io/docs`, `docs.min.io/enterprise/…` and `play.min.io` come from
  the README and API.md of each upstream SDK repository, which
  `sync-docs.sh` downloads at build time. There is no central substitution
  for them; rewriting third-party text at build time would only cover part
  of them (the AIStor links have no counterpart here).
- **`docs.min.io/community/…` addresses in sample server output**: they
  quote what the server prints at start-up.
- **`quay.io/minio/kes`**: still served.
- The Tenant Helm values reference and the Operator pages: note 08.
- `Makefile`: its `mindocs` target is upstream's local build; the published
  build is `build-pages.sh`.
