.. _minio-server-limits:

=====================
Thresholds and Limits
=====================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page reflects limits and thresholds that apply to MinIO.

Refer to the :ref:`hardware <minio-hardware-checklist>` and :ref:`software <minio-software-checklists>` for related recommendations and requirements.

S3 API Limits
-------------

.. list-table::
   :header-rows: 1
   :widths: 60 40
   :width: 90%

   * - Item
     - Specification 

   * - Maximum object size
     - No separate limit: 5 TiB for a single ``PUT``, 10,000 parts of up to 5 TiB each for a multipart upload

   * - Minimum object size
     - 0 B

   * - Maximum object size per PUT operation
     - 5 TiB

   * - Maximum number of parts per upload
     - 10,000

   * - Part size range
     - 5 MiB to 5 TiB. Last part can be 0 B to 5 TiB

   * - Maximum number of parts returned per list parts request
     - 10,000

   * - Maximum number of objects returned per list objects request
     - 1,000

   * - Maximum number of multipart uploads returned per list multipart uploads request
     - 10,000

   * - Maximum length for bucket names
     - 63

   * - Maximum length for object names
     - 1024

   * - Maximum length for each ``/`` separated segment of an object name
     - 255

   * - Maximum number of object versions for a unique object
     - No limit by default (configurable)

Erasure Code Limits
-------------------

.. list-table::
   :header-rows: 1
   :widths: 60 40
   :width: 90%

   * - Item
     - Specification 

   * - Maximum number of servers per cluster
     - no limit

   * - Minimum number of servers
     - 1

   * - Minimum number of drives per server when server count is 1
     - 1 (for |SNSD| deployments, which do not provide additional reliability or availability)

   * - Minimum number of drives per server when server count is 2 or more
     - 1

   * - Maximum number of drives per server
     - no limit

   * - Read quorum
     - :math:`N - M` (the data drives :math:`K` of an erasure set of :math:`N` drives with parity :math:`M`)

   * - Write quorum
     - :math:`K`, or :math:`K+1` when :math:`M = N/2`

Object Name Limitations
-----------------------

Filesystem and Operating System Restrictions
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Object Names in MinIO are restricted primarily by the local operating system and filesystem.
Windows and some other operating systems restrict file systems with certain special characters, such as ``^``, ``*``, ``|``, ``\``, ``/``, ``&``, ``"``, or ``;``.

This list is not exhaustive and may not apply to your operating system and filesystem combination.

On Unix-like operating systems, objects with a path name of ``.``, ``..``, or ``/`` return an error of ``file access denied``.

Consult your operating system vendor or filesystem documentation for a comprehensive list for your situation.

MinIO recommends using a Linux operating system with an XFS based filesystem for production workloads.

Reserved Names
~~~~~~~~~~~~~~

MinIO stores a directory object such as ``photos/`` under the name ``photos__XLDIR__``.
A key that holds ``__XLDIR__`` is refused with ``400 XMinioInvalidObjectName`` wherever the S3 API takes a key.

.. versionchanged:: RELEASE.2026-12-24T09-32-06Z.aursu.20

   Earlier releases accepted such keys, so a client that named the stored form acted on the directory object while policies were matched against the name it sent: a ``Deny`` on ``photos/*`` did not stop a request for ``photos__XLDIR__``.
   An object stored earlier with ``__XLDIR__`` inside its name is still listed, but can no longer be read, overwritten or deleted through S3.

Conflicting Objects
~~~~~~~~~~~~~~~~~~~

Applications must assign non-conflicting, unique keys for all objects.
This includes avoiding creating objects where the name can collide with that of a parent or sibling object.
MinIO returns an empty set for LIST operations at the location of the collision.

For example, the following operations create a namespace conflicts

.. code-block::
   
   PUT data/invoices/2024/january/vendors.csv
   PUT data/invoices/2024/january <- collides with existing object prefix

.. code-block::

   PUT data/invoices/2024/january
   PUT data/invoices/2024/january/vendors.csv <- collides with existing object

While you can perform GET or HEAD operations against these objects, the name collision causes LIST operations to return an empty result set at the ``/invoices/2024/january`` path.
