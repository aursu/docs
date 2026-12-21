.. _minio-k8s-change-minio-tenant:

=============================
Change a Running MinIO Tenant
=============================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

This page describes, step by step, the common changes of a running Tenant with the MinIO Operator of the ``aursu/operator`` fork, |operator-release|: the MinIO image, the environment, a rotated Secret, a pool added or removed, resources and probes, the pod management policy, and pod disruption budgets.

Each procedure says which pods restart and what clients notice.
:ref:`minio-k8s-operator-tenant-changes` explains why the Operator restarts the pods the way it does.

.. _minio-k8s-change-minio-tenant-apply:

Apply a Change
--------------

Each procedure names the fields of the Tenant object to change.
Change them the way you manage the Tenant:

.. tab-set::

   .. tab-item:: Kustomize
      :sync: kustomize

      Edit the Tenant in your Kustomization files and apply them:

      .. code-block:: shell
         :class: copyable

         kubectl apply -k ~/kustomization/TENANT-NAME/

      Modify the path to the Kustomization directory to match your local configuration.

   .. tab-item:: Helm
      :sync: helm

      Edit your ``values.yaml`` and upgrade the Tenant with the chart:

      .. code-block:: shell
         :class: copyable

         helm upgrade RELEASE-NAME ./operator/helm/tenant -f values.yaml -n TENANT-NAMESPACE

      Replace ``RELEASE-NAME`` with the Helm release name of the Tenant (``helm list -n TENANT-NAMESPACE``); it can differ from the Tenant name.

      The command above assumes the Tenant chart of the ``aursu/operator`` repository, cloned at the release tag of the installed Operator (see :ref:`deploy-tenant-helm`).

      The chart sets the Tenant fields from the following values:

      .. list-table::
         :header-rows: 1
         :widths: 40 60

         * - Tenant field
           - Chart value

         * - ``spec.image``
           - ``tenant.image.repository`` and ``tenant.image.tag``

         * - ``spec.env``
           - ``tenant.env``

         * - ``spec.pools``
           - ``tenant.pools``

         * - ``spec.podManagementPolicy``
           - ``tenant.podManagementPolicy``

If Argo CD or another GitOps tool applies the Tenant, make the change in Git.

After each change, follow the restart until its phase is ``Done``:

.. code-block:: shell
   :class: copyable

   kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE \
     -o jsonpath='{.status.restart.phase} {.status.restart.class} {.status.restart.podsUpdated}/{.status.restart.podsTotal} {.status.restart.message}{"\n"}'

Replace ``TENANT-NAME`` and ``TENANT-NAMESPACE`` with the name and namespace of the Tenant, respectively.
If the phase is ``Blocked`` or ``Failed``, the message and the Tenant events say why.
See :ref:`minio-k8s-operator-tenant-changes-stages` and :ref:`minio-k8s-troubleshoot-tenant-changes`.

.. _minio-k8s-change-minio-tenant-image:

Change the MinIO Image
----------------------

#. Read the release notes of the new MinIO release.

   Some releases need steps of their own, see :ref:`minio-k8s-upgrade-minio-tenant`.

#. Set ``spec.image`` to the new image, for example ``ghcr.io/aursu/minio:``\ |minio-latest|.

   A Tenant that does not set ``spec.image`` runs the default image of the installed Operator, and moves to a new default image when you upgrade the Operator.
   Set ``spec.image`` if the Tenant should keep its image.

#. Follow the restart.

   The Operator pulls the image on every node that runs a pod of the Tenant (phase ``PrePulling``), and the new MinIO binary checks the configuration (phase ``Validating``).
   The Operator then patches the image into every pod at once.
   Only the ``minio`` containers restart, and requests fail for a few seconds.

   If the new binary refuses the configuration, the phase is ``Failed`` and nothing restarts.
   Fix the setting that the message names: the Operator checks the next change again.

To roll back, set the previous image again.
The rollback goes the same way.

.. _minio-k8s-change-minio-tenant-env:

Change the Environment
----------------------

The environment of the MinIO servers comes from ``spec.env`` and from the configuration Secret that ``spec.configuration`` names.

#. Add, change, or remove the variables in ``spec.env``.

   For a value from a Secret, use ``valueFrom.secretKeyRef``:

   .. code-block:: yaml

      spec:
        env:
          - name: MINIO_API_REQUESTS_MAX
            value: "1000"
          - name: MINIO_IDENTITY_OPENID_CLIENT_SECRET
            valueFrom:
              secretKeyRef:
                name: minio-openid
                key: client-secret

#. Follow the restart.

   MinIO checks the new configuration first (phase ``Validating``).
   The Operator then deletes every pod at once, and the Tenant has no write quorum for a few seconds.

   If MinIO refuses the configuration, the phase is ``Failed``, nothing restarts, and the message names the settings, for example ``api: MINIO_API_REQUESTS_MAX (ignored)``.
   Correct the Tenant: the Operator checks the next change again.

A change of ``spec.env`` restarts every server at once.
Group the variables you change into one change of the Tenant.

.. _minio-k8s-change-minio-tenant-secret:

Rotate a Secret
---------------

A change inside a Secret does not restart the servers by itself.
This applies to the configuration Secret (``spec.configuration``) and to every Secret that ``spec.env[].valueFrom`` refers to, for example a credential that External Secrets rotates.
You choose when every server restarts with the new values.

#. Change the Secret.

#. Wait for the Operator to report the new configuration as pending.

   About 10 seconds after the change, the Operator renders the new configuration and shows its hash.
   Nothing restarts:

   .. code-block:: shell
      :class: copyable

      kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE -o jsonpath='{.status.configuration}{"\n"}'

   The output resembles the following:

   .. code-block:: shell

      {"applied":"71bc008e64811de8","pending":"5b04d8f1cfa4cba4","pendingSince":"2026-12-12T10:15:03Z"}

#. Set the Tenant annotation ``v1.min.io/apply-configuration`` to the pending hash:

   .. code-block:: shell
      :class: copyable

      kubectl annotate --overwrite tenant TENANT-NAME -n TENANT-NAMESPACE v1.min.io/apply-configuration=5b04d8f1cfa4cba4

   With Argo CD or another GitOps tool, set the annotation on the Tenant in Git.

   MinIO checks the new configuration, and the Operator restarts every server at once with it.
   A hash that is not the pending one applies nothing, so a change made after you looked is never applied by mistake.

The Operator talks to the servers with the root credentials they run, so a rotated root password does not lock it out while the change waits.

A change of the Tenant made while a Secret change waits applies at once, with the Secret values that are already applied.
The Secret change keeps waiting, under a new hash.

A Secret change that gives no usable configuration, such as a removed root password, a deleted key, or a deleted configuration Secret, applies nothing.
The Operator reports it in ``status.configuration.message`` and with the event ``ConfigurationInvalid``.
The servers keep running with the applied configuration, and a pod that restarts gets that configuration again.

.. _minio-k8s-change-minio-tenant-add-pool:

Add a Pool
----------

.. include:: /includes/common-installation.rst
   :start-after: start-pool-order-must-not-change
   :end-before: end-pool-order-must-not-change

#. Check that the cluster has room for the new pool.

   The new servers need schedulable worker nodes and persistent volumes, as for :ref:`minio-k8s-expand-minio-tenant`.
   If the Tenant namespace has a ResourceQuota, it must have room for every pod of the new pool.
   Otherwise the Operator refuses the change before any server restarts (phase ``Failed``, event ``RestartValidationFailed``).

#. Add the pool at the end of ``spec.pools``.

#. Follow the restart.

   The Operator creates the StatefulSet of the new pool (event ``PoolCreated``).
   Its servers wait for the others.
   The servers of the existing pools then restart once, at once, with the new pool in their arguments, and the Tenant has no write quorum for several seconds.
   The event ``PoolInitialized`` says that every server restarted with the new pool.

A pool that was added and never initialized, because its restart is blocked, refused, or not started yet, holds no data.
You can take it out of ``spec.pools`` again without a decommission.

.. _minio-k8s-change-minio-tenant-remove-pool:

Remove a Pool
-------------

Remove a pool in two steps: first move its data to the other pools, then take the pool out of the Tenant.

#. Start the decommission of the pool.

   List the pools of the Tenant with :mc-cmd:`mc admin decommission status`, then start the decommission with the pool exactly as the list shows it:

   .. code-block:: shell
      :class: copyable

      mc admin decommission status ALIAS
      mc admin decommission start ALIAS/ POOL

   See :ref:`minio-decommissioning` for what a decommission does and how to follow it.

#. Wait until :mc-cmd:`mc admin decommission status` reports the decommission of the pool as complete.

#. Remove the pool from ``spec.pools``.

   Keep the ``name`` of every remaining pool as it is.

#. Follow the restart.

   The servers of the remaining pools restart once, at once, without the pool.
   The Operator then deletes the StatefulSet of the removed pool (event ``PoolRemoved``).

The persistent volumes of the removed pool stay, as for any StatefulSet.
Delete their PersistentVolumeClaims when you no longer need the data on them.

.. _minio-k8s-change-minio-tenant-template:

Change Resources, Probes, or Scheduling
---------------------------------------

Fields of the pod template that MinIO does not compare between servers restart one server at a time.
These include the resources of a pool, probes, affinity, tolerations, node selectors, and the security context.

#. Change the fields in the Tenant.

#. Follow the restart.

   The Operator first replaces one pod as a canary.
   If that pod cannot start, for example because its new requests do not fit on its node, the restart goes no further and the other servers keep running.
   The Operator then replaces the other pods one at a time, each after every pod is Ready and every server sees all of its drives.

   Each pod takes about half a minute, and requests that reach the restarting server fail.

.. important::

   Keep ``spec.readiness`` empty, the default, and do not probe ``/minio/health/cluster``.
   A server that starts with a new image or configuration is not healthy until half of the other servers run the same.
   On a Tenant with ``spec.podManagementPolicy: OrderedReady``, a readiness or startup probe on the MinIO container makes the Operator hold every change of the image or the configuration (phase ``Blocked``, ``OrderedReadyWithProbe``).
   See :ref:`minio-k8s-change-minio-tenant-parallel`.

A change of the MinIO image together with one of these fields restarts every server at once, and the pods are deleted instead of patched.
Make the two changes one after the other: the Operator then patches the image into the running pods, and restarts the servers one at a time for the other fields.

.. _minio-k8s-change-minio-tenant-parallel:

Move a Tenant to Parallel
-------------------------

The Operator creates the pool StatefulSets with ``podManagementPolicy: Parallel`` unless the Tenant sets ``spec.podManagementPolicy: OrderedReady``.
With ``OrderedReady``, a restart of every server takes longer, and with a readiness or startup probe the Operator holds it (``OrderedReadyWithProbe``).

#. Set ``spec.podManagementPolicy`` to ``Parallel``:

   .. code-block:: shell
      :class: copyable

      kubectl patch tenant TENANT-NAME -n TENANT-NAMESPACE --type=merge -p '{"spec":{"podManagementPolicy":"Parallel"}}'

   With Kustomize, Helm, or a GitOps tool, make the same change in your files.

#. Check the policy of the pool StatefulSets:

   .. code-block:: shell
      :class: copyable

      kubectl get statefulsets -n TENANT-NAMESPACE -l v1.min.io/tenant=TENANT-NAME \
        -o jsonpath='{range .items[*]}{.metadata.name} {.spec.podManagementPolicy}{"\n"}{end}'

A StatefulSet cannot change its policy in place.
The Operator deletes the StatefulSet of each pool and leaves its pods running, then creates the StatefulSet again with the new policy (event ``StatefulSetRecreated``).
The new StatefulSet takes over the running pods, and nothing restarts.
A restart that waited for ``OrderedReadyWithProbe`` then goes on by itself.

If the Operator cannot re-create a StatefulSet without a restart, the warning event ``StatefulSetNotRecreated`` says why, and the StatefulSet keeps its policy.

.. _minio-k8s-change-minio-tenant-pdb:

Pod Disruption Budgets
----------------------

The Operator can keep one PodDisruptionBudget per pool, ``TENANT-NAME-POOL-NAME``.
The budget lets voluntary evictions, such as ``kubectl drain`` or a node upgrade, take one server of the pool at a time, and never more than the erasure sets of the pool can lose.

The budgets are off by default.
While they are off, the Operator creates, changes, and deletes no budget.

Turn the budgets on for every Tenant in the Operator's environment.
With the Operator chart, add the variable to ``operator.env``, keeping the entries the list already has:

.. code-block:: yaml

   operator:
     env:
       - name: OPERATOR_STS_ENABLED
         value: "on"
       - name: OPERATOR_POOL_DISRUPTION_BUDGETS
         value: "on"

To turn them on or off for one Tenant, set an annotation on the Tenant:

.. list-table::
   :header-rows: 1
   :widths: 40 60

   * - Annotation
     - Effect

   * - ``v1.min.io/pdb: enabled``
     - Budgets for the pools of this Tenant, also when the Operator's variable is off.

   * - ``v1.min.io/pdb: disabled``
     - No budgets for this Tenant.
       The Operator deletes every budget the Tenant owns, including the ones an upstream Operator v6 created.

   * - ``v1.min.io/pdb-max-unavailable: "N"``
     - Allows ``N`` servers of a pool at a time, capped by what the erasure sets of the pool can lose.
       In practice, about half of that: a server that is away counts twice, as a pod that is not Ready and by its offline drives.

To stop the budgets of a Tenant, set ``v1.min.io/pdb: disabled``.
Removing the variable or the annotation leaves the budgets as the Operator last wrote them, because the Operator then touches no budget.
The Operator applies a change of these annotations at its next health check of the Tenant.

While the budgets are on:

- Drives that are offline or healing use up part of what an erasure set can lose, and the budget shrinks by them, down to ``maxUnavailable: 0``.
  A drain then waits, also the drain of the node with the failed drive.
  To drain such a node, set ``v1.min.io/pdb: disabled`` for the time of the work, or delete the pod of that node by hand once the node is cordoned.
- The Operator sees a failed drive at its next health check of the Tenant: every 5 minutes while the Tenant is green.
- A pool whose erasure sets cannot lose a single server gets no budget, with a warning in the Operator log.
- The Operator takes over the budgets that an upstream Operator v6 created with the same names, and replaces their ``minAvailable`` with ``maxUnavailable``.
- If a budget of your own covers the pods of a pool, the Operator keeps none for that pool, because two budgets over one pod make every eviction of it fail.
  Remove yours to use the Operator's.
- Objects written with the reduced redundancy storage class, or before a higher standard parity was set, have less parity than the budget assumes, and the budget does not protect them.
