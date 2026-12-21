.. _minio-k8s-troubleshoot-tenant-changes:

===========================
Troubleshoot Tenant Changes
===========================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page describes what to do when a change of a Tenant does not reach its pods with the MinIO Operator of the ``aursu/operator`` fork, |operator-release|.
Each entry gives the symptom, its cause, how to check it, and how to fix it.

:ref:`minio-k8s-operator-tenant-changes` explains the stages of a restart and the fields of ``status.restart``.
:ref:`minio-k8s-change-minio-tenant` describes the procedures.

.. _minio-k8s-troubleshoot-tenant-changes-first:

First Steps
-----------

Show where the restart stands, and the events of the Tenant:

.. code-block:: shell
   :class: copyable

   kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE -o jsonpath='{.status.restart}{"\n"}'
   kubectl get events -n TENANT-NAMESPACE --field-selector involvedObject.kind=Tenant,involvedObject.name=TENANT-NAME

Replace ``TENANT-NAME`` and ``TENANT-NAMESPACE`` with the name and namespace of the Tenant, respectively.

``status.restart.phase`` tells which section of this page applies:

- ``Blocked``: :ref:`minio-k8s-troubleshoot-tenant-changes-blocked`.
- ``Failed``: :ref:`minio-k8s-troubleshoot-tenant-changes-failed`.
- ``PrePulling`` or ``Applying`` for a long time: :ref:`minio-k8s-troubleshoot-tenant-changes-stuck`.
- No restart at all after a change of a Secret: :ref:`minio-k8s-troubleshoot-tenant-changes-config`.

``status.restart.message`` and the event messages name fields, settings, pods, and checks, never the values of settings.

.. _minio-k8s-troubleshoot-tenant-changes-blocked:

A Restart Is Blocked
--------------------

The phase is ``Blocked``, and ``status.restart.blockedBy`` names one or more of the preconditions below.
The Operator checks them again every 30 seconds, and the restart goes on by itself once none holds.
Nothing restarts while the restart is blocked.

``TenantNotHealthy``
~~~~~~~~~~~~~~~~~~~~

Symptom
   ``blockedBy`` is ``["TenantNotHealthy"]``, and the message resembles ``health is "yellow"``.

Cause
   The Tenant health is not green: a pod does not run, drives are offline or healing, or the servers have no write quorum.
   See :ref:`minio-k8s-troubleshoot-tenant-changes-health`.

Check
   .. code-block:: shell
      :class: copyable

      kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE -o jsonpath='{.status.healthStatus} {.status.healthMessage} {.status.drivesOffline} {.status.drivesHealing}{"\n"}'
      kubectl get pods -n TENANT-NAMESPACE -l v1.min.io/tenant=TENANT-NAME

Fix
   Bring the pod or the drive back, or wait until the healing ends.

   Some changes do not wait for health:

   - A change of the MinIO image or of the configuration goes on when the Tenant is red, because a red Tenant serves nothing and the change may be its fix.
   - A pod that cannot start on its current template, for example one in ``ImagePullBackOff`` or ``Pending`` for more than 5 minutes, is replaced with the new template whatever the health.

``KESNotReady``
~~~~~~~~~~~~~~~

Symptom
   ``blockedBy`` is ``["KESNotReady"]``, and the message resembles ``StatefulSet TENANT-NAME-kes is not updated and Ready``.

Cause
   The KES StatefulSet of the Tenant is not updated and Ready.
   A MinIO server stops at start-up when its KMS does not answer, so the Operator does not restart servers until KES runs.

Check
   .. code-block:: shell
      :class: copyable

      kubectl get statefulset TENANT-NAME-kes -n TENANT-NAMESPACE
      kubectl get pods -n TENANT-NAMESPACE -l v1.min.io/kes=TENANT-NAME-kes

Fix
   Make KES run: check the KES pods, their logs, and the connection from KES to its key store.

``OrderedReadyWithProbe``
~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   ``blockedBy`` is ``["OrderedReadyWithProbe"]``, and the event ``RestartBlocked`` resembles ``StatefulSet TENANT-NAME-pool-0 is OrderedReady and the MinIO container has a readiness or startup probe``.

Cause
   A change of the MinIO image or of the configuration restarts every server at once.
   With ``spec.podManagementPolicy: OrderedReady``, the StatefulSet creates pod 1 only once pod 0 is Ready.
   With a readiness or startup probe on the MinIO container, pod 0 is Ready only once half of the other servers run.
   Nothing would move, so the Operator does not start the restart.

Check
   .. code-block:: shell
      :class: copyable

      kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE -o jsonpath='{.spec.podManagementPolicy} {.spec.readiness} {.spec.startup}{"\n"}'

Fix
   Move the Tenant to ``Parallel``, as :ref:`minio-k8s-change-minio-tenant-parallel` describes.
   Nothing restarts for the move, and the blocked restart then goes on by itself.

   Removing the probes from the Tenant also unblocks the restart.
   That is a change of the pod template as well, and the next change of the image or the configuration meets the same problem if a probe comes back.

.. _minio-k8s-troubleshoot-tenant-changes-failed:

A Restart Failed
----------------

The phase is ``Failed``, ``status.restart.message`` says why, and nothing restarted.
Unless the entry says otherwise, the Operator tries the same change again every minute, so a fix outside the Tenant, such as more room in a quota, needs no new change of the Tenant.

``RestartValidationFailed``
~~~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   The message resembles ``The new pod template is not accepted: pool StatefulSet TENANT-NAME-pool-0: ...``, followed by the refusal.

Cause
   The Operator created a pod from the new template as a dry run, and Kubernetes refused it.
   The refusal comes from Pod Security admission, a ResourceQuota, or an admission webhook.

   A ResourceQuota refuses the dry run when it has no room for one more pod, and the change needs that room:

   - the change raises, adds, or removes a request or a limit of the pods, or changes their priority class;
   - a pool does not have all its pods, for example a pool being added.

   A change that keeps the priority class of the pods and keeps or lowers each of their requests and limits passes without that room.

Check
   The message quotes the refusal.
   For a quota:

   .. code-block:: shell
      :class: copyable

      kubectl describe resourcequota -n TENANT-NAMESPACE

Fix
   Change the Tenant so that the pod is accepted, or change the quota, the Pod Security level of the namespace, or the webhook.

``RestartPrePullRefused``
~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   The message resembles ``The pods that pull IMAGE before the restart are not accepted: ...``, where ``IMAGE`` is the new MinIO image, the new sidecar image, or both.

Cause
   Before a change of the MinIO image or of the sidecar image, the Operator runs one pod per node that runs a pod of the Tenant, to pull the image.
   Each of these pods asks for 100m of CPU and 128Mi of memory per image it pulls, so 200m and 256Mi when both images change.
   A ResourceQuota without room for them, or a Pod Security level that refuses them, refuses the pods.

Check
   .. code-block:: shell
      :class: copyable

      kubectl describe resourcequota -n TENANT-NAMESPACE
      kubectl get pods -n TENANT-NAMESPACE -l v1.min.io/prepull=TENANT-NAME

Fix
   Give the quota room for the pods, for as long as the pull takes.

   Under a quota with room for only some of the pods, the pods that fit stay between the retries, and the pull gets through in several rounds.
   The Operator removes the pods when the pull is done and when the Tenant changes.

``RestartConfigurationInvalid``
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   The message names the settings MinIO refuses, for example ``api: MINIO_API_REQUESTS_MAX (ignored)``.
   A refused KMS setting names every KMS variable that is set, with no subsystem, for example ``MINIO_KMS_KES_CERT_FILE, MINIO_KMS_KES_ENDPOINT, ... (fatal)``.

Cause
   The new MinIO binary checked the new configuration with ``minio server --check-config`` and refused it.
   A setting the servers would only log and run without (``ignored``) is refused like one they would not start with (``fatal``).

   The check pod mounts what the pod template mounts, but its drives are empty directories.
   A key or certificate that the configuration reads from a drive is missing there, and MinIO refuses a configuration that is valid.

Check
   Read the names in the message, and the settings of those names in ``spec.env`` and in the configuration Secret.

Fix
   Correct the Tenant or the configuration Secret.
   Keep keys and certificates in a Secret, not on a drive.

   The Operator does not retry this change: the same template gets the same answer.
   It checks the next change of the Tenant again.
   For a fix in a Secret, apply the new configuration with ``v1.min.io/apply-configuration``, see :ref:`minio-k8s-change-minio-tenant-secret`.

``RestartConfigurationCheckFailed`` or ``RestartConfigurationCheckRefused``
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   The message resembles ``The configuration check of the new pod template did not run: ...``, or ``The pod that checks the configuration of the new pod template is not accepted: ...``.

Cause
   The check gave no answer.
   Its pod, ``<pool StatefulSet>-config-check``, was refused, did not start, ended without a result, or took more than 120 seconds.
   The check pod asks for 100m of CPU and 256Mi of memory.

Check
   .. code-block:: shell
      :class: copyable

      kubectl get pods -n TENANT-NAMESPACE | grep config-check
      kubectl describe resourcequota -n TENANT-NAMESPACE

Fix
   Give the check pod room in the quota, and check that its node can pull the new image.

The warning event ``RestartConfigurationNotChecked`` is not a failure.
It says that the MinIO image has no ``--check-config``, and the Operator applies the configuration unchecked.

.. _minio-k8s-troubleshoot-tenant-changes-stuck:

A Restart Does Not Finish
-------------------------

``PrePulling`` Does Not Finish
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   The phase stays ``PrePulling``.
   The message names the pods that fail or take long, for example ``TENANT-NAME-prepull-... on NODE: ImagePullBackOff`` or ``... not started for 5m``.

Cause
   A node cannot pull the image: a wrong tag, a registry that needs credentials, or a registry the node cannot reach.
   A node that refuses the pod, for example with ``OutOfcpu``, also holds the pull; the Operator replaces such a pod after a minute.

Check
   .. code-block:: shell
      :class: copyable

      kubectl get pods -n TENANT-NAMESPACE -l v1.min.io/prepull=TENANT-NAME -o wide
      kubectl describe pod PREPULL-POD-NAME -n TENANT-NAMESPACE

Fix
   Correct ``spec.image``, or give the Tenant an image pull secret for the registry.
   The pods for the wrong image go, and the Operator pulls the corrected image.

``Applying`` Does Not Finish
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

The phase stays ``Applying``, and ``status.restart.message`` says what the Operator waits for:

.. list-table::
   :header-rows: 1
   :widths: 40 60

   * - Message
     - Cause and fix

   * - ``waiting for every pod to be Ready``
     - A pod of the Tenant is not Ready.
       Check it with ``kubectl describe pod``.

   * - ``waiting for every server to see every drive: server POD sees N of M drives not ok``
     - A server sees drives offline or healing.
       A restart one pod at a time goes on only when every server sees all of its drives.
       Bring the drive back, or wait until the healing ends.

   * - ``container CONTAINER of pod POD has not restarted on its new image yet``
     - The Operator patched the image into the pod, and the kubelet has not restarted the container with it yet, often because the node is still pulling the image.
       Check the pod with ``kubectl describe pod``.

   * - ``waiting for the update revision of STATEFULSET to record the target (now "...")``
     - The StatefulSet controller has not recorded the new pod template yet.
       This usually takes seconds.
       If it lasts, check the Kubernetes controller manager.

   * - ``pod POD does not start on the new template: REASON``
     - The new template does not start, for example ``container minio: ImagePullBackOff``.
       Fix the Tenant: the Operator replaces the pod with the corrected template.

The Operator treats a pod as unable to start when a container waits with a reason such as ``CrashLoopBackOff`` or ``ImagePullBackOff``, when the pod is ``Pending`` for more than 5 minutes, or when the pod is not Ready within 5 minutes of the start of its MinIO server.

``RestartPatchFallback``
~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   The warning event ``RestartPatchFallback`` resembles ``Pod POD deleted instead of patched in place for the target ...: REASON``.

Cause
   The Operator patches a new image into a running pod only when Kubernetes accepts the update.
   It deletes the pod instead when an admission webhook rewrote the images of the pod when the pod was created, for example to point them at a registry mirror, or when a policy refuses the update of the pod.

Check
   The reason in the event names which of the two applies.

Fix
   No fix is needed: the pod comes back from the new template.
   Its server restarts in full instead of only its container.
   For a change of the sidecar image, the next pod then waits until every server sees every drive.

   For a patch in place, exclude the Tenant pods from the webhook or the policy.

.. _minio-k8s-troubleshoot-tenant-changes-config:

A Configuration Does Not Apply
------------------------------

A Change of a Secret Does Not Restart the Servers
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   A Secret changed, for example after a rotation, and the servers still run the old values.

Cause
   This is by design: a change inside a Secret waits for your confirmation.

Check
   .. code-block:: shell
      :class: copyable

      kubectl get tenant TENANT-NAME -n TENANT-NAMESPACE -o jsonpath='{.status.configuration}{"\n"}'

   ``pending`` holds the hash of the new configuration.

Fix
   Set the Tenant annotation ``v1.min.io/apply-configuration`` to the pending hash, as :ref:`minio-k8s-change-minio-tenant-secret` describes.

``ConfigurationInvalid``
~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   ``status.configuration.message`` is set, with the event ``ConfigurationInvalid``.

Cause
   The Tenant or a Secret gives no usable configuration: a missing Secret or key, or no root user or password.

Check
   The message names the Secret, the key, or the ``spec.env`` entry, never a value.

Fix
   Fix the Secret, the key, or the Tenant.

   After a change of a Secret, the applied configuration stays, the servers keep running with it, and a pod that restarts gets it again.
   After a change of the Tenant, the Operator stops the sync of the Tenant until the Tenant is fixed.

.. _minio-k8s-troubleshoot-tenant-changes-other:

Other Problems
--------------

``StatefulSetNotRecreated``
~~~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   After a change of ``spec.podManagementPolicy``, the warning event ``StatefulSetNotRecreated`` resembles ``StatefulSet TENANT-NAME-pool-0 keeps podManagementPolicy OrderedReady (the Tenant asks for Parallel): REASON``.

Cause
   The Operator re-creates a StatefulSet for a new policy only when the new StatefulSet takes over the running pods unchanged.
   It does not when the server count of the StatefulSet differs from the Tenant's, or when its pods carry the legacy label ``v1.min.io/zone``, which a new StatefulSet would not carry.

Fix
   For a server count that differs, set ``servers`` of the pool in the Tenant back to the count of the StatefulSet.

   For the legacy label, the StatefulSet keeps ``OrderedReady``.
   To unblock a restart held by ``OrderedReadyWithProbe``, remove the readiness and startup probes from the Tenant instead.

.. _minio-k8s-troubleshoot-tenant-changes-health:

Tenant Health
~~~~~~~~~~~~~

The Operator checks the health of each Tenant every 5 minutes while the Tenant is green, and more often while it is not.
It shows the result in ``status.healthStatus`` and ``status.healthMessage``:

.. list-table::
   :header-rows: 1
   :widths: 15 25 60

   * - Status
     - Message
     - Meaning

   * - ``green``
     -
     - The servers report write quorum, and every drive is online.

   * - ``yellow``
     -
     - A pod of the Tenant is not running.

   * - ``yellow``
     - ``Reduced Availability``
     - Drives are offline.

   * - ``yellow``
     - ``Healing``
     - Drives are healing.

   * - ``red``
     - ``Service Unavailable``
     - The servers report no write quorum, or fewer drives are online than the write quorum needs.

   * - ``red``
     - ``Health check failed``
     - The Operator could not reach the servers.

A restart makes the Tenant yellow or red for a while, and the Tenant is green again within seconds of the servers.

The OpenID Provider and Restarts
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   After a restart while the OpenID provider, such as Keycloak, is unreachable, SSO logins fail: ``AssumeRoleWithWebIdentity`` answers 503 ``STSIAMNotInitialized``.
   The server log repeats ``Waiting for OpenID to be initialized``.

Cause
   A server that starts while the provider does not answer comes up without OpenID and retries it in the background.
   The root user, built-in IAM users, service accounts, the MinIO Console, and credentials issued through OpenID earlier keep working; only new OpenID logins wait for the provider.
   A provider that accepts the connection but never finishes its answer is different: the first attempt waits for it, and identity management waits with it.

Fix
   Bring the provider back: the servers pick it up within seconds, without a restart.
   If the provider hangs instead of refusing connections, set ``MINIO_IDENTITY_OPENID_ENABLE=off`` in ``spec.env``: every server restarts once without OpenID, and SSO is off.
   When the provider is back, restore the previous value or remove the entry, and every server restarts once again.

   MinIO images before :aursu-git:`RELEASE.2026-12-08T14-23-01Z.aursu.10 <minio/releases/tag/RELEASE.2026-12-08T14-23-01Z.aursu.10>` waited for the provider before serving any user but root.

The ``operator`` Service Is Left After an Upgrade
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Symptom
   After an upgrade with Kustomize from ``v7.1.1-aursu.8`` or earlier, the Operator namespace still has the Service ``operator``.

Cause
   From ``v7.1.1-aursu.9``, the Operator no longer listens on port 4221, and the Service that led to it is gone from the Kustomize ``resources/``.
   ``kubectl apply`` does not delete objects that are no longer in the files.
   ``helm upgrade`` deletes it.

Fix
   Delete the Service by hand:

   .. code-block:: shell
      :class: copyable

      kubectl delete service operator -n minio-operator
