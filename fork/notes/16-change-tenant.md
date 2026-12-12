# 16 — Change a running MinIO Tenant

Date: 2026-12-12.

## What

A new procedure page, `operations/deployments/k8s-change-minio-tenant-on-kubernetes.rst`
("Change a Running MinIO Tenant"), in the Tenant section's table of contents
after the concept page of note 15. Each section is a procedure, with which
pods restart and what clients notice:

- **Apply a Change:** Kustomize and Helm tabs as on the upstream modify page,
  the chart values for the Tenant fields the page uses, and one command that
  follows `status.restart`;
- **Change the MinIO Image:** release notes first, `spec.image`, a Tenant
  without `spec.image` follows the Operator's default, the pre-pull and
  configuration check, the rollback;
- **Change the Environment:** `spec.env` with a literal and a `valueFrom`
  value, every server at once, a refused configuration;
- **Rotate a Secret:** `status.configuration.pending`, the annotation
  `v1.min.io/apply-configuration`, External Secrets, a Tenant change while a
  Secret change waits, a Secret that gives no configuration;
- **Add a Pool** and **Remove a Pool** (decommission first, then the spec), a
  pool never initialized taken out again;
- **Change Resources, Probes, or Scheduling:** one pod at a time with a canary,
  no readiness probe, an image change together with these fields;
- **Move a Tenant to Parallel:** the StatefulSets re-created with the pods
  orphaned, `StatefulSetNotRecreated`;
- **Pod Disruption Budgets:** off by default, the Operator variable, the
  three Tenant annotations, what happens while they are on.

The concept page (note 15) gets one line that links to this page.

## Why this way

- **A page of its own, not a rewrite of "Modify a MinIO Tenant".** The modify,
  upgrade and expand pages are upstream's and are corrected as their own step
  of the plan; this page holds the fork's procedures once, so that those pages
  can link to its sections instead of repeating them.
- **The Tenant fields, not one tool's syntax.** Kustomize, Helm and Argo CD
  all change the same fields; the page says once how to apply a change with
  each, and the procedures name fields. `kubectl` is used where no file
  changes: annotations, `patch` for the policy, the checks.
- **PDB on this page.** The budgets decide what a drain or node upgrade may
  take; the plan puts them with the changes of a Tenant.
- **The OpenID provider and restarts is left out.** It is an entry of the
  troubleshooting page.

## Sources

- aursu/operator `v7.1.1-aursu.10`: `fork/install.md` ("Servers that
  restart", "Changing the configuration", "Pod disruption budgets"); notes 19,
  20, 38, 54.
- `helm/tenant/values.yaml` (chart values, `podManagementPolicy: Parallel`),
  `pkg/apis/minio.min.io/v2/constants.go` (`DefaultPodManagementPolicy`),
  `pkg/controller/pools.go` (`PoolCreated`, `PoolInitialized`),
  `pkg/controller/pool-recreate.go`.
