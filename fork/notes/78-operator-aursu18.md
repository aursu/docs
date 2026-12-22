# 78 — Operator `v7.1.1-aursu.18`: SFTP needs TLS, no StatefulSet restart mode

Date: 2026-12-22. Operator `v7.1.1-aursu.18` (aursu/operator release PR #95)
carries two changes that the documentation described the other way:

- a Tenant that turns on SFTP without TLS is refused (aursu/operator #93,
  Operator note 72);
- the Tenant annotation `v1.min.io/restarts: statefulset` no longer has an
  effect (aursu/operator #94, Operator note 73).

The site build takes the latest Operator tag for `|operator-release|`, the
chart values and the CRD reference, so this goes in after the tag.

## What changed

- **SFTP on Kubernetes** (`includes/k8s/file-transfer-protocol-k8s.rst`): SFTP
  needs TLS on the Tenant, `requestAutoCert` at its default or an
  `externalCertSecret`, because the SFTP server's host key is the TLS private
  key. From `.18` the Operator refuses the Tenant and writes the reason into
  `status.currentState` (`Tenant.Validate`, `validateSFTP`); up to `.17` the
  MinIO servers exited at start.
- **How the Operator applies Tenant changes**
  (`k8s-operator-tenant-changes.rst`): the section "Keep the StatefulSet Rolling
  Update" becomes "The `v1.min.io/restarts` Annotation": what it did up to
  `.17`, and that from `.18` the Operator ignores it, sets the StatefulSets to
  `OnDelete` without restarting a pod and emits `RestartsAnnotationIgnored`.
  The label `minio-k8s-operator-tenant-changes-statefulset` stays: the
  reference page links to it.
- **Annotations, status, events** (`operator-annotations-status-events.rst`):
  the `v1.min.io/restarts` row says the same in short; the event
  `RestartsAnnotationIgnored` is added to "Restart Events".
- **Upgrade the Operator** (`k8s-upgrade-minio-operator-kubernetes.rst`): the
  default MinIO image is aursu.19 for `.17` and `.18`; one paragraph names the
  two changes of `.18` and points to "From `.17` to `.18`" in the fork's upgrade
  guide, which has the commands that find the affected Tenants.

## Why "once after each start of the Operator"

The Operator remembers the Tenants it warned in memory
(`restartsAnnotationWarned` in `main-controller.go`), keyed by the Tenant's
UID. A restart of the Operator forgets them, so the event comes again once.

## Why not delete the annotation from the reference

Tenants written for `.17` or earlier still carry it, and a reader who finds it
on a Tenant needs to learn that it does nothing and that the Warning is
expected.
