# 15 — How the Operator applies Tenant changes

Date: 2026-12-12.

## What

A new concept page, `operations/deployments/k8s-operator-tenant-changes.rst`
("How the Operator Applies Tenant Changes"), in the Tenant section's table of
contents after the two deployment pages. It describes how the fork's Operator
brings a change of a Tenant to its pods:

- MinIO's start-up rule (half of the other servers must run the same binary
  and configuration), and why an image or configuration change cannot roll one
  server at a time;
- a table of the changes the Operator distinguishes, by the class that
  `status.restart.class` shows: what the Operator does, the cost to clients
  and the duration, with the conditions of the measurements;
- the stages of a restart: preconditions (`Blocked`), the dry run, the
  pre-pull, the configuration check (`Validating`), `Applying`, `Done`, and
  the `Failed` cases with their events;
- how to follow a change: `status.restart`, the Tenant state, the events;
- changes of Secrets: the rendered `config.env`, `status.configuration.pending`
  and the `v1.min.io/apply-configuration` annotation;
- the opt-out annotation `v1.min.io/restarts: statefulset`.

## Why this way

- **A concept page apart from the procedures.** The upstream pages that change
  a Tenant (modify, upgrade, expand) are procedures. The behaviour behind them
  is the same for each, and is what differs most from upstream's Operator, so
  it is described once and the procedure pages can link to it.
- **In the Tenant section, not the Operator section.** The page is about what
  happens to a Tenant; the Operator section is about installing the Operator.
- **Measured numbers, with their conditions.** The cost and duration columns
  come from the fork's bench runs (kind, one node, 4 to 8 servers of 2 drives,
  a few requests per second). The page says so, since a real cluster differs.
- **Troubleshooting and the full list of events are left out.** They are
  separate pages of the plan (troubleshooting, reference). This page names
  only the events that mark each stage.
- **The fork's install guide is not linked for the same content.** Its
  "Servers that restart" section holds the same facts in engineering form;
  this page replaces it for administrators.

## Sources

- aursu/operator `v7.1.1-aursu.10`: `fork/install.md` ("Servers that
  restart", "Changing the configuration"); notes 22, 25, 32, 33, 49, 54.
- `pkg/restarts/class.go` (the classes), `pkg/restarts/preconditions.go`
  (the blockers), `pkg/controller/restarts.go` (the order of the stages, the
  30 s recheck, the pre-pull requests, the events),
  `pkg/apis/minio.min.io/v2/types.go` (`RestartStatus`).
