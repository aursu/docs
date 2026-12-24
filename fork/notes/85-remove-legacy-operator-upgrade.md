# 85 — The legacy Operator upgrade page removed

Date: 2026-12-24. Alexander's decision: remove the page and the link to it.
It replaces the decision of 2026-12-21 to keep and fix the page (note 74,
docs #76).

## What changed

- `operations/deployments/k8s-upgrade-minio-operator-4.5.7-earlier.rst` is
  deleted. It described upstream's upgrade chain from Operators older than
  5.0 (4.2.2 → 4.2.3 → 4.5.8 → 5.0.15) with the `kubectl minio` plugin.
- `includes/k8s/install-minio-kubectl-plugin.rst` is deleted: only that page
  included it.
- The Operator upgrade page keeps "The fork's guide does not cover upstream
  Operators older than v6.0.x." and loses the sentence that linked the
  deleted page.

The page's labels (`minio-k8s-upgrade-minio-operator-to-5.0.15`,
`…-to-4.5.8`, `…-4.2.2-procedure`) had no reference outside the page and the
one removed sentence.

## Why not the obvious alternative

Keeping the page, as fixed in note 74, documents a path that does not go
through any release of this fork: it ends in upstream Operator 7.1.1, from
which the fork's own upgrade guide starts at v6.0.x anyway. The upstream
procedures for 4.x and 5.0 are upstream's to describe; this site now says
only where the fork's guide begins.
