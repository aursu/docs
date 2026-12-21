# 59 — The Operator Console on the Kubernetes pages (O1a)

Date: 2026-12-20. Docs audit, step O1a: the mentions of the MinIO Operator
Console in aursu/docs (Karl's register D205; D1-D3). The Operator has had no
web UI since upstream 6.0.0. aursu/operator `v7.1.1-aursu.17` runs one
container in one Deployment (`resources/base/deployment.yaml`).

## What was found

There are 33 mentions in 15 files. They fall into three groups.

- **History, kept.** These pages say that the Operator Console was removed in
  6.0.0, or explain how to move a Tenant that it created:
  - the Console overview;
  - the glossary;
  - the expand and upgrade pages;
  - the Operator upgrade page;
  - `kubernetes.rst`;
  - the 4.5.7-and-earlier upgrade output.
- **Not rendered.** These are not included by any page:
  - `includes/k8s/steps-configure-ad-ldap-external-identity-management.rst`;
  - `includes/k8s/steps-configure-openid-external-identity-management.rst`;
  - `includes/common/common-k8s-operator-console-jwt.rst`.

  Also not rendered: the screenshot in
  `k8s-deploy-minio-tenant-on-kubernetes.rst` and the diagram in
  `includes/k8s/deploy-operator.rst`, which are inside rst comments. Left for
  a cleanup step with the KES includes (D210), on Alexander's word.
- **Rendered and wrong.** The Kubernetes tab of "Access to MinIO Cluster" on
  the AD/LDAP page and on the Keycloak page. Both asked for "access to the
  MinIO Operator Console web UI". But the AD/LDAP procedure uses `mc idp ldap`
  or environment variables, and the Kubernetes Keycloak procedure uses the
  Tenant's own Console or `mc idp openid`.

D1 (CA certificates through `spec.externalCaCertSecret`), D2 and D3 (one
Deployment, two replicas, one leader) were already fixed in docs #24
(`9274100`). Only the register still showed them as open.

## What changed

- **AD/LDAP, Kubernetes prerequisites.**
  - `mc` against the Tenant's `minio` service, reached through Ingress, a
    Load Balancer or `kubectl port-forward svc/minio 9000:443`. Without TLS
    the service port is `80`: `MinIOTLSPortLoadBalancerSVC` and
    `MinIOPortLoadBalancerSVC` in aursu/operator `constants.go`, the choice in
    `pkg/resources/services/service.go`.
  - Environment variables, as the alternative, go into the configuration
    Secret named by `spec.configuration`.
- **Keycloak, Kubernetes prerequisites.**
  - The Tenant Console through `TENANT_NAME-console` (`ConsoleCIServiceName`),
    on port 9443, or 9090 without TLS.
  - Or `mc` with an alias for the `minio` service.

## Not changed

- The two comments in `includes/k8s/tenant-values.yaml` that call the pool
  topology spread constraints and runtime class "Operator Console pods". The
  file is a copy of aursu/operator `helm/tenant/values.yaml`, so the fix goes
  into the Operator chart (step O1b). The site takes it from the next Operator
  release.
