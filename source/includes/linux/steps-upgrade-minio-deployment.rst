MinIO uses an update-then-restart methodology for upgrading a deployment to a newer release:

1. Update the MinIO binary with the newer release.
2. Restart the deployment using :mc-cmd:`mc admin service restart`.

This procedure does not require taking downtime and is non-disruptive to ongoing operations.

This page documents methods for upgrading using the update-then-restart method for both ``systemctl`` and user-managed MinIO deployments.
Deployments using Ansible, Terraform, or other management tools can use the procedures here as guidance for implementation within the existing automation framework.

Prerequisites
-------------

Back Up Cluster Settings First
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Use the :mc:`mc admin cluster bucket export` and :mc:`mc admin cluster iam export` commands to take a snapshot of the bucket metadata and IAM configurations prior to starting the upgrade.
You can use these snapshots to restore :ref:`bucket <minio-mc-admin-cluster-bucket-import>` and :ref:`IAM <minio-mc-admin-cluster-iam-import>` settings to recover from user or process errors as necessary.

Check Release Notes
~~~~~~~~~~~~~~~~~~~

MinIO publishes :aursu-git:`Release Notes <minio/releases>` for your reference as part of identifying the changes applied in each release.
Review the associated release notes between your current MinIO version and the newer release so you have a complete view of any changes.

Pay particular attention to any releases that are *not* backwards compatible.
You cannot trivially downgrade from any such release.

Test Upgrades Before Applying To Production
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

MinIO uses a testing and validation suite as part of all releases.
However, no testing suite can account for unique combinations and permutations of hardware, software, and workloads of your production environment.

You should always validate any MinIO upgrades in a lower environment (Dev/QA/Staging) *before* applying those upgrades to Production deployments, or any other environment containing critical data.
Performing updates to production environments without first validating in lower environments is done at your own risk.


Considerations
--------------

Upgrades Are Non-Disruptive
~~~~~~~~~~~~~~~~~~~~~~~~~~~

MinIO's upgrade-then-restart procedure does *not* require taking downtime or scheduling a maintenance period.
MinIO restarts are fast, such that restarting all server processes in parallel typically completes in a few seconds. 
MinIO operations are atomic and strictly consistent, such that applications using MinIO or S3 SDKs can rely on the built-in :aws-docs:`transparent retry <sdkref/latest/guide/feature-retry-behavior.html>` without further client-side logic.
This ensures upgrades are non-disruptive to ongoing operations.

.. _minio-upgrade-systemctl:

Update ``systemctl``-Managed MinIO Deployments
----------------------------------------------

Use these steps to upgrade a MinIO deployment where the MinIO server process is managed by ``systemctl``, such as those created by the :ref:`deployment procedure <deploy-minio-distributed-baremetal>`.

A restart with :mc:`mc admin service restart` keeps the environment the servers started with.
If you also changed ``/etc/default/minio``, restart with ``systemctl restart minio`` on every node instead, so the service reads the file again.

1. Update the MinIO Binary on Each Node

   .. include:: /includes/linux/common-installation.rst
      :start-after: start-upgrade-minio-binary-desc
      :end-before: end-upgrade-minio-binary-desc

   Run ``minio --version`` on each node to validate that you successfully upgraded all binaries to the same version.
   Do **not** proceed unless all nodes use the same MinIO binary version.

2. Restart the Deployment

   Run the :mc-cmd:`mc admin service restart` command to restart all MinIO server processes in the deployment simultaneously.

   .. code-block:: shell
      :class: copyable

      mc admin service restart ALIAS

   Replace :ref:`alias <alias>` of the MinIO deployment to restart.

   S3-compatible SDKs and applications should retry operations automatically, such that the restart process is typically *non-disruptive* to ongoing operations.

3. Validate the Upgrade

   Use the :mc:`mc admin info` command to check that all MinIO servers are online, operational, and reflect the installed MinIO version.

4. Update MinIO Client

   You should upgrade your :mc:`mc` binary to match or closely follow the MinIO server release. 
   You can use the :mc:`mc update` command to update the binary to the latest stable release:

   .. code-block:: shell
      :class: copyable

      mc update

.. _minio-upgrade-mc-admin-update:

Update Non-System Managed MinIO Deployments
-------------------------------------------

Use these steps to upgrade a MinIO deployment where the MinIO server process is managed outside of the system (``systemd``, ``systemctl``), such as by a user, an automated script, or some other process management tool.
This procedure only works for systems where the user running the MinIO process has write permissions for the path to the MinIO binary.
For deployments managed using ``systemctl``, see :ref:`minio-upgrade-systemctl`.

Update using ``mc admin update``
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. versionchanged:: RELEASE.2026-12-03T07-45-06Z.aursu.8

   :mc:`mc admin update` updates a deployment of this fork from its own
   releases. Each server reads the newest release from
   ``https://aursu.github.io/server/minio/release/linux-<arch>/minio.sha256sum``,
   downloads ``minio-linux-<arch>`` from the GitHub Release of
   ``aursu/minio``, and checks its SHA-256 and its minisign signature with
   the release key
   ``RWTvgOld+/06Lrk1N2l2Xl/dlFuXqfNFB94zvnrREww9vLNQix3OIt16`` before it
   replaces its binary. All servers then restart together.

   Servers on ``RELEASE.2026-12-01T11-12-05Z.aursu.7`` or older still look
   for ``dl.min.io``, which no longer serves binaries: replace their binary
   once by hand, as described below.

Run the command with the :mc-cmd:`alias <mc alias>` of the deployment:

.. code-block:: shell
   :class: copyable

   mc admin update ALIAS

Binaries exist for Linux on ``amd64`` and ``arm64``. The user running each
server needs write permission on the path of its binary.

.. note::

   Upgrade a MinIO container by pulling the image of the new release,
   ``ghcr.io/aursu/minio:<release tag>``, and re-creating the container. A
   binary that :mc:`mc admin update` replaces inside a container is lost when
   the container is re-created, and the image's ``/usr/bin`` is not writable
   by non-root users. For MinIO Tenants on Kubernetes, see
   :ref:`minio-k8s-upgrade-minio-tenant`.

Update by manually replacing the binary
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

You can download and manually replace the ``minio`` server binary on each of the host nodes in the deployment.
You must then restart all nodes simultaneously, such as by using :mc-cmd:`mc admin service restart`.

For example, the following command downloads the latest stable MinIO binary for Linux and copies it to ``/usr/local/bin``. 
The command overwrites the existing ``minio`` binary at that path.

.. code-block:: shell
   :class: copyable

   wget -O minio https://github.com/aursu/minio/releases/latest/download/minio-linux-amd64
   chmod +x ./minio
   sudo mv -f ./minio /usr/local/bin/minio

Once you have replaced the binary on all MinIO hosts in the deployment, you must restart all nodes simultaneously.

You should upgrade your :mc:`mc` binary to match or closely follow the MinIO server release. 
You can use the :mc:`mc update` command to update the binary to the latest stable release:

.. code-block:: shell
   :class: copyable

   mc update
