# 75 — Four more dead includes

Date: 2026-12-21. While checking the second audit's orphaned files (note 73), a
search of every file under `source/includes` found four more that nothing
includes. The audit did not list them. Alexander's decision: delete them.

## How they were checked

On docs `main` at `aaf6e33`, `source`, `sphinxext`, `fork` and the build and
sync scripts were searched for each file's path, with and without `.rst`. Only
the fork's notes (09, 73) name them. Their `start-*` markers are used nowhere
else. The one include they pull in themselves,
`includes/common/common-configure-keycloak-identity-management.rst`, has 13
other users. Sphinx excludes `includes/*`, so none of the four reached the
site.

| File | Content | Last included |
|---|---|---|
| `includes/minio-server-installation.rst` | `minio` install tabs | upstream, 2021-07 (`773e5c6`) |
| `includes/common-minio-kubernetes.rst` | "see the Kubernetes API reference" snippets of the old CRD reference | upstream, 2021-02 (`d9ee220`) |
| `includes/k8s/common-operator.rst` | one sentence: an Operator must be installed | upstream, 2025-07 (`571f188`) |
| `includes/linux/steps-configure-keycloak-identity-management.rst` | Keycloak steps for Linux | upstream, 2025-07 (`571f188`); the Keycloak page includes the `baremetal` variant, which differs only in layout |

Note 09 edited the download links in `minio-server-installation.rst` without
knowing the file was dead. Nothing else of its work is lost.

## What

The four files are deleted. The site does not change.
