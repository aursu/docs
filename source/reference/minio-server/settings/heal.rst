.. _minio-server-envvar-heal:

=============
Heal Settings
=============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page documents the ``heal`` settings, which control how MinIO heals objects and replaced drives.
The ``heal`` settings exist only on deployments with more than one drive.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Bitrot Scan
-----------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_HEAL_BITROTSCAN

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: heal bitrotscan
         :delimiter: " "

Whether the :ref:`scanner <minio-concepts-scanner>` also checks object data for bitrot when it checks objects.

- ``off`` - the scanner checks object metadata only.
- ``on`` - every scanner cycle reads and verifies the object data.
- ``Nm`` - a deep scan at most once every ``N`` months, where ``N`` is ``1`` or more and a month is 30 days. For example, ``3m``.

A deep scan reads every object from the drives and adds read load.

Defaults to ``off``.

Max Sleep
---------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_HEAL_MAX_SLEEP

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: heal max_sleep
         :delimiter: " "

The longest time healing waits before each object while the node is busy.
Before it heals an object, MinIO waits while the node serves at least :mc-conf:`~heal.max_io` S3 requests, for up to this long.

Defaults to ``250ms``.

Max IO
------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_HEAL_MAX_IO

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: heal max_io
         :delimiter: " "

The number of concurrent S3 requests on the node at which healing waits before the next object, up to :mc-conf:`~heal.max_sleep`.
``0`` makes healing never wait.

Defaults to ``100``.

Drive Workers
-------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_HEAL_DRIVE_WORKERS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: heal drive_workers
         :delimiter: " "

The number of parallel workers that heal a replaced drive.

When not set, MinIO uses a quarter of the CPU cores or of the drive's request queue size (``nr_requests``), whichever is smaller, and at least ``4``.
The value must be ``1`` or more.
