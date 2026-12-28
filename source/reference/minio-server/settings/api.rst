.. _minio-server-envvar-api:

============
API Settings
============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page documents the ``api`` settings, which control the handling of S3 API requests.
MinIO applies a change made with :mc:`mc admin config set` without a restart.

The following ``api`` settings are documented on other pages:

- :envvar:`MINIO_API_ROOT_ACCESS` in :ref:`minio-server-envvar-root`
- :envvar:`MINIO_API_OBJECT_MAX_VERSIONS` in :ref:`minio-server-envvar-core`
- :envvar:`MINIO_API_SYNC_EVENTS` in :ref:`minio-server-envvar-notifications`
- ``transition_workers``: use :envvar:`MINIO_ILM_TRANSITION_WORKERS`, which takes precedence.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Requests Max
------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_REQUESTS_MAX

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api requests_max
         :delimiter: " "

The maximum number of concurrent S3 API requests for the whole deployment.
MinIO divides the value by the number of nodes.
A request beyond the limit fails at once with ``429 Too Many Requests``.

When not set, or ``0``, each node computes its own limit from the memory available to it and the erasure set size.

Cluster Deadline
----------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_CLUSTER_DEADLINE

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api cluster_deadline
         :delimiter: " "

The time the cluster health checks (``/minio/health/cluster``) wait for an answer.

Defaults to ``10s``.

CORS Allow Origin
-----------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_CORS_ALLOW_ORIGIN

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api cors_allow_origin
         :delimiter: " "

A comma-separated list of origins allowed for cross-origin (CORS) requests.

Defaults to ``*``.

Signature V2
------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_SIGNATURE_V2

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api signature_v2
         :delimiter: " "

.. versionadded:: RELEASE.2026-12-24T09-32-06Z.aursu.20

Set to ``off`` to refuse requests signed with AWS Signature Version 2: in the ``Authorization`` header, as presigned URLs and as ``POST`` forms.
MinIO then answers them with ``400 InvalidRequest``, as AWS does.

Defaults to ``on``.
A later release makes ``off`` the default: if your clients do not use Signature V2, set it to ``off`` now.
See :ref:`minio-s3-request-signing` for what MinIO refuses in Signature V2 requests while it accepts them.

Remote Transport Deadline
-------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_REMOTE_TRANSPORT_DEADLINE

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api remote_transport_deadline
         :delimiter: " "

The deadline for requests that a federated deployment proxies to another deployment.

Defaults to ``2h``.

List Quorum
-----------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_LIST_QUORUM

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api list_quorum
         :delimiter: " "

How many drives must agree on a listing.
Valid values are ``strict``, ``optimal``, ``reduced``, ``disk``, and ``auto``.

Defaults to ``strict``.

Replication Priority
--------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_REPLICATION_PRIORITY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api replication_priority
         :delimiter: " "

How many workers :ref:`bucket replication <minio-bucket-replication>` uses.
Valid values are ``slow``, ``fast``, and ``auto``, which adds workers as the queue grows.

Defaults to ``auto``.

Replication Max Workers
-----------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_REPLICATION_MAX_WORKERS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api replication_max_workers
         :delimiter: " "

The upper limit of replication workers, whatever the priority.

Defaults to ``500``.

Replication Max Large Workers
-----------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_REPLICATION_MAX_LRG_WORKERS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api replication_max_lrg_workers
         :delimiter: " "

The upper limit of the workers that replicate objects of 128 MiB or more.

Defaults to ``10``.

Stale Uploads Expiry
--------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_STALE_UPLOADS_EXPIRY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api stale_uploads_expiry
         :delimiter: " "

MinIO removes incomplete multipart uploads older than this duration.

Defaults to ``24h``.

Stale Uploads Cleanup Interval
------------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_STALE_UPLOADS_CLEANUP_INTERVAL

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api stale_uploads_cleanup_interval
         :delimiter: " "

How often MinIO looks for incomplete multipart uploads to remove.

Defaults to ``6h``.

Delete Cleanup Interval
-----------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_DELETE_CLEANUP_INTERVAL

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api delete_cleanup_interval
         :delimiter: " "

How often MinIO removes deleted data from the ``.trash`` folder of each drive.

Defaults to ``5m``.

O_DIRECT
--------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_ODIRECT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api odirect
         :delimiter: " "

Whether MinIO uses ``O_DIRECT`` for writes where it otherwise would.
Do not turn it off without testing first.

MinIO stops using ``O_DIRECT`` when this setting is ``off`` (also ``false``, ``0`` or ``disabled``), or when ``MINIO_API_DISABLE_ODIRECT`` (``api disable_odirect``) is ``on``.
Any other value keeps it on.

.. versionchanged:: RELEASE.2026-12-27T10-15-53Z.aursu.21

   Earlier releases stop using ``O_DIRECT`` only when this setting is ``off`` **and** ``MINIO_API_DISABLE_ODIRECT`` is ``on``; either one alone has no effect, and ``mc admin config set`` cannot set the ``api disable_odirect`` key.

Defaults to ``on``.

Trusted Proxies
---------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_TRUSTED_PROXIES

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api trusted_proxies
         :delimiter: " "

A comma-separated list of IP addresses and CIDR prefixes of the proxies in front of MinIO.

MinIO uses the client address for the ``aws:SourceIp`` policy condition, the audit log, bucket notifications, and the login limits.
The client address is the address of the connection peer.
Only when the peer is a trusted proxy does MinIO take the client address from the :envvar:`MINIO_API_TRUSTED_PROXY_HEADER` header instead.
MinIO reads the header from the right, past every trusted proxy, and the first address that is not a trusted proxy is the client.

- List every proxy in front of MinIO, and nothing else.
  MinIO ignores a forwarding header from any other address, because its sender can write anything into it.
- Loopback and the nodes of the deployment are always trusted.
- A federated deployment or a site replication peer that forwards requests to this one is a proxy as well, and must be listed.

``none`` or an empty value lists no proxy.

Trusted Proxy Header
--------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_TRUSTED_PROXY_HEADER

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api trusted_proxy_header
         :delimiter: " "

The header the trusted proxies write the client address to: ``x-forwarded-for``, ``x-real-ip``, or ``forwarded`` (:rfc:`7239`).

Defaults to ``x-forwarded-for``.

Gzip Objects
------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_GZIP_OBJECTS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api gzip_objects
         :delimiter: " "

Set to ``on`` to let MinIO gzip-compress ``GetObject`` responses for clients that accept gzip.

Defaults to ``off``.

Secure Ciphers
--------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_SECURE_CIPHERS

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Set to ``off`` to also accept the TLS 1.2 cipher suites that MinIO leaves out by default: the CBC suites and those without ECDHE key exchange.
Use it only for clients that support no others.

Defaults to ``on``.

S3 Select Parquet
-----------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_SELECT_PARQUET

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Set to ``on`` to allow S3 Select queries on Parquet objects.
Without it MinIO refuses them with ``parquet format parsing not enabled on server``.

Defaults to ``off``.
