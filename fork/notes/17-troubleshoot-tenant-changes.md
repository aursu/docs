# 17 — Troubleshoot Tenant changes

Date: 2026-12-13.

## What

A new page, `operations/deployments/k8s-troubleshoot-tenant-changes.rst`
("Troubleshoot Tenant Changes"), in the Tenant section's table of contents
after the procedure page of note 16. Each entry gives the symptom, the cause,
the check and the fix:

- **First Steps:** the two commands, and which section each phase leads to;
- **A Restart Is Blocked:** `TenantNotHealthy`, `KESNotReady`,
  `OrderedReadyWithProbe`;
- **A Restart Failed:** `RestartValidationFailed` (with the quota rules),
  `RestartPrePullRefused`, `RestartConfigurationInvalid`,
  `RestartConfigurationCheckFailed` and `RestartConfigurationCheckRefused`;
  `RestartConfigurationNotChecked` as a warning, not a failure;
- **A Restart Does Not Finish:** `PrePulling`; `Applying`, as a table of the
  messages the Operator writes while it waits; when a pod counts as unable to
  start; `RestartPatchFallback`;
- **A Configuration Does Not Apply:** a Secret change that waits for
  confirmation, `ConfigurationInvalid`;
- **Other Problems:** `StatefulSetNotRecreated`, the Tenant health statuses
  and messages, the OpenID provider and restarts, the `operator` Service left
  after a Kustomize upgrade from `.8` or earlier.

Pages 1 (note 15) and 2 (note 16) each get one line that links to this page.

## Why this way

- **Symptom, cause, check, fix, as definition lists.** The plan asks for these
  four parts per entry; a definition list keeps them apart without a table that
  would not hold code blocks.
- **Grouped by the phase in `status.restart`.** The phase is the first thing an
  administrator sees, so "First Steps" sends each phase to its section.
- **Messages quoted from the code.** The texts in `status.restart.message` and
  the events are quoted as the Operator writes them, with placeholders in
  capitals, so that they can be found with a search of the page.
  `RestartConfigurationCheckRefused` is not in the fork's install guide; the
  code emits it when the check pod is refused.
- **The OpenID entry here, not on page 2.** It is what an administrator meets
  after a restart, not a change of a Tenant.
- **Not changed: the upstream troubleshooting page** (`operations/troubleshooting.rst`).
  Its Operator part still says that upgrading the Operator does not upgrade
  existing Tenants, which is wrong for a Tenant without `spec.image`. It is
  one of the outdated pages (rest of plan page 6).

## Sources

- aursu/operator `v7.1.1-aursu.10`: `fork/install.md`, `fork/upgrade.md`
  ("When it goes wrong", "From `.8` to `.9`"); notes 12, 19, 20, 38, 49, 54.
- `pkg/restarts/preconditions.go` (the blockers and their messages),
  `pkg/restarts/pods.go` (unable to start: the waiting reasons, 5 minutes),
  `pkg/restarts/inplace.go` (`PatchVerified`), `pkg/controller/restarts.go`
  (the wait messages, the 30 s and 60 s requeues, the pre-pull pods, their
  label and the 5 minute "not started"), `pkg/controller/config_check.go`
  (the check's events), `pkg/controller/pool-recreate.go` (the reasons of
  `StatefulSetNotRecreated`), `pkg/controller/monitoring.go` (the health
  statuses and messages), `pkg/apis/minio.min.io/v2/labels.go` (the KES pod
  label).
