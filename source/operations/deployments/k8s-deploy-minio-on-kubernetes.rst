.. _minio-k8s-deploy-operator-kustomize:

==============================
Deploy Operator With Kustomize
==============================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2


Overview
--------

`Kustomize <https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization>`__ is a YAML-based templating tool included with :kube-docs:`kubectl <reference/kubectl>`.
The following procedure installs the latest stable version (|operator-version-stable|) of the :ref:`MinIO Kubernetes Operator <deploy-minio-operator>` with Kustomize.

.. important::

   This documentation installs the Operator of the `aursu/operator <https://github.com/aursu/operator>`__ fork: images ``ghcr.io/aursu/minio/operator`` and ``ghcr.io/aursu/minio/operator-sidecar``, and ``ghcr.io/aursu/minio`` as the default MinIO image of new Tenants.
   Its charts are not published to a Helm repository: install with Kustomize or Helm from git at the release tag, or with Argo CD, as the fork's |operator-install-guide| describes.
   To replace an upstream MinIO Operator, follow the fork's |operator-upgrade-guide|.

Prerequisites
-------------

See the :ref:`Operator Prerequisites <minio-operator-prerequisites>` for a baseline of requirements, including the Kubernetes TLS Certificate API.

To install Operator using a Helm chart, see :ref:`Deploy Operator with Helm <minio-k8s-deploy-operator-helm>`.

Procedure
---------

.. include:: /includes/common/common-install-operator-kustomize.rst
