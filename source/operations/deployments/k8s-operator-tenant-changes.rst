.. _minio-k8s-operator-tenant-changes:

=======================================
How the Operator Applies Tenant Changes
=======================================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

This page describes how the MinIO Operator of the ``aursu/operator`` fork, ``v``\ |operator-version-stable|, brings a change of a Tenant to the Tenant's pods: which pods restart, in which order, what clients notice, and how to follow the change in the Tenant status.

The fork's Operator restarts the MinIO servers itself instead of leaving it to the StatefulSet.
If you come from an upstream MinIO Operator, expect a different order of restarts, new fields in the Tenant status, and changes of Secrets that wait for your confirmation.
For the steps of each change, see :ref:`minio-k8s-change-minio-tenant`.
When a change does not reach the pods, see :ref:`minio-k8s-troubleshoot-tenant-changes`.
The annotations, status fields, and events are listed in :ref:`minio-operator-annotations-status-events`.

.. _minio-k8s-operator-tenant-changes-startup:

MinIO Servers Start Together
----------------------------

A MinIO server that starts compares its binary and its configuration with the other servers of the Tenant, all pools together.
The configuration includes the server command line and every ``MINIO_*`` environment variable except the root credentials and a few others.
The server goes on only when at least half of the other servers run the same binary and configuration.

A change of the MinIO image or of the configuration therefore cannot roll one server at a time.
The first restarted servers wait until enough other servers restart with the same change, and in the meantime the Tenant has no write quorum.
On a Tenant of 14 servers, such a roll refused writes for more than two minutes.
MinIO's own guidance for an upgrade is the same: restart all servers at once.

A change that MinIO does not compare between servers, such as resources or probes, can restart one server at a time without a loss of quorum.

The Operator follows this rule.
The pool StatefulSets use ``updateStrategy: OnDelete``: a StatefulSet creates a missing pod from its latest pod template, but never replaces a running pod.
The Operator compares each pod with its pool's latest template and restarts the pod in the way the difference needs.

A pod that restarts for any other reason, such as a node reboot or an eviction, comes back from the same template as the other servers and rejoins them within seconds.

.. _minio-k8s-operator-tenant-changes-classes:

What Restarts for Each Change
-----------------------------

The following table lists the changes the Operator distinguishes, from the lightest to the heaviest.
The name in parentheses is the class that ``status.restart.class`` shows for the change.

.. list-table::
   :header-rows: 1
   :widths: 20 35 25 20

   * - What changes
     - What the Operator does
     - Cost to clients
     - Duration

   * - Pod labels or annotations, for example ``spec.poolsMetadata`` (``Metadata``)
     - Patches the labels and annotations on the running pods.
       Nothing restarts.
     - None.
     - A few seconds.

   * - The sidecar image only, for example after an Operator upgrade (``Sidecar``)
     - Pulls the new image on every node that runs a pod of the Tenant.
       Then patches the image into the running pods, one pod at a time.
       Only the sidecar container restarts; the MinIO server keeps running.
     - None measured.
       A pod is not Ready while its sidecar restarts, so the Kubernetes Service leaves it out for that time, one pod at a time.
     - About 2 seconds per pod after the pull.

   * - Any other field of the pod template, for example resources, probes, affinity, tolerations, or volumes (``Template``)
     - Deletes one pod first, as a canary, then the other pods one at a time.
       The next pod goes only when every pod is Ready and every server sees all of its drives.
     - One server is away at a time and the Tenant keeps its write quorum.
       Requests that reach the restarting server fail: about 7 to 10 requests per pod at 5 requests per second.
     - 20 to 40 seconds per pod.

   * - The MinIO image (``spec.image``), alone or with the sidecar image (``ServersImage``)
     - Pulls the new image on every node that runs a pod of the Tenant and checks the configuration with the new binary.
       Then patches the image into every pod at once.
       Only the ``minio`` container, and the sidecar if its image changes, restarts.
       The pods and their volumes stay.
     - Failed requests during 1.4 to 2.7 seconds.
     - About 15 seconds, including a pull of a few seconds.

   * - The configuration (``Servers``): ``spec.env``, a pool added or removed, domains, KES, the configuration Secret or a Secret that ``spec.env[].valueFrom`` refers to, or the MinIO image together with another field of the pod template
     - Checks the configuration with the new binary.
       Then deletes every pod at once, and the StatefulSets create them again.
     - No write quorum for 3 to 4 seconds.
     - About 20 seconds.

The costs and durations were measured on a single-node test cluster with 4 to 8 servers of 2 drives each and a few requests per second.
On your cluster they depend on the image pull, the number of servers and drives, and how long a server takes to start.

When one change touches several rows of the table, the pods get it in the way the heaviest row needs.
For example, a new MinIO image together with a new resource request deletes every pod at once.

The Operator patches the image into a running pod only when Kubernetes accepts the update.
A pod whose images an admission webhook rewrote when the pod was created, or whose update Kubernetes refuses, is deleted instead, with the event ``RestartPatchFallback``.
A patch in place does not run the init container again, and the pod keeps the configuration it started with, which is the configuration of its revision.

"All pods at once" holds for pools with ``spec.podManagementPolicy: Parallel``.
With ``OrderedReady``, the StatefulSet creates the deleted pods one at a time and the Tenant waits longer for its quorum.

.. _minio-k8s-operator-tenant-changes-stages:

The Stages of a Restart
-----------------------

The Operator records each change of the pod templates in ``status.restart`` of the Tenant and takes it through the following stages.
Until the Operator writes the new pod templates, nothing changes in the running Tenant.

.. container:: procedure

   #. Preconditions

      A restart waits while one of the following holds.
      The phase is ``Blocked``, ``status.restart.blockedBy`` names the preconditions, and the event ``RestartBlocked`` describes them.
      The Operator checks them again every 30 seconds.

      .. list-table::
         :header-rows: 1
         :widths: 30 70

         * - Precondition
           - Holds the restart while

         * - ``TenantNotHealthy``
           - The Tenant health is not green.

             A change of the MinIO image or of the configuration does not wait for health when the Tenant is red, because a red Tenant serves nothing and the change may be its fix.
             Such a change also does not wait when a pod cannot start, or when a pool is being added: in both cases the Tenant cannot become healthy before its servers restart.

         * - ``KESNotReady``
           - The KES StatefulSet of the Tenant is not updated and Ready.
             A MinIO server stops at start-up when its KMS does not answer.

         * - ``OrderedReadyWithProbe``
           - The change is a change of the MinIO image or of the configuration, a pool is ``OrderedReady``, and the MinIO container has a readiness or startup probe.
             After all pods restart, the first pod would wait for the others to become Ready, and the StatefulSet would not create the others before the first one is Ready.
             Move the Tenant to ``spec.podManagementPolicy: Parallel``.

      Once the Operator starts to restart pods, it does not check the preconditions again: the restart itself makes the Tenant unhealthy for a while.

   #. Dry run

      The Operator creates one pod from each new pool template as a dry run.
      Pod Security admission, ResourceQuotas, and admission webhooks see the pod as they would see a real one.

      If one of them refuses the pod, the phase is ``Failed`` with the event ``RestartValidationFailed``, and nothing restarts.
      A ResourceQuota without room for one more pod does not stop a restart that keeps the priority class of the pods and keeps or lowers each of their requests and limits.

   #. Pre-pull

      For a change of the MinIO image or of the sidecar image, the phase is ``PrePulling``.
      The Operator runs one short-lived pod with the new image on every node that runs a pod of the Tenant, so that the restart does not wait for the image.
      Each of these pods asks for 100m of CPU and 128Mi of memory per image it pulls.

      If Kubernetes refuses these pods, for example for lack of room in a ResourceQuota, the phase is ``Failed`` with the event ``RestartPrePullRefused``.
      The Operator removes the pods when the pull is done, and when the Tenant changes again.

   #. Configuration check

      For a change of the MinIO image or of the configuration, the phase is ``Validating``.
      The Operator runs one short-lived pod per pool, ``<pool StatefulSet>-config-check``, from the new pod template.
      The pod runs ``minio server --check-config`` with the new binary: the server reads its configuration and arguments as a real start does, and starts no server.
      The check takes a few seconds.

      - If MinIO accepts the configuration, the restart goes on.
      - If MinIO refuses the configuration, the phase is ``Failed`` with the event ``RestartConfigurationInvalid``, and nothing restarts.
        The message names the refused settings, never their values, for example ``api: MINIO_API_REQUESTS_MAX (ignored)``.
        Fix the Tenant or the configuration Secret: the Operator checks the next change again.
      - If the check gives no answer, because its pod does not start, the check fails, or it takes more than 120 seconds, the phase is ``Failed`` with the event ``RestartConfigurationCheckFailed``.
        The Operator tries again every minute.
      - If the MinIO image has no ``--check-config``, the restart goes on unchecked, with the warning event ``RestartConfigurationNotChecked``.

      The check pod mounts what the pod template mounts, but its drives are empty directories.
      A key or certificate that the configuration reads from a drive is missing there, and MinIO refuses a configuration that is valid.
      Keep such files in a Secret.

   #. Applying

      The Operator writes the new pod templates to the pool StatefulSets, with the event ``RestartStarted``, and the phase is ``Applying``.
      It then restarts the pods as the :ref:`table above <minio-k8s-operator-tenant-changes-classes>` describes.
      ``status.restart.podsUpdated`` counts the pods that run the new template; a pod patched in place counts once its new containers run.

   #. Done

      Every pod runs the new template.
      The phase is ``Done``, with the event ``RestartDone``.

.. _minio-k8s-operator-tenant-changes-status:

Follow a Change
---------------

Use the following command to show where a restart stands:

.. code-block:: shell
   :class: copyable

   kubectl get tenant TENANT_NAME -n TENANT_NAMESPACE -o jsonpath='{.status.restart}'

- Replace ``TENANT_NAME`` with the name of the Tenant.
- Replace ``TENANT_NAMESPACE`` with the namespace of the Tenant.

.. list-table::
   :header-rows: 1
   :widths: 25 75

   * - Field
     - Description

   * - ``target``
     - A hash of the desired pod templates of all pools.
       Every change of a pod template gives a new target.

   * - ``class``
     - How the pods get the change: ``Metadata``, ``Sidecar``, ``Template``, ``ServersImage``, or ``Servers``.
       ``None`` means that no pod needs a restart, as after a restart is done.

   * - ``phase``
     - ``Blocked``, ``PrePulling``, ``Validating``, ``Applying``, ``Failed``, or ``Done``.

   * - ``podsUpdated``, ``podsTotal``
     - The pods that run the target, and all pods of the Tenant.

   * - ``blockedBy``
     - The preconditions that hold the restart back.

   * - ``message``
     - Why the restart waits or failed.
       The message names fields and settings, never their values.

   * - ``startedAt``
     - When the Operator recorded the target.

While servers restart, the Tenant's ``status.currentState`` is ``Restarting MinIO Pods``.
For a change of the sidecar image or of pod metadata, it is ``Updating MinIO Pods``.
The Tenant health is yellow or red during a restart, and green again within seconds of the servers.

The Operator records each step as an event of the Tenant.
The event reasons start with ``Restart``:

.. code-block:: shell
   :class: copyable

   kubectl get events -n TENANT_NAMESPACE --field-selector involvedObject.kind=Tenant,involvedObject.name=TENANT_NAME

.. _minio-k8s-operator-tenant-changes-secrets:

Changes of Secrets
------------------

The Operator renders the ``config.env`` file of the MinIO servers itself.
It combines the Tenant, the configuration Secret (``spec.configuration``), and the Secrets that ``spec.env[].valueFrom`` refers to, and writes the result into an immutable Secret ``<tenant>-config-<hash>`` in the Tenant namespace.
Every server of a revision runs exactly the same configuration, and a pod that restarts gets that configuration again, whatever the sources hold by then.

- A change of the Tenant, such as ``spec.env``, a pool, or a new ``valueFrom`` reference, applies at once: every server restarts with it.
- A change inside a Secret, such as a rotation by External Secrets, does not apply by itself.
  The Operator renders the new configuration and shows its hash in ``status.configuration.pending``.
  Nothing restarts until you set the Tenant annotation ``v1.min.io/apply-configuration`` to that hash:

  .. code-block:: shell
     :class: copyable

     kubectl get tenant TENANT_NAME -n TENANT_NAMESPACE -o jsonpath='{.status.configuration.pending}'
     kubectl annotate --overwrite tenant TENANT_NAME -n TENANT_NAMESPACE v1.min.io/apply-configuration=PENDING_HASH

  Every server then restarts at once with the new configuration.
  A hash that is not the pending one applies nothing, so a change made after you looked is never applied by mistake.

This way a rotation of a credential never restarts every server of a Tenant at a time you did not choose.

.. _minio-k8s-operator-tenant-changes-statefulset:

Keep the StatefulSet Rolling Update
-----------------------------------

The Tenant annotation ``v1.min.io/restarts: statefulset`` turns the restarts by the Operator off for that Tenant.
The pool StatefulSets then use ``updateStrategy: RollingUpdate``, and the StatefulSet replaces the pods one at a time for every change of the pod template.
This includes a change of the MinIO image or of the configuration, with the loss of write quorum that :ref:`MinIO Servers Start Together <minio-k8s-operator-tenant-changes-startup>` describes.
Unlike the upstream Operator, the fork's Operator does not update the MinIO binary inside the running servers first.

A change of a Secret still waits for the ``v1.min.io/apply-configuration`` annotation.

Remove the annotation to return the Tenant to the restarts by the Operator.
Neither change of the annotation restarts a pod.
