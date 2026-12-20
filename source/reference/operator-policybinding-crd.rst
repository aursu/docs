.. _minio-operator-policybinding-crd:

======================================================
MinIO PolicyBinding Custom Resource Definition
======================================================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2


The MinIO Operator installs a second :kube-docs:`Custom Resource Definition (CRD) <concepts/extend-kubernetes/api-extension/custom-resources>`, ``policybindings.sts.min.io``.
A PolicyBinding allows a Kubernetes service account to obtain temporary MinIO credentials for the policies it lists, through the Operator's Security Token Service.
The procedure is in :ref:`minio-sts-operator`.

The CRD serves two versions of the API with the same schema: ``sts.min.io/v1beta1``, the version the cluster stores, and ``sts.min.io/v1alpha1``.
The reference below covers ``v1beta1``.

The reference is generated from the API types of the ``aursu/operator`` release this documentation names, |operator-release|, each time the documentation is built.
The Operator does not write the status of a PolicyBinding: ``status.currentState`` and ``status.usage`` stay unset.

.. include:: /includes/k8s/ext-policybinding-crd.md
   :parser: myst_parser.sphinx_
