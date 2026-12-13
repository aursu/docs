.. _minio-k8s-modify-minio-tenant:
.. _minio-k8s-modify-minio-tenant-security:

=====================
Modify a MinIO Tenant
=====================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

You can modify tenants after deployment to change mutable configuration settings.
See :ref:`minio-operator-crd` for a complete description of available settings in the MinIO Custom Resource Definition.

The Operator applies most changes by restarting the MinIO servers.
:ref:`minio-k8s-operator-tenant-changes` describes how it restarts them and what each change costs.
:ref:`minio-k8s-change-minio-tenant` gives the steps for each change, and :ref:`minio-k8s-troubleshoot-tenant-changes` covers a change that does not reach the pods.

The method for modifying the Tenant depends on how you deployed the tenant:

.. tab-set::

   .. tab-item:: Kustomize
      :sync: kustomize

      For Kustomize-deployed Tenants, you can modify the base Kustomization resources and apply them using ``kubectl apply -k`` against the directory containing the ``kustomization.yaml`` object.

      .. code-block:: shell

         kubectl apply -k ~/kustomization/TENANT-NAME/

      Modify the path to the Kustomization directory to match your local configuration.

   .. tab-item:: Helm
      :sync: helm

      For Helm-deployed Tenants, you can modify the base ``values.yaml`` and upgrade the Tenant using the chart:

      .. code-block:: shell

         helm upgrade RELEASE-NAME ./operator/helm/tenant -f values.yaml -n TENANT-NAMESPACE

      The command above assumes the Tenant chart of the ``aursu/operator`` repository, cloned at the release tag of the installed Operator (see :ref:`deploy-tenant-helm`).
      If your chart is elsewhere, specify its path in the command.

      Replace ``RELEASE-NAME`` with the Helm release name of the Tenant and ``TENANT-NAMESPACE`` with its namespace.
      You can use ``helm list -n TENANT-NAMESPACE`` to find the release name.

Add Trusted Certificate Authorities
   The MinIO Tenant validates the TLS certificates of the services it connects to, such as a KES server, an identity provider, or a replication target, against the container OS's trusted root certificate store.
   The MinIO Operator can attach additional third-party Certificate Authorities (CA) to the Tenant to allow validation of TLS certificates signed by those CAs.

   List the Kubernetes secrets that hold the CA certificates in ``spec.externalCaCertSecret`` (Helm: ``tenant.certificate.externalCaCertSecret``), each with its ``name`` and ``type``, for example ``kubernetes.io/tls``.
   The Operator mounts each certificate into every MinIO pod of the Tenant.
   A change to the list changes the pods, so the Operator restarts the MinIO servers, see :ref:`minio-k8s-operator-tenant-changes`.

   If the MinIO Tenant cannot match a TLS certificate issuer against either the container OS's trust store *or* an explicitly attached CA, MinIO rejects the connection as invalid.


Manage Tenant Pools
-------------------

Specify Runtime Class
~~~~~~~~~~~~~~~~~~~~~

When adding a new pool or modifying an existing pool for a tenant, you can specify the :kube-docs:`Runtime Class Name <concepts/containers/runtime-class/>` for the pool's pods to use in ``spec.pools[n].runtimeClassName``.

.. Following link is intended for K8s only

Decommission a Tenant Server Pool
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

To remove a pool from a Tenant, decommission the pool first, then remove it from ``spec.pools``.
The Operator restarts the remaining servers without the pool and deletes the StatefulSet of the pool.
See :ref:`minio-k8s-change-minio-tenant-remove-pool` for the steps.

.. include:: /includes/common-installation.rst
   :start-after: start-pool-order-must-not-change
   :end-before: end-pool-order-must-not-change
