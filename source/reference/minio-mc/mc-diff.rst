.. _minio-mc-diff:

===========
``mc diff``
===========

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc diff

Syntax
------

.. start-mc-diff-desc

The :mc:`mc diff` mc computes the differences between two filesystem directories
or MinIO buckets. :mc:`mc diff` lists the objects which are missing or which differ in size,
type or modification time. :mc:`mc diff` does **not** compare the contents of
objects.

.. end-mc-diff-desc

.. tab-set::

   .. tab-item:: EXAMPLE

      The following command computes the difference between the local
      ``~/mydata`` directory and the ``mydata`` bucket on the ``myminio``
      MinIO deployment:

      .. code-block:: shell
         :class: copyable

         mc diff ~/mydata myminio/mydata

   .. tab-item:: SYNTAX

      The :mc:`mc diff` command has the following syntax:

      .. code-block:: shell
         :class: copyable

         mc [GLOBALFLAGS] diff SOURCE TARGET

      .. include:: /includes/common-minio-mc.rst
         :start-after: start-minio-syntax
         :end-before: end-minio-syntax

Parameters
~~~~~~~~~~

.. mc-cmd:: SOURCE

   *Required* The directory, bucket or bucket prefix to compare to the ``TARGET``.
   :mc:`mc diff` compares folders only: an object or a file path stops with
   ``is not a folder``.

   For a MinIO bucket or prefix, specify the :mc:`alias <mc alias>` and the
   path. For example:

   .. code-block:: none

      mc diff myminio/mybucket ~/mydata

   For a local directory, specify its path. For example:

   .. code-block:: none

      mc diff ~/mydata myminio/mybucket

.. mc-cmd:: TARGET

   *Required* The directory, bucket or bucket prefix to compare to the ``SOURCE``.

   For a MinIO bucket or prefix, specify the :mc:`alias <mc alias>` and the
   path. For a local directory, specify its path.

Global Flags
~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-globals
   :end-before: end-minio-mc-globals

Examples
--------

.. include:: /includes/play-alias-available.rst
   :start-after: play-alias-only
   :end-before: end-play-alias-only

.. code-block:: shell
   :class: copyable

   mc diff myminio/bucket1 myminio/bucket2

Behavior
--------

Output Legend
~~~~~~~~~~~~~

:mc:`mc diff` uses the following legend when formatting the diff output:

.. code-block:: none
   
   < FIRST-URL  - object exists only in FIRST
   > SECOND-URL - object exists only in SECOND
   ! SECOND-URL - object differs in size, type or modification time

S3 Compatibility
~~~~~~~~~~~~~~~~

.. include:: /includes/common-minio-mc.rst
   :start-after: start-minio-mc-s3-compatibility
   :end-before: end-minio-mc-s3-compatibility
