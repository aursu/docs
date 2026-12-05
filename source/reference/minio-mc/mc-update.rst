=============
``mc update``
=============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 1

.. mc:: mc update

Syntax
------

.. start-mc-update-desc

The :mc:`mc update` command automatically updates the :program:`mc` binary to
the latest stable version.

.. end-mc-update-desc

.. versionchanged:: RELEASE.2026-12-01T13-56-00Z.aursu.4

   :mc:`mc update` updates from the releases of this fork. It reads
   ``https://aursu.github.io/client/mc/release/linux-<arch>/mc.sha256sum``,
   downloads ``mc-linux-<arch>`` from the GitHub Release of ``aursu/mc``,
   and checks its SHA-256 and its minisign signature with the release key
   ``RWTvgOld+/06Lrk1N2l2Xl/dlFuXqfNFB94zvnrREww9vLNQix3OIt16``.
   ``MC_UPDATE_MINISIGN_PUBKEY`` names another key; the check cannot be
   turned off. In a container, :mc:`mc update` prints the ``docker pull``
   command for the new image instead.

   ``mc`` releases up to ``RELEASE.2026-12-01T08-16-46Z.aursu.3`` still look
   for ``dl.min.io``, which no longer serves binaries: replace them once by
   hand.

Running this command is equivalent to manually downloading the latest 
stable binary and using it to replace the existing ``mc`` installation on the
host machine.

.. tab-set::

   .. tab-item:: EXAMPLE

      The following command updates the :program:`mc` binary on the local host:

      .. code-block:: shell
         :class: copyable

         mc update

   .. tab-item:: SYNTAX

      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] update

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax

Use :mc:`mc update` after updating the :program:`minio` server binary to
ensure consistent behavior and compatibility.

Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-json-globals
   :end-before: end-minio-mc-json-globals
