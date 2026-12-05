.. _minio-k8s-deploy-operator-helm:

=========================
Deploy Operator With Helm
=========================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2


Overview
--------

Helm is a tool for automating the deployment of applications to Kubernetes clusters.
A `Helm chart <https://helm.sh/docs/topics/charts/>`__ is a set of YAML files, templates, and other files that define the deployment details.
The following procedure uses a Helm Chart to install the :ref:`MinIO Kubernetes Operator <minio-operator-installation>` to a Kubernetes cluster.

Prerequisites
-------------

See the :ref:`Operator Prerequisites <minio-operator-prerequisites>` for a baseline of requirements.
Helm installations have the following additional requirements:

* `Helm <https://helm.sh/docs/intro/install/>`__ (Use the Version appropriate for your Kubernetes API version)
* `yq <https://github.com/mikefarah/yq/#install>`__ 
* ``git``, to download the fork's charts

For more about Operator installation requirements, including supported Kubernetes versions and TLS certificates, see the :ref:`Operator deployment prerequisites <minio-operator-prerequisites>`.

This procedure assumes familiarity with the referenced Kubernetes concepts and utilities.
While this documentation may provide guidance for configuring or deploying Kubernetes-related resources on a best-effort basis, it is not a replacement for the official :kube-docs:`Kubernetes Documentation <home/>`.

.. _minio-k8s-deploy-operator-helm-repo:

.. _minio-k8s-deploy-operator-helm-local:

Install the MinIO Operator using Helm Charts
--------------------------------------------

The following procedure installs the Operator of the ``aursu/operator`` fork, release ``v``\ |operator-version-stable|, from its Helm chart.
The fork does not publish its charts to a Helm repository: the chart is the ``helm/operator`` directory of the `aursu/operator <https://github.com/aursu/operator>`__ git repository at the release tag.
The repository at https://operator.min.io serves upstream's charts, which install upstream's images.

The fork's |operator-install-guide| also covers installing with Argo CD, the requirements (Kubernetes version, nodes for a rolling update) and how Tenants behave when their servers restart.
To replace an upstream MinIO Operator, follow the fork's |operator-upgrade-guide| instead.

.. important::

   If you use Helm charts to install the Operator, you must use Helm to manage that installation.
   Do not use ``kubectl krew``, Kustomize, or similar methods to update or manage the MinIO Operator installation.

#. Download the Helm charts

   Clone the ``aursu/operator`` repository at the release tag:

   .. code-block:: shell
      :class: copyable
      :substitutions:

      git clone --depth 1 --branch v|operator-version-stable| https://github.com/aursu/operator

   The Operator chart is in ``./operator/helm/operator``, the Tenant chart in ``./operator/helm/tenant``.

#. (Optional) Modify the ``values.yaml``

   The chart contains a ``values.yaml`` file you can customize to suit your needs.
   For details on the options available in the MinIO Operator ``values.yaml``, see :ref:`minio-operator-chart-values`.

   For example, you can change the number of replicas for ``operator.replicaCount`` to increase or decrease pod availability in the deployment.
   The chart runs 2 Operator pods that must run on different nodes; a rolling update of the Operator needs one more schedulable node than replicas.
   On a small cluster, set ``operator.replicaCount`` to ``1``.

   For more about customizations, see `Helm Charts <https://helm.sh/docs/topics/charts/>`__.

#. Install the Operator

   Run the ``helm install`` command to install the Operator.
   The following command specifies and creates a dedicated namespace ``minio-operator`` for installation.
   MinIO strongly recommends using a dedicated namespace for the Operator.

   .. code-block:: shell
      :class: copyable

      helm install \
        --namespace minio-operator \
        --create-namespace \
        operator ./operator/helm/operator

   The release name, ``operator`` here, becomes part of the Operator Deployment's selector, which cannot be changed later: upgrade the installation under the same name.

#. Verify the Operator installation

   Check the contents of the specified namespace (``minio-operator``) to ensure all pods and services have started successfully.

   .. code-block:: shell
      :class: copyable

      kubectl get all -n minio-operator

   The response should resemble the following:

   .. code-block:: shell

      NAME                                  READY   STATUS    RESTARTS   AGE
      pod/minio-operator-699f797b8b-th5bk   1/1     Running   0          25h
      pod/minio-operator-699f797b8b-nkrn9   1/1     Running   0          25h

      NAME               TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)             AGE
      service/operator   ClusterIP   10.43.44.204    <none>        4221/TCP            25h
      service/sts        ClusterIP   10.43.70.4      <none>        4223/TCP            25h

      NAME                             READY   UP-TO-DATE   AVAILABLE   AGE
      deployment.apps/minio-operator   2/2     2            2           25h

      NAME                                        DESIRED   CURRENT   READY   AGE
      replicaset.apps/minio-operator-79f7bfc48    2         2         2       123m

   The Operator logs the sidecar image it puts into every Tenant pod; it must be the fork's sidecar of the same release:

   .. code-block:: shell
      :class: copyable

      kubectl -n minio-operator logs deployment/minio-operator | grep 'Sidecar image'

   .. code-block:: text
      :substitutions:

      Sidecar image for tenant pods: ghcr.io/aursu/minio/operator-sidecar:v|operator-version-stable| (from operator release v|operator-version-stable|)

You can now :ref:`deploy a tenant using Helm Charts <deploy-tenant-helm>`.
