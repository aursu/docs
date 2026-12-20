====================
S3 API Compatibility
====================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page documents S3 APIs supported by MinIO Object Storage.
For reference documentation on any given API, see the corresponding documentation for Amazon S3.

.. important::

   MinIO strongly recommends using an :ref:`S3-Compatible SDK <minio-drivers>` for performing object storage operations.

.. _minio-s3-request-signing:

Request Signing
---------------

MinIO acts only on the request parts a signature covers.
It refuses a request that carries a part the signature does not cover and that would change what the request does.

.. list-table::
   :header-rows: 1
   :widths: 40 60
   :width: 100%

   * - Request
     - Refused with
   * - A Signature V4 request, presigned, signed in the ``Authorization`` header or streamed in chunks, with an ``x-amz-*`` or ``x-minio-*`` header that its ``SignedHeaders`` does not list.
       ``x-amz-content-sha256`` is exempt: its value is part of the signature as the payload hash.
       ``X-Minio-Internal-*`` headers are set by the server and are exempt.
     - ``400 AccessDenied`` ("There were headers present in the request which were not signed")
   * - A signed request, Signature V4 or V2, that sends an ``x-amz-*`` or ``x-minio-*`` header more than once, whether the signature lists it or not.
       User metadata (``x-amz-meta-*``, ``x-minio-meta-*``), ``x-amz-trailer`` and ``x-amz-object-attributes`` may repeat; ``x-amz-meta-snowball-*`` and ``x-amz-meta-minio-*`` are settings and may not.
     - ``400 AccessDenied``
   * - A Signature V2 request, presigned or signed in the ``Authorization`` header, with a query parameter that selects an API Signature V2 does not sign (``accelerate``, ``attributes``, ``events``, ``lambdaArn``, ``object-lock``, ``policyStatus``, ``replication-check``, ``replication-metrics``, ``replication-reset``, ``replication-reset-status``, ``restore``: use Signature V4), with an ``x-minio-*`` header, with an ``x-amz-*``, ``x-minio-*`` or ``Content-Type`` query parameter not sent as the same signed header, or with a second ``Content-Type`` value.
     - ``400 AuthorizationQueryParametersError``, or ``400 AccessDenied`` for headers

The SDKs that MinIO checked sign every ``x-amz-*`` header they send and are not affected: minio-go (used by :mc:`mc`, the Console and the Operator) and botocore (boto3, the AWS CLI).
A proxy or CDN that adds an ``x-amz-*`` header after the client signed the request makes every such request fail; CloudFront, for example, adds ``X-Amz-Cf-Id``.
Remove such headers at the proxy before the request reaches MinIO.

Signature V2 signs ``?replication`` as minio-go does: a Signature V2 client that does not sign it gets ``SignatureDoesNotMatch``.

A ``POST`` policy upload writes a new object version.
It takes no ``versionId`` and no ``x-minio-source-*`` value from the URL or the headers, which the signed form does not cover.
A form that names SSE-C together with SSE-S3 or SSE-KMS is refused with ``400``.

.. versionchanged:: RELEASE.2026-12-17T22-36-52Z.aursu.17

   Unsigned ``x-amz-*`` headers on Signature V4 requests are refused.
   Earlier releases checked only ``x-amz-meta-*`` headers on presigned URLs, so a presigned upload URL with an added ``x-amz-copy-source`` header could copy any object its signer can read (CVE-2026-97731, CVE-2026-122267).

.. versionchanged:: RELEASE.2026-12-18T14-49-06Z.aursu.18

   Unsigned ``x-minio-*`` headers, repeated headers, the Signature V2 limits and the ``POST`` policy limits above.
   Earlier releases took the identity of a presigned Signature V2 URL from the first ``AWSAccessKeyId`` in its query and checked the signature with the last, so any user could act as another user, root included.

.. versionchanged:: RELEASE.2026-12-20T17-23-16Z.aursu.19

   The Signature V2 limits apply to Signature V2 in the ``Authorization`` header as well as to presigned URLs.
   :mc:`mc` with ``--api S3v2`` cannot run :mc:`mc retention` or :mc:`mc legalhold`, which first read the bucket's ``?object-lock`` configuration, and boto3 or the AWS CLI on Signature V2 cannot call ``GetBucketPolicyStatus`` or ``GetObjectAttributes``: use Signature V4.
   Earlier releases let a captured Signature V2 request be replayed within its 15-minute ``Date`` window with parts its signature does not cover, for example ``?object-lock`` to set a bucket's default retention.

Object APIs
-----------

- :s3-api:`CopyObject <API_CopyObject.html>`
- :s3-api:`DeleteObject <API_DeleteObject.html>`
- :s3-api:`DeleteObjects <API_DeleteObjects.html>`
- :s3-api:`DeleteObjectTagging <API_DeleteObjectTagging.html>`
- :s3-api:`GetObject <API_GetObject.html>`
- :s3-api:`GetObjectAttributes <API_GetObjectAttributes.html>`
- :s3-api:`GetObjectTagging <API_GetObjectTagging.html>`
- :s3-api:`HeadObject <API_HeadObject.html>`
- :s3-api:`ListObjects <API_ListObjects.html>`
- :s3-api:`ListObjectsV2 <API_ListObjectsV2.html>`
- :s3-api:`ListObjectVersions <API_ListObjectVersions.html>`
- :s3-api:`PutObject <API_PutObject.html>`
- :s3-api:`PutObjectTagging <API_PutObjectTagging.html>`
- :s3-api:`RestoreObject <API_RestoreObject.html>`
- :s3-api:`SelectObjectContent <API_SelectObjectContent.html>`

Object Locking
~~~~~~~~~~~~~~

- :s3-api:`GetObjectRetention <API_GetObjectRetention.html>`
- :s3-api:`PutObjectRetention <API_PutObjectRetention.html>`
- :s3-api:`GetObjectLegalHold <API_GetObjectLegalHold.html>`
- :s3-api:`PutObjectLegalHold <API_PutObjectLegalHold.html>`
- :s3-api:`GetObjectLockConfiguration <API_GetObjectLockConfiguration.html>`
- :s3-api:`PutObjectLockConfiguration <API_PutObjectLockConfiguration.html>`

Unsupported API Object Endpoints
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: text

   GetObjectAcl
   PutObjectAcl

Multipart Uploads
~~~~~~~~~~~~~~~~~

- :s3-api:`AbortMultipartUpload <API_AbortMultipartUpload.html>`
- :s3-api:`CompleteMultipartUpload <API_CompleteMultipartUpload.html>`
- :s3-api:`CreateMultipartUpload <API_CreateMultipartUpload.html>`
- :s3-api:`ListMultipartUploads <API_ListMultipartUploads.html>`
- :s3-api:`ListParts <API_ListParts.html>`
- :s3-api:`UploadPart <API_UploadPart.html>`
- :s3-api:`UploadPartCopy <API_UploadPartCopy.html>`

Differences from S3 APIs for Multipart Uploads
++++++++++++++++++++++++++++++++++++++++++++++

- ``ListMultipartUploads`` requires the exact object name as a prefix.
- The ``AbortIncompleteMultipartUpload`` lifecycle action is not supported with ``PutBucketLifecycle``.

Bucket APIs
-----------


- :s3-api:`CreateBucket <API_CreateBucket.html>`
- :s3-api:`DeleteBucket <API_DeleteBucket.html>`
- :s3-api:`DeleteBucketEncryption <API_DeleteBucketEncryption.html>`
- :s3-api:`DeleteBucketTagging <API_DeleteBucketTagging.html>`
- :s3-api:`GetBucketEncryption <API_GetBucketEncryption.html>`
- :s3-api:`GetBucketLocation <API_GetBucketLocation.html>`
- :s3-api:`GetBucketTagging <API_GetBucketTagging.html>`
- :s3-api:`GetBucketVersioning <API_GetBucketVersioning.html>`
- :s3-api:`HeadBucket <API_HeadBucket.html>`
- :s3-api:`ListBuckets <API_ListBuckets.html>`
- :s3-api:`ListDirectoryBuckets <API_ListDirectoryBuckets.html>`
- :s3-api:`PutBucketEncryption <API_PutBucketEncryption.html>`
- :s3-api:`PutBucketTagging <API_PutBucketTagging.html>`
- :s3-api:`PutBucketVersioning <API_PutBucketVersioning.html>`

Bucket Replication
~~~~~~~~~~~~~~~~~~

- :s3-api:`GetBucketReplication <API_GetBucketReplication.html>`
- :s3-api:`PutBucketReplication <API_PutBucketReplication.html>`
- :s3-api:`DeleteBucketReplication <API_DeleteBucketReplication.html>`

Bucket Lifecycle
~~~~~~~~~~~~~~~~

- :s3-api:`GetBucketLifecycle <API_GetBucketLifecycle.html>`
- :s3-api:`GetBucketLifecycleConfiguration <API_GetBucketLifecycleConfiguration.html>`
- :s3-api:`PutBucketLifecycle <API_PutBucketLifecycle.html>`
- :s3-api:`PutBucketLifecycleConfiguration <API_PutBucketLifecycleConfiguration.html>`
- :s3-api:`DeleteBucketLifecycle <API_DeleteBucketLifecycle.html>`

Bucket Notifications
~~~~~~~~~~~~~~~~~~~~

- :s3-api:`GetBucketNotification <API_GetBucketNotification.html>`
- :s3-api:`GetBucketNotificationConfiguration <API_GetBucketNotificationConfiguration.html>`
- :s3-api:`PutBucketNotification <API_PutBucketNotification.html>`
- :s3-api:`PutBucketNotificationConfiguration <API_PutBucketNotificationConfiguration.html>`

Bucket Policies
~~~~~~~~~~~~~~~

- :s3-api:`GetBucketPolicy <API_GetBucketPolicy.html>`
- :s3-api:`GetBucketPolicyStatus <API_GetBucketPolicyStatus.html>`
- :s3-api:`PutBucketPolicy <API_PutBucketPolicy.html>`
- :s3-api:`DeleteBucketPolicy <API_DeleteBucketPolicy.html>`

Unsupported API Bucket Operations
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: text

   GetBucketInventoryConfiguration
   PutBucketInventoryConfiguration
   DeleteBucketInventoryConfiguration
   PutBucketCors
   DeleteBucketCors
   GetBucketMetricsConfiguration
   PutBucketMetricsConfiguration
   DeleteBucketMetricsConfiguration
   PutBucketWebsite
   GetBucketLogging
   PutBucketLogging
   PutBucketAccelerateConfiguration
   DeleteBucketAccelerateConfiguration
   PutBucketRequestPayment
   DeleteBucketRequestPayment
   PutBucketAcl
   HeadBucketAcl
   GetPublicAccessBlock
   PutPublicAccessBlock
   DeletePublicAccessBlock
   GetBucketOwnershipControls
   PutBucketOwnershipControls
   DeleteBucketOwnershipControls
   GetBucketIntelligentTieringConfiguration
   PutBucketIntelligentTieringConfiguration
   ListBucketIntelligentTieringConfigurations
   DeleteBucketIntelligentTieringConfiguration
   GetBucketAnalyticsConfiguration
   PutBucketAnalyticsConfiguration
   ListBucketAnalyticsConfigurations
   DeleteBucketAnalyticsConfiguration
   CreateSession

MinIO alternatives for unsupported Bucket resources
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

- For calls to ``BucketACL`` or ``ObjectACL`` operations, use :ref:`Policies <minio-policy>`.
- Calls to ``BucketCORS`` operations are not needed: MinIO answers CORS requests for all buckets with the origins of the :mc-conf:`api cors_allow_origin` setting (:envvar:`MINIO_API_CORS_ALLOW_ORIGIN`), ``*`` by default.
- For calls to ``BucketWebsite`` operations, use ``caddy`` or ``nginx``.
- For calls to ``BucketAnalytics``, ``BucketMetrics``, or ``BucketLogging`` operations, use :ref:`Bucket Notifications <minio-bucket-notifications>`.
