.. _minio-operator-crd:

================================
MinIO Custom Resource Definition
================================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2


The MinIO Operator installs a :kube-docs:`Custom Resource Definition (CRD) <concepts/extend-kubernetes/api-extension/custom-resources>` that describes a MinIO Tenant object.
The Operator uses this CRD for provisioning and managing Tenant resources within a Kubernetes cluster.

This page documents the CRD reference for use in customizing Operator-deployed Tenants.
This documentation assumes familiarity with all referenced Kubernetes concepts, utilities, and procedures.

The reference below is generated from the API types of the ``aursu/operator`` release this documentation names, |operator-release|, each time the documentation is built.
It covers ``spec`` and ``status``.

The Operator writes ``status``: do not set it in a Tenant object.
The descriptions say which fields the Operator writes and when, and which it leaves unset (``status.revision``).
To read the status of a tenant:

.. code-block:: shell
   :class: copyable

   kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE -o jsonpath='{.status}{"\n"}'

How the Operator uses ``status.restart`` and ``status.configuration``, and the Tenant annotations it reads, is in :ref:`minio-operator-annotations-status-events`.
The PolicyBinding resource has a reference of its own: :ref:`minio-operator-policybinding-crd`.

.. include:: /includes/k8s/ext-tenant-crd.md
   :parser: myst_parser.sphinx_