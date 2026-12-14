.. _minio-mc-cors-set:

===============
``mc cors set``
===============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc cors set

Syntax
------

.. start-mc-cors-set-desc

The :mc:`mc cors set` command sets the CORS configuration of a bucket from an XML file.

.. end-mc-cors-set-desc

.. important::

   MinIO does not store a CORS configuration per bucket.
   It answers CORS requests for all buckets with the origins of the :mc-conf:`api cors_allow_origin` setting (:envvar:`MINIO_API_CORS_ALLOW_ORIGIN`), ``*`` by default.
   Against MinIO, :mc:`mc cors set` and :mc:`mc cors remove` fail with ``NotImplemented``, and :mc:`mc cors get` reports that the bucket has no CORS configuration.
   The commands are for other S3-compatible services that support the ``BucketCORS`` operations.

.. tab-set::

   .. tab-item:: EXAMPLE

      The following command sets the CORS configuration of the bucket ``mybucket`` on the ``s3`` alias from the file ``cors.xml``:

      .. code-block:: shell
         :class: copyable

         mc cors set s3/mybucket cors.xml

   .. tab-item:: SYNTAX

      The command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] cors set ALIAS/BUCKET CORSFILE

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax

Parameters
~~~~~~~~~~

.. mc-cmd:: ALIAS
   :required:

   The :ref:`alias <alias>` and bucket, in the form ``ALIAS/BUCKET``.

.. mc-cmd:: CORSFILE
   :required:

   The path to the XML file with the CORS configuration, in the format of the S3 ``PutBucketCors`` operation.
   Specify ``-`` to read the configuration from standard input.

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
