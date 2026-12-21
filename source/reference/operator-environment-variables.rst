.. _minio-operator-envvars:

====================================
MinIO Operator Environment Variables
====================================

.. default-domain:: minio

.. contents:: Table of Contents

The :ref:`MinIO Operator <minio-operator-installation>` uses the following environment variables during startup to set configuration settings.
Configure these variables in the ``minio-operator`` container.

Setting Environment Variables in Kubernetes
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

To set these environment variables, modify the operator container's ``env`` in the Deployment (``.spec.template.spec.containers[*].env``; the container is ``minio-operator`` with Kustomize and ``operator`` with Helm, where ``operator.env`` sets them) or use the following ``kubectl`` command syntax:

.. code-block:: shell
   :class: copyable

   kubectl set env -n minio-operator deployment/minio-operator <ENV_VARIABLE>=<value> ... <ENV_VARIABLE2>=<value2>

Replace:

- ``minio-operator`` with the namespace for your Operator, if not using the default value.
- ``deployment/minio-operator`` with the deployment for your Operator, if not the default value.
  (Most deployments use the default value.)
- ``<ENV_VARIABLE>`` with the environment variable to set or modify.
- ``<value>`` with the value to use for the environment variable.

You can set or modify multiple environment variables by separating each ``VARIABLE=value`` pair with a space.

Available MinIO Operator Environment Variables
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. envvar:: MINIO_OPERATOR_CERTIFICATES_VERSION

   Specifies the certificate API version to use.

   Valid values are ``v1`` or ``v1beta1``.

   When not specified, the Operator uses ``v1beta1`` if the cluster still serves it, and ``v1`` otherwise.

.. envvar:: MINIO_OPERATOR_CSR_SIGNER_NAME

   Override the default signer for certificate signing requests (CSRs).

   When not specified, the default value is ``kubernetes.io/kubelet-serving``.
   On Amazon EKS the Operator recognizes the cluster from its nodes and uses ``beta.eks.amazonaws.com/app-serving`` instead.

.. envvar:: OPERATOR_CERT_PASSWD
   
   *Optional*

   The password Operator should use to decrypt the private key in the TLS certificate for Operator.

.. envvar:: OPERATOR_STS_ENABLED

   Toggle STS Service ``on`` or ``off``.

   .. versionchanged:: v5.0.11

      When not specified, the default value is ``on``.

   For versions prior to Operator 5.0.11, the default value was ``off``.

.. envvar:: OPERATOR_STS_AUTO_TLS_ENABLED

   Toggle ``on`` or ``off`` whether the Operator issues the certificate of its STS service itself, through a certificate signing request.
   Set ``off`` when you provide the certificate, for example with cert-manager, in the secret ``sts-tls`` in the Operator namespace.

   When not specified, the default value is ``on``.

.. envvar:: WATCHED_NAMESPACE

   A comma-separated list of the namespace(s) Operator should watch for tenants.
   
   When not specified, the default value is ``""`` to watch all namespaces.

.. envvar:: OPERATOR_SIDECAR_IMAGE

   The image of the init container and the sidecar of the Tenant pods.

   When not specified, a release of the ``aursu/operator`` fork uses ``ghcr.io/aursu/minio/operator-sidecar`` with its own release tag.

.. envvar:: OPERATOR_POOL_DISRUPTION_BUDGETS

   Toggle a PodDisruptionBudget per Tenant pool ``on`` or ``off``, sized from the erasure layout and the state of the drives.

   The Tenant annotation ``v1.min.io/pdb`` with ``enabled`` or ``disabled`` overrides it for one Tenant.
   See :ref:`minio-k8s-change-minio-tenant-pdb`.

   When not specified, the default value is ``off``.

.. envvar:: TENANT_MINIO_IMAGE

   The MinIO image for a Tenant that does not specify ``spec.image``.

   When not specified, the Operator uses the MinIO release it was released with.

.. envvar:: TENANT_KES_IMAGE

   The KES image for a Tenant that does not specify ``spec.kes.image``.

   When not specified, the Operator uses the KES release it was released with.

.. envvar:: CLUSTER_DOMAIN

   The Kubernetes cluster domain the Operator uses in the service addresses of Tenants.

   When not specified, the default value is ``cluster.local``.

.. envvar:: MONITORING_INTERVAL

   How often, in minutes, the Operator checks the health of every Tenant.

   When not specified, the default value is ``5``.

.. envvar:: PROMETHEUS_NAMESPACE

   The namespace of the Prometheus Operator ``Prometheus`` resource to which the Operator adds the scrape configuration of Tenants with ``spec.prometheusOperator: true``.

   When not specified, the default value is ``default``.

.. envvar:: PROMETHEUS_NAME

   The name of that ``Prometheus`` resource.

   When not specified, the Operator uses the single ``Prometheus`` or ``PrometheusAgent`` resource in :envvar:`PROMETHEUS_NAMESPACE`.
   If there is more than one, set this variable: otherwise the Operator reports an error and configures none.
