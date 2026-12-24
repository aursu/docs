.. _minio-batch-framework-keyrotate-job:

==================
Batch Key Rotation
==================


.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. versionadded:: MinIO RELEASE.2023-04-07T05-28-58Z

The MinIO Batch Framework allows you to create, manage, monitor, and execute jobs using a YAML-formatted job definition file (a "batch file").
The batch jobs run directly on the MinIO deployment to take advantage of the server-side processing power without constraints of the local machine where you run the :ref:`MinIO Client <minio-client>`.

The ``keyrotate`` batch job type cycles the :ref:`sse-s3 or sse-kms keys <minio-sse-data-encryption>` for encrypted objects on a MinIO deployment.

The YAML configuration supports filters to restrict key rotation to a specific set of objects by creation date, tags, metadata, or kms key.
You can also define retry attempts or set a notification endpoint and token.

.. _minio-batch-framework-keyrotate-job-ref:

Key Rotate Batch Job Reference
------------------------------

.. versionadded:: MinIO RELEASE.2023-04-07T05-28-58Z 

Use the ``keyrotate`` job type to create a batch job that cycles the :ref:`sse-s3 or sse-kms keys <minio-sse-data-encryption>` for encrypted objects.

Required Fields
~~~~~~~~~~~~~~~

  .. list-table::
     :widths: 25 75
     :width: 100%

     * - ``type:`` 
       - Either ``sse-s3`` or ``sse-kms``.
     * - ``key:`` 
       - Only for use with the ``sse-kms`` type. 
         The name of the KMS key to re-encrypt the objects with.
     * - ``context:``
       - Optional, only for use with the ``sse-kms`` type.
         The KMS context for the new key, as base64-encoded JSON.

         .. versionchanged:: RELEASE.2026-12-24T09-32-06Z.aursu.20

            Earlier releases drop the context, so the rotated objects are sealed without it.

  ``type:``, ``key:`` and ``context:`` go under ``keyrotate.encryption``.
  The job also needs ``apiVersion: v1`` and ``bucket:`` (with an optional ``prefix:``) under ``keyrotate``; the filters go under ``keyrotate.flags.filter``.
   
Optional Fields
~~~~~~~~~~~~~~~

For **flag based filters**

.. list-table::
   :widths: 25 75
   :width: 100%

   * - ``newerThan:`` 
     - A string representing a length of time in ``#d#h#s`` format.
       
       Keys rotate only for objects newer than the specified length of time.
       For example, ``7d``, ``24h``, ``5d12h30s`` are valid strings.

       .. versionchanged:: RELEASE.2026-12-14T23-54-00Z.aursu.16

          Earlier releases refuse days (``d``) and weeks (``w``) here: use hours with them.
   * - ``olderThan:`` 
     - A string representing a length of time in ``#d#h#s`` format.
       
       Keys rotate only for objects older than the specified length of time.
   * - ``createdAfter:`` 
     - A date in ``YYYY-MM-DDTHH:MM:SSZ`` :rfc:`RFC3339 <3339>`  date and time format.
  
       Keys rotate only for objects created after the date.

       .. versionchanged:: RELEASE.2026-12-24T09-32-06Z.aursu.20

          ``createdAfter`` and ``createdBefore`` select as their names say, as in batch replication.
          Earlier releases, up to RELEASE.2026-12-20T17-23-16Z.aursu.19, work the other way round in ``keyrotate`` jobs:
          ``createdAfter`` selects objects created *before* the date, and ``createdBefore`` objects created *after* it.
   * - ``createdBefore:`` 
     - A date in ``YYYY-MM-DDTHH:MM:SSZ`` :rfc:`RFC3339 <3339>`  date and time format.
       
       Keys rotate only for objects created prior to the date.
   * - ``tags:``
     - Rotate keys only for objects with tags that match the specified ``key:`` and ``value:``.  
   * - ``metadata:``
     - Rotate keys only for objects with metadata that match the specified ``key:`` and ``value:``.  
   * - ``kmskeyid:``
     - Rotate keys only for objects with a KMS key-id that match the specified value.  
       MinIO also takes the name ``kmskey:``, which the template of :mc:`mc batch generate` uses, and refuses a job in which ``kmskey:`` and ``kmskeyid:`` name different keys.
       This is only applicable for the ``sse-kms`` type. 

       .. versionchanged:: RELEASE.2026-12-14T23-54-00Z.aursu.16

          Earlier releases ignore ``kmskey:``, so a filter under that name rotates the keys of all objects.

       .. versionchanged:: RELEASE.2026-12-24T09-32-06Z.aursu.20

          The filter selects only the objects sealed under the named key; with the server's default KMS key it also selects SSE-S3 objects.
          Earlier releases compare a value the stored objects never carry and let every object through, so a job with this filter rotates the keys of all objects.

For **notifications**

.. list-table::
   :widths: 25 75
   :width: 100%

   * - ``endpoint:`` 
     - The predefined endpoint to send events for notifications.
   * - ``token:`` 
     - An optional JSON Web Token (JWT) to access the ``endpoint``.

For **retry attempts**

If something interrupts the job, you can define a maximum number of retry attempts.
For each retry, you can also define how long to wait between attempts.

.. list-table::
   :widths: 25 75
   :width: 100%

   * - ``attempts:`` 
     - Number of tries to complete the batch job before giving up.
   * - ``delay:`` 
     - The amount of time to wait between each attempt.

Sample YAML Description File for a ``keyrotate`` Job Type
---------------------------------------------------------

Use :mc:`mc batch generate` to create a basic ``keyrotate`` batch job for further customization.
The generated template uses ``"7d"`` for ``newerThan`` and ``olderThan`` and ``kmskey`` for the key-id filter; MinIO accepts both.
The sample below uses the equivalent ``"168h"`` and ``kmskeyid``.
Replace its placeholder values, such as ``"date"``, before you start the job.

.. literalinclude:: /includes/code/keyrotate.yaml
   :language: yaml