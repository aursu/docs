.. _minio-mc-cors-get:

===============
``mc cors get``
===============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc cors get

Syntax
------

.. start-mc-cors-get-desc

The :mc:`mc cors get` command outputs the CORS configuration of a bucket.

.. end-mc-cors-get-desc

.. important::

   MinIO does not store a CORS configuration per bucket.
   It answers CORS requests for all buckets with the origins of the :mc-conf:`api cors_allow_origin` setting (:envvar:`MINIO_API_CORS_ALLOW_ORIGIN`), ``*`` by default.
   Against MinIO, :mc:`mc cors set` and :mc:`mc cors remove` fail with ``NotImplemented``, and :mc:`mc cors get` reports that the bucket has no CORS configuration.
   The commands are for other S3-compatible services that support the ``BucketCORS`` operations.

.. tab-set::

   .. tab-item:: EXAMPLE

      The following command outputs the CORS configuration of the bucket ``mybucket`` on the ``s3`` alias:

      .. code-block:: shell
         :class: copyable

         mc cors get s3/mybucket

   .. tab-item:: SYNTAX

      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] cors get ALIAS/BUCKET

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax

Parameters
~~~~~~~~~~

.. mc-cmd:: ALIAS
   :required:

   The :ref:`alias <alias>` and bucket, in the form ``ALIAS/BUCKET``.

Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-globals
   :end-before: end-minio-mc-globals

Behavior
--------

S3 Compatibility
~~~~~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-s3-compatibility
   :end-before: end-minio-mc-s3-compatibility
