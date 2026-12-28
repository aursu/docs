.. _minio-k8s-upgrade-minio-operator:

======================
Upgrade MinIO Operator
======================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

This page describes how to upgrade the MinIO Operator to the release of the ``aursu/operator`` fork, |operator-release|.

.. important::

   The Operator puts its own sidecar into every Tenant pod, so every release changes the Tenant pods.
   What that costs depends on the release you upgrade from:

   - From ``v7.1.1-aursu.8``, the Operator patches the new sidecar image into the running pods, one pod at a time, and restarts no MinIO server for it.
   - From an upstream MinIO Operator, or from a fork release up to ``v7.1.1-aursu.7``, every MinIO server restarts once.
     The restarted servers wait for each other and the Tenant does not accept writes for a while.
     Plan a maintenance window for each Tenant.

   A Tenant that does not set ``spec.image`` runs the Operator's default MinIO image and moves to the new release's default image in the same upgrade.
   From ``v7.1.1-aursu.8``, the Operator patches that image into every pod at once, and only the MinIO and sidecar containers restart; the pods are not deleted.
   For ``v7.1.1-aursu.22`` that is :aursu-git:`RELEASE.2026-12-27T10-15-53Z.aursu.21 <minio/releases/tag/RELEASE.2026-12-27T10-15-53Z.aursu.21>`, a data and availability release: ``api odirect=off`` now turns O_DIRECT off, a force or bucket delete without write quorum answers ``503``, and Console sessions signed in before the upgrade end when their credentials expire.
   For ``v7.1.1-aursu.20`` and ``v7.1.1-aursu.21`` it is :aursu-git:`RELEASE.2026-12-24T09-32-06Z.aursu.20 <minio/releases/tag/RELEASE.2026-12-24T09-32-06Z.aursu.20>`, a security release: request bodies over a handler's limit, anonymous GET and HEAD with ``response-*`` parameters, keys holding ``__XLDIR__`` and access key changes by restricted credentials are refused, and with notification targets each restarted server answers ``503`` to object requests until it has loaded its bucket rules.
   For ``v7.1.1-aursu.17`` to ``v7.1.1-aursu.19`` it is :aursu-git:`RELEASE.2026-12-20T17-23-16Z.aursu.19 <minio/releases/tag/RELEASE.2026-12-20T17-23-16Z.aursu.19>`, a security release: live OpenID sessions keep the policy they were issued with, and replication targets need the same release, with clocks within 15 minutes of the sources'.
   Read "MinIO aursu.21" in the |operator-upgrade-guide| before the upgrade, "MinIO aursu.20" as well if the Tenant runs aursu.19 or earlier, "MinIO aursu.19" if it runs aursu.18 or earlier, and "MinIO aursu.18" if it runs aursu.17 or earlier: with aursu.18, Console users sign in again, and requests a proxy changes after signing may be refused.
   A Tenant that moves to it from a MinIO release older than :aursu-git:`RELEASE.2026-12-11T23-52-10Z.aursu.14 <minio/releases/tag/RELEASE.2026-12-11T23-52-10Z.aursu.14>` needs the steps in :ref:`minio-k8s-upgrade-minio-tenant`.
   Set ``spec.image`` before the upgrade if the Tenant should keep its image.

   A Tenant with KES that does not set ``spec.kes.image`` moves to the release's default KES image: from ``v7.1.1-aursu.15`` the KES fork's ``ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.1``, from ``v7.1.1-aursu.19`` ``ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.2``.
   The Operator replaces the KES pods one at a time and restarts no MinIO server for it.
   KES aursu.2 does not start with a configuration that lists an identity under ``tls.proxy.identities``, sets ``keystore.kes``, or has a policy rule with a ``*`` before its end.
   With one of them the first replaced KES pod restarts with a back-off and the update waits for it, while the other KES pods keep serving.
   Check the Secret that ``spec.kes.kesSecret`` names before the upgrade: "From ``.18`` to ``.19``" and "KES aursu.2" in the |operator-upgrade-guide| describe what changes.

   From ``v7.1.1-aursu.18``, the Operator refuses a Tenant that turns on SFTP without TLS, and the Tenant annotation ``v1.min.io/restarts: statefulset`` has no effect.
   "From ``.17`` to ``.18``" in the |operator-upgrade-guide| lists the commands that find both kinds of Tenant before the upgrade.
   From ``v7.1.1-aursu.20``, a Tenant that mounts the SFTP host key at ``/tmp/certs`` through ``additionalVolumes`` is accepted without TLS again.

   ``v7.1.1-aursu.20`` changes the Tenant CRD: it lists the Pod fields ``fileKeyRef``, ``podCertificate``, ``stopSignal`` and ``restartPolicyRules``, which the API server dropped from a Tenant before.
   ``helm upgrade`` with ``operator.installCRDs: true`` and the Kustomize ``resources/`` apply the new CRD with the Operator; if you manage the CRDs apart from them, apply ``resources/base/crds/minio.min.io_tenants.yaml`` of the release.
   A Tenant whose manifest sets one of these fields keeps it once it is applied again, and its pods are then replaced one at a time.
   "From ``.19`` to ``.20``" in the |operator-upgrade-guide| describes the release.

   ``v7.1.1-aursu.21`` keeps the CRDs and the default images of ``v7.1.1-aursu.20``.
   Its sidecar exits on ``SIGTERM`` with status 0, so a deleted MinIO pod no longer ends in phase ``Failed``, and the Operator's ``--hosts-template`` flag, which no release could run with, is removed.
   "From ``.20`` to ``.21``" in the |operator-upgrade-guide| describes the release.

   ``v7.1.1-aursu.22`` keeps the code, the CRDs and the default KES image of ``v7.1.1-aursu.21``; its default MinIO image is aursu.21.
   "From ``.21`` to ``.22``" in the |operator-upgrade-guide| describes the release.

   To replace an upstream MinIO Operator (v6.0.x, v7.0.x, v7.1.x), or to upgrade from an earlier release of the fork, follow the fork's |operator-upgrade-guide|: the audit before the upgrade, the order of the steps that replaces each pod only once, the checks after it, and what to do when it goes wrong.
   The steps below are the upgrade commands for each installation method.

The fork's guide does not cover upstream Operators older than v6.0.x.
:ref:`minio-k8s-upgrade-minio-operator-to-5.0.15` and the pages it links describe upstream's own upgrade path to Operator 5.0.15.

.. important::

   ``v7.1.1-aursu.9`` adds ``watch`` on ``controllerrevisions`` to the Operator's ``ClusterRole``.
   ``helm upgrade`` and the Kustomize ``resources/`` update the ``ClusterRole`` with the Operator.
   If you manage the Operator's RBAC apart from them, for example as a ``ClusterRole`` of your own in a GitOps repository, add ``watch`` to the ``apps`` ``controllerrevisions`` rule before the upgrade.


.. admonition:: Operator 6.0.0 Deprecates the Operator Console

   Starting with Operator 6.0.0, the MinIO Operator Console is deprecated and removed.

   You can continue to manage and deploy MinIO Tenants using standard Kubernetes approaches such as Kustomize or Helm.

.. _minio-k8s-upgrade-minio-operator-procedure:

Upgrade MinIO Operator to |operator-version-stable|
---------------------------------------------------

.. important::

   Operator 6.0.0 deprecates the MinIO Operator Console and removes the related resources from the MinIO Operator CRD.
   This includes removal of Operator Console resources such as services and pods.

   Use either Kustomization or Helm for managing Tenants moving forward.

.. tab-set::

   .. tab-item:: Upgrade using Kustomize

      The following procedure upgrades the MinIO Operator using Kustomize.

      If you installed the Operator using :ref:`Helm <minio-k8s-deploy-operator-helm>`, use the :guilabel:`Upgrade using Helm` instructions instead.

      .. container:: procedure

         #. *(Optional)* Update each MinIO Tenant to the latest stable MinIO Version.

            Upgrading MinIO regularly ensures your Tenants have the latest features and performance improvements.
            Test upgrades in a lower environment such as a Dev or QA Tenant, before applying to your production Tenants.
            See :ref:`minio-k8s-upgrade-minio-tenant` for a procedure on upgrading MinIO Tenants.

         #. Verify the existing Operator installation.
            Use ``kubectl get all -n minio-operator`` to verify the health and status of all Operator pods and services.

            If you installed the Operator to a custom namespace, specify that namespace as ``-n <NAMESPACE>``.

            You can verify the currently installed Operator version by retrieving the object specification for an operator pod in the namespace.
            The following example uses the ``jq`` tool to filter the necessary information from ``kubectl``:

            .. code-block:: shell
               :class: copyable

               kubectl get pod -l 'name=minio-operator' -n minio-operator -o json | jq '.items[0].spec.containers'

            The output resembles the following:

            .. code-block:: json
               :emphasize-lines: 8-10
               :substitutions:

               {
                  "env": [
                     {
                        "name": "CLUSTER_DOMAIN",
                        "value": "cluster.local"
                     }
                  ],
                  "image": "minio/operator:v7.1.1",
                  "imagePullPolicy": "IfNotPresent",
                  "name": "minio-operator"
               }

            If your local host does not have the ``jq`` utility installed, you can run the first part of the command and locate the ``spec.containers`` section of the output.

         #. Upgrade Operator with Kustomize

            The following command upgrades Operator to version |operator-version-stable|:

            .. code-block:: shell
               :class: copyable
               :substitutions:

               kubectl apply --server-side -k 'github.com/aursu/operator/resources?ref=v|operator-version-stable|'

            The fork's ``resources/`` keeps upstream's names (namespace ``minio-operator``, Deployment ``minio-operator``).
            Server-side apply is recommended for the CRDs: the ``Tenant`` CRD is close to the size limit of the ``last-applied-configuration`` annotation that client-side apply writes.
            Apply the CRDs over the existing ones; never delete them first, as deleting a CRD deletes every Tenant.

            ``v7.1.1-aursu.9`` removes the Service ``operator``, which led to port 4221 of earlier releases.
            Kustomize does not delete it. When upgrading from ``v7.1.1-aursu.8`` or earlier, delete it:

            .. code-block:: shell
               :class: copyable

               kubectl -n minio-operator delete service operator --ignore-not-found

         #. Validate the Operator upgrade

            The ``kubectl`` command used previously shows the new image, |operator-image|:

            .. code-block:: shell
               :class: copyable

               kubectl get pod -l 'name=minio-operator' -n minio-operator -o json | jq '.items[0].spec.containers'

            The Operator logs the sidecar image it puts into every Tenant pod; it must be the fork's sidecar of the same release:

            .. code-block:: shell
               :class: copyable

               kubectl -n minio-operator logs deployment/minio-operator | grep 'Sidecar image'

            .. code-block:: text
               :substitutions:

               Sidecar image for tenant pods: ghcr.io/aursu/minio/operator-sidecar:v|operator-version-stable| (from operator release v|operator-version-stable|)

   .. tab-item:: Upgrade using Helm

      The following procedure upgrades an existing MinIO Operator Installation using Helm.

      If you installed the Operator using Kustomize, use the :guilabel:`Upgrade using Kustomize` instructions instead.

      .. container:: procedure

         #. *(Optional)* Update each MinIO Tenant to the latest stable MinIO Version.

            Upgrading MinIO regularly ensures your Tenants have the latest features and performance improvements.
            Test upgrades in a lower environment such as a Dev or QA Tenant, before applying to your production Tenants.
            See :ref:`minio-k8s-upgrade-minio-tenant` for a procedure on upgrading MinIO Tenants.

         #. Verify the existing Operator installation.

            Use ``kubectl get all -n minio-operator`` to verify the health and status of all Operator pods and services.

            If you installed the Operator to a custom namespace, specify that namespace as ``-n <NAMESPACE>``.

            Use the ``helm list`` command to view the installed charts in the namespace:

            .. code-block:: shell
               :class: copyable

               helm list -n minio-operator

            The result should resemble the following:

            .. code-block:: shell
               :class: copyable

               NAME            NAMESPACE       REVISION        UPDATED                                 STATUS          CHART           APP VERSION
               operator        minio-operator  1               2023-11-01 15:49:54.539724775 -0400 EDT deployed        operator-7.1.1-aursu.16 v7.1.1-aursu.16

         #. Download the Helm charts

            The fork does not publish its charts to a Helm repository.
            Clone the ``aursu/operator`` repository at the release tag:

            .. code-block:: shell
               :class: copyable
               :substitutions:

               git clone --depth 1 --branch v|operator-version-stable| https://github.com/aursu/operator

         #. Run ``helm upgrade``

            Upgrade the installation with the fork's chart and your own values:

            .. code-block:: shell
               :class: copyable

               helm upgrade -n minio-operator \
               operator ./operator/helm/operator -f values.yaml

            Pass your own values rather than ``--reuse-values``, and check that they set neither ``operator.image`` nor ``operator.sidecarImage`` to an upstream image.
            ``helm upgrade`` also updates the CRDs, which the chart renders.

            If you installed the MinIO Operator to a different namespace, specify that in the ``-n`` argument.

            If you used a different installation name from ``operator``, replace the value above with the installation name.

            The command results should return success with a bump in the ``REVISION`` value.

         #. Validate the Operator upgrade

            The Operator logs the sidecar image it puts into every Tenant pod; it must be the fork's sidecar of the same release:

            .. code-block:: shell
               :class: copyable

               kubectl -n minio-operator logs deployment/minio-operator | grep 'Sidecar image'

            .. code-block:: text
               :substitutions:

               Sidecar image for tenant pods: ghcr.io/aursu/minio/operator-sidecar:v|operator-version-stable| (from operator release v|operator-version-stable|)
