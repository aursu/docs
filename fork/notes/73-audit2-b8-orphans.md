# 73 — Second audit, batch B8: orphaned files

Date: 2026-12-21. The second audit flagged 50 findings in 23 files that no
page includes or links. The plan was to delete such files rather than fix
them. B8 is the last batch of the second audit.

## How each file was checked

Against docs `main` at `a78a888`. For each file, `source`, `sphinxext` and the
build and sync scripts were searched for:

- its path;
- its path without `.rst`;
- its bare name.

The fork's notes were left out of the search. Sphinx excludes `includes/*`
(`default-conf.py`), so an include that nothing includes is never shown on the
site. A page outside `includes/` is built even when no toctree lists it, so
those pages were also checked for `:ref:` targets.

- 6 files (16 findings) were already deleted with the dead includes in note 60
  (docs #62).
- 16 files (31 findings) have no reference left and are deleted here: 15
  includes and `reference/kubectl-minio-plugin/kubectl-minio-init.rst`. That
  page describes a `kubectl minio` plugin the fork does not ship, and its
  console flags were removed in Operator 6.
- `includes/container/common-deploy.rst` was included only by two of the
  deleted files. It is deleted too.
- `operations/deployments/k8s-upgrade-minio-operator-4.5.7-earlier.rst` (3
  findings) is not orphaned. It is `:orphan:` (no toctree), but the Operator
  upgrade page links its `minio-k8s-upgrade-minio-operator-to-5.0.15` label for
  upstream's path from Operators older than 6.0. It stays as it is here.

## Not changed here

- The legacy upgrade page and its three findings, pending a decision: keep it
  and fix it, or delete it together with the sentence that links it.
- Four more includes that nothing includes, which the audit did not list:
  `includes/minio-server-installation.rst`,
  `includes/common-minio-kubernetes.rst`, `includes/k8s/common-operator.rst`
  and `includes/linux/steps-configure-keycloak-identity-management.rst`.
