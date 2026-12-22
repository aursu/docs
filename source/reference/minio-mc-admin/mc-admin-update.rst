===================
``mc admin update``
===================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

.. mc:: mc admin update

Description
-----------

.. start-mc-admin-update-desc

The :mc-cmd:`mc admin update` command updates all MinIO servers in the deployment. 
The command also supports using a private mirror server for environments where the deployment does not have public internet access.

.. end-mc-admin-update-desc

.. versionchanged:: RELEASE.2026-12-03T07-45-06Z.aursu.8

   The servers update from the releases of this fork, not from
   ``dl.min.io``. Without a mirror URL the server that receives the command reads
   ``https://aursu.github.io/server/minio/release/linux-<arch>/minio.sha256sum``
   (``<sha256> minio.<release tag>``), downloads ``minio-linux-<arch>`` once from
   that tag's GitHub Release of ``aursu/minio`` and sends a compressed copy to the
   other servers. Each server checks the binary's SHA-256 and fetches and checks
   its minisign signature (the binary's URL with ``.minisig`` appended)
   with the release key
   ``RWTvgOld+/06Lrk1N2l2Xl/dlFuXqfNFB94zvnrREww9vLNQix3OIt16``.
   ``MINIO_UPDATE_MINISIGN_PUBKEY`` on the servers names another key.
   A binary whose checksum or signature does not match is refused and the
   servers keep their version.

   Servers on ``RELEASE.2026-12-01T11-12-05Z.aursu.7`` or older still look
   for ``dl.min.io``, which no longer serves binaries. Replace their binary
   once by hand with a newer release.

.. versionchanged:: RELEASE.2026-12-18T14-49-06Z.aursu.18

   - A mirror URL is accepted only under a prefix listed in
     :envvar:`MINIO_UPDATE_MIRROR_URLS` on every server, and only over
     ``https``. Without that variable the servers update only from the
     fork's release feed.
   - The signed comment of the binary's minisign signature must name the
     asset and the release tag (``minio-linux-<arch> <release tag>``), and
     the release must be newer than the running one. A mirror must serve the
     release assets' own ``.minisig`` files.
   - A blank ``MINIO_UPDATE_MINISIGN_PUBKEY`` no longer turns the signature
     check off: the update is refused.
   - No server installs the new binary unless every server verified it.
     If the install then fails on one server, no server restarts, and the
     servers that already installed it keep the new binary on disk until
     they are restarted by hand.
   - An aursu.17 server cannot coordinate an update to aursu.18: the aursu.18
     servers refuse it. Update to aursu.18 by replacing the binary or the
     image; from aursu.18 on, :mc-cmd:`mc admin update` works again.

After running the command, a prompt displays to confirm the update.
Type ``y`` and ``[ENTER]`` to confirm and proceed with the update.

The user **must** have ``write`` permissions for the target location where the binary installs.

.. admonition:: Use ``mc admin`` on MinIO Deployments Only
   :class: note

   .. include:: /includes/facts-mc-admin.rst
      :start-after: start-minio-only
      :end-before: end-minio-only


Considerations
--------------

Updates are Non-Disruptive
~~~~~~~~~~~~~~~~~~~~~~~~~~

:mc-cmd:`mc admin update` updates the binary and restarts all MinIO servers in the deployment simultaneously. 
MinIO operations are atomic and strictly consistent and as such the restart process is non-disruptive to applications.

MinIO strongly recommends only performing simultaneous upgrade-and-restart procedures. 
Do not perform "rolling" (that is, one node at a time) upgrade procedures.

Permissions
~~~~~~~~~~~

The user running the command **must** have ``write`` permissions to the target path where the MinIO Server binary installs.

Examples
--------

Use :mc-cmd:`mc admin update` to update each :mc:`minio` server process in the MinIO deployment:

.. code-block:: shell
   :class: copyable

   mc admin update ALIAS

Replace :mc-cmd:`ALIAS <mc admin update ALIAS>` with the :mc-cmd:`alias <mc alias>` of the MinIO deployment.

After running the command, answer yes to the prompt to confirm and process the update.

Syntax
------

:mc-cmd:`mc admin update` has the following syntax:

.. code-block:: shell
   :class: copyable

   mc admin update ALIAS         \
                   [MIRROR_URL]  \
                   [--yes]             

:mc-cmd:`mc admin update` supports the following arguments:

.. mc-cmd:: ALIAS

   The :mc-cmd:`alias <mc alias>` of the MinIO deployment to update. 

   If the specified ``ALIAS`` corresponds to a distributed MinIO deployment, :mc-cmd:`mc admin update` updates *all* MinIO servers in the deployment at the same time. 

   Use :mc:`mc alias list` to review the configured aliases and their corresponding MinIO deployment endpoints.

.. mc-cmd:: MIRROR_URL
   
   The mirror URL of the ``minio`` server binary to use for updating MinIO servers in the :mc-cmd:`~mc admin update ALIAS` deployment.

   A mirror keeps the ``dl.min.io`` layout: it serves
   ``<dir>/minio.sha256sum``, ``<dir>/minio.<release tag>`` and
   ``<dir>/minio.<release tag>.minisig``, the release assets
   ``minio-linux-<arch>`` and ``minio-linux-<arch>.minisig`` renamed. Pass
   the URL of ``minio.sha256sum``. The signature is checked as without a
   mirror, so a mirror without ``.minisig`` files is refused.

   The URL must lie under a prefix of :envvar:`MINIO_UPDATE_MIRROR_URLS` on
   every server of the deployment.

.. mc-cmd:: --yes, -y
   :optional:

   Pass this flag to confirm the update and bypass the confirmation prompt.

Behavior
--------

Binary Compression 
~~~~~~~~~~~~~~~~~~

.. versionchanged:: RELEASE.2024-01-28T22-35-53Z

   The server that downloads the binary compresses it (zstd) before it sends it to the other servers in the deployment.

This feature does not apply to :ref:`systemctl managed deployments <minio-baremetal>`.