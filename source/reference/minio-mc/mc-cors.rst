.. _minio-mc-cors:

===========
``mc cors``
===========

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc cors

Description
-----------

.. start-mc-cors-desc

The :mc:`mc cors` commands set, display, or remove the CORS configuration of a bucket.

.. end-mc-cors-desc

.. important::

   MinIO does not store a CORS configuration per bucket.
   It answers CORS requests for all buckets with the origins of the :mc-conf:`api cors_allow_origin` setting (:envvar:`MINIO_API_CORS_ALLOW_ORIGIN`), ``*`` by default.
   Against MinIO, :mc:`mc cors set` and :mc:`mc cors remove` fail with ``NotImplemented``, and :mc:`mc cors get` reports that the bucket has no CORS configuration.
   The commands are for other S3-compatible services that support the ``BucketCORS`` operations.

Subcommands
-----------

:mc:`mc cors` includes the following subcommands:

.. list-table::
   :header-rows: 1
   :widths: 30 70
   :width: 100%

   * - Subcommand
     - Description

   * - :mc:`mc cors get`
     - .. include:: /reference/minio-mc/mc-cors-get.rst
          :start-after: start-mc-cors-get-desc
          :end-before: end-mc-cors-get-desc

   * - :mc:`mc cors remove`
     - .. include:: /reference/minio-mc/mc-cors-remove.rst
          :start-after: start-mc-cors-remove-desc
          :end-before: end-mc-cors-remove-desc

   * - :mc:`mc cors set`
     - .. include:: /reference/minio-mc/mc-cors-set.rst
          :start-after: start-mc-cors-set-desc
          :end-before: end-mc-cors-set-desc

.. toctree::
   :titlesonly:
   :hidden:

   /reference/minio-mc/mc-cors-get
   /reference/minio-mc/mc-cors-remove
   /reference/minio-mc/mc-cors-set
