.. _minio-operator-annotations-status-events:

==============================================
MinIO Operator Annotations, Status, and Events
==============================================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page lists the Tenant annotations, the Tenant status fields, and the events of the MinIO Operator of the ``aursu/operator`` fork, |operator-release|, that the upstream MinIO Operator does not have.

:ref:`minio-k8s-operator-tenant-changes` explains how the Operator uses them, :ref:`minio-k8s-change-minio-tenant` describes the procedures, and :ref:`minio-k8s-troubleshoot-tenant-changes` describes what to do when a change does not reach the pods.
The Operator's environment variables are in :ref:`minio-operator-envvars`.

.. _minio-operator-annotations:

Tenant Annotations
------------------

The Operator reads the following annotations on a Tenant object.

.. list-table::
   :header-rows: 1
   :widths: 30 20 50

   * - Annotation
     - Values
     - Effect

   * - ``v1.min.io/restarts``
     - ``statefulset``
     - No effect from Operator ``v7.1.1-aursu.18``: the Operator restarts the pods itself and emits ``RestartsAnnotationIgnored``.
       Up to ``v7.1.1-aursu.17``, the StatefulSets replaced the pods one at a time with ``updateStrategy: RollingUpdate``.
       See :ref:`minio-k8s-operator-tenant-changes-statefulset`.

   * - ``v1.min.io/apply-configuration``
     - A configuration hash
     - Applies the configuration that a change of a Secret gives, when the value equals ``status.configuration.pending``.
       Any other value applies nothing.
       See :ref:`minio-k8s-change-minio-tenant-secret`.

   * - ``v1.min.io/pdb``
     - ``enabled``, ``disabled``
     - ``enabled`` turns the pod disruption budgets on for the Tenant, also when :envvar:`OPERATOR_POOL_DISRUPTION_BUDGETS` is off.
       ``disabled`` turns them off and deletes every budget the Tenant owns.
       The Operator logs and ignores any other value.
       See :ref:`minio-k8s-change-minio-tenant-pdb`.

   * - ``v1.min.io/pdb-max-unavailable``
     - A number
     - The servers of a pool that its budget lets go at a time, capped by what the erasure sets of the pool can lose.
       The default is one.

.. _minio-operator-managed-metadata:

Labels and Annotations the Operator Writes
------------------------------------------

The Operator writes the following labels and annotations on the objects it manages.
It reads them back to follow a restart and to find its own objects, so leave them as they are.

.. list-table::
   :header-rows: 1
   :widths: 30 25 45

   * - Name
     - On
     - Value

   * - ``v1.min.io/restart-target`` (annotation)
     - Pool StatefulSets (annotation), and the pre-pull pods (label)
     - The target of the restart: a hash of the desired pod templates of all pools, as ``status.restart.target`` shows it.

   * - ``v1.min.io/restart-patched`` (annotation)
     - Pods patched in place
     - The target the pod was patched for, and the container IDs before the patch.
       The Operator counts the pod as updated once each patched container runs under a new ID.

   * - ``v1.min.io/rendered-configuration`` (label)
     - The Secrets ``TENANT-NAME-config-HASH``
     - The hash of the configuration the Secret carries.
       Each of these Secrets is immutable, and the pod templates mount one of them.

   * - ``v1.min.io/configuration-sources`` (label)
     - The Secret ``TENANT-NAME-config-sources``
     - The name of the Tenant.
       The Secret keeps the Secret values of the applied configuration, so that a change of the Tenant can apply them while a change of a Secret waits.

   * - ``v1.min.io/prepull`` (label)
     - The pods that pull a new image before a restart
     - The name of the Tenant.

   * - ``v1.min.io/config-check`` (label)
     - The pods ``POOL-STATEFULSET-config-check``
     - The target that the pod checks.

The Operator deletes the rendered configuration Secrets that no pod and no pod template uses any more, and removes the pre-pull and check pods when their stage ends.

.. _minio-operator-status:

Tenant Status
-------------

``status.restart``
~~~~~~~~~~~~~~~~~~

The progress of the latest change of the pod templates.

.. code-block:: shell
   :class: copyable

   kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE -o jsonpath='{.status.restart}{"\n"}'

.. list-table::
   :header-rows: 1
   :widths: 25 75

   * - Field
     - Description

   * - ``target``
     - A hash of the desired pod templates of all pools.

   * - ``class``
     - How the pods get the change:

       - ``None``: no pod needs a restart.
       - ``Metadata``: labels and annotations patched on the running pods.
       - ``Sidecar``: the sidecar image patched into the running pods, one pod at a time.
       - ``Template``: one pod at a time, after a canary pod.
       - ``ServersImage``: the MinIO image patched into every pod at once.
       - ``Servers``: every pod deleted at once.

       See :ref:`minio-k8s-operator-tenant-changes-classes`.

   * - ``phase``
     - ``Blocked``, ``PrePulling``, ``Validating``, ``Applying``, ``Failed``, or ``Done``.
       See :ref:`minio-k8s-operator-tenant-changes-stages`.

   * - ``podsUpdated``
     - The pods that run the target.
       The field is present also when it is zero.

   * - ``podsTotal``
     - The pods of the Tenant.

   * - ``blockedBy``
     - The preconditions that hold the restart: ``TenantNotHealthy``, ``KESNotReady``, ``OrderedReadyWithProbe``.

   * - ``message``
     - Why the restart waits, what it waits for, or why it failed.
       The message names fields, settings, pods, and checks, never the values of settings.

   * - ``startedAt``
     - When the Operator recorded the target.

``status.configuration``
~~~~~~~~~~~~~~~~~~~~~~~~

The configuration the Operator renders for the MinIO servers.

.. code-block:: shell
   :class: copyable

   kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE -o jsonpath='{.status.configuration}{"\n"}'

.. list-table::
   :header-rows: 1
   :widths: 25 75

   * - Field
     - Description

   * - ``applied``
     - The hash of the configuration in the pod templates.

   * - ``pending``
     - The hash of the configuration that the Secrets of the Tenant give now, when it differs from ``applied``.
       Set the annotation ``v1.min.io/apply-configuration`` to this hash to apply it.

   * - ``pendingSince``
     - When the Operator first saw the pending configuration.

   * - ``message``
     - Why the Secrets give no configuration, or why the Operator could not render one.
       The message names Secrets, keys, and checks, never values.

Other Status Fields
~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :widths: 25 75

   * - Field
     - Description

   * - ``currentState``
     - The fork's Operator adds two states:
       ``Restarting MinIO Pods`` while MinIO servers restart, and ``Updating MinIO Pods`` for a change of the sidecar image or of pod metadata.

   * - ``healthStatus``, ``healthMessage``
     - ``green``, ``yellow``, or ``red``, with a message.
       The fork's Operator never shows ``green`` over a failed check, and shows ``red`` with ``Health check failed`` when it cannot reach the servers.
       See :ref:`minio-k8s-troubleshoot-tenant-changes-health`.

   * - ``writeQuorum``, ``drivesOnline``, ``drivesOffline``, ``drivesHealing``
     - The write quorum and the drive counts of the latest health check.
       The pod disruption budgets shrink by the drives offline or healing.

   * - ``pools[].state``
     - ``PoolNotCreated``, ``PoolCreated``, or ``PoolInitialized``.
       A pool added to a running Tenant is ``PoolInitialized`` once every server has restarted with it.

.. _minio-operator-events:

Events
------

The Operator records the following events on the Tenant object.
Use the following command to list them:

.. code-block:: shell
   :class: copyable

   kubectl get events -n TENANT-NAMESPACE --field-selector involvedObject.kind=Tenant,involvedObject.name=TENANT-NAME

The events for Services, certificates, users, buckets, and KES are those of the upstream MinIO Operator and are not listed here.

Restart Events
~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :widths: 30 12 58

   * - Reason
     - Type
     - When

   * - ``RestartBlocked``
     - Warning
     - A precondition holds the restart.
       The message names it.

   * - ``RestartValidationFailed``
     - Warning
     - Kubernetes refused a pod from the new template in the dry run.

   * - ``RestartPrePulling``
     - Normal
     - The Operator pulls the new image on the nodes of the Tenant.

   * - ``RestartPrePullRefused``
     - Warning
     - Kubernetes refused the pods that pull the new image.

   * - ``RestartConfigurationInvalid``
     - Warning
     - The new MinIO binary refused the new configuration.
       The message names the settings.

   * - ``RestartConfigurationCheckFailed``
     - Warning
     - The configuration check gave no answer: its pod did not start, ended without a result, or took more than 120 seconds.

   * - ``RestartConfigurationCheckRefused``
     - Warning
     - Kubernetes refused the pod of the configuration check.

   * - ``RestartConfigurationNotChecked``
     - Warning
     - The MinIO image has no ``--check-config``, and the Operator applies the configuration unchecked.

   * - ``RestartStarted``
     - Normal
     - The Operator wrote the new pod templates.

   * - ``RestartTargetRecorded``
     - Normal
     - The pod templates changed, and no pod needs a restart.

   * - ``RestartPod``
     - Normal
     - The Operator deleted one pod for a change of the class ``Template``.

   * - ``RestartSidecarPatched``
     - Normal
     - The Operator patched the sidecar image into one pod.

   * - ``RestartImagesPatched``
     - Normal
     - The Operator patched the MinIO image into the outdated pods at once.

   * - ``RestartServers``
     - Normal
     - The Operator deleted every outdated pod at once.

   * - ``RestartPatchFallback``
     - Warning
     - The Operator deleted a pod instead of patching it in place.
       The message says why.

   * - ``RestartReplacedBrokenPod``
     - Normal
     - The Operator replaced a pod that could not start on its template.

   * - ``RestartDone``
     - Normal
     - Every pod runs the target.

   * - ``RestartsAnnotationIgnored``
     - Warning
     - The Tenant has the annotation ``v1.min.io/restarts: statefulset``, which has no effect from Operator ``v7.1.1-aursu.18``.
       Emitted once after each start of the Operator.

Configuration Events
~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :widths: 30 12 58

   * - Reason
     - Type
     - When

   * - ``ConfigurationRendered``
     - Normal
     - A new configuration goes into the pod templates.

   * - ``ConfigurationPending``
     - Normal
     - The Secrets of the Tenant give a new configuration, which waits for ``v1.min.io/apply-configuration``.

   * - ``ConfigurationInvalid``
     - Warning
     - The Tenant or its Secrets give no usable configuration.
       The message names the Secret, the key, or the ``spec.env`` entry.

   * - ``ConfigurationLost``
     - Warning
     - The Secret ``TENANT-NAME-config-HASH`` of the applied configuration is gone, and the Operator renders the configuration from the Secrets as they are.

Pool and StatefulSet Events
~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. list-table::
   :header-rows: 1
   :widths: 30 12 58

   * - Reason
     - Type
     - When

   * - ``PoolCreated``
     - Normal
     - The Operator created the StatefulSet of a pool.

   * - ``PoolInitialized``
     - Normal
     - Every server restarted with the new pools.

   * - ``PoolRecreated``
     - Normal
     - The StatefulSet of an initialized pool was created again, and no server restarted.

   * - ``PoolRemoved``
     - Normal
     - The Operator deleted the StatefulSet of a pool removed from ``spec.pools``, after the remaining servers restarted without it.

   * - ``StatefulSetRecreated``
     - Normal
     - The Operator deleted a pool StatefulSet with its pods kept, to create it again with a new ``podManagementPolicy``.

   * - ``StatefulSetNotRecreated``
     - Warning
     - The Operator cannot create a pool StatefulSet again without a restart, and the StatefulSet keeps its ``podManagementPolicy``.
       The message says why.
