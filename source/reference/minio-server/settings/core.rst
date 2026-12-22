.. _minio-server-envvar-core:

=============
Core Settings
=============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page covers settings that control core behavior of the MinIO process.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

MinIO Server CLI Options
------------------------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_OPTS

   .. tab-item:: Configuration Setting
      :sync: config

      There is no configuration setting for this variable, as these settings apply at server startup.

*Optional*

Set a string of :ref:`parameters <minio-server-parameters>` to use when starting the MinIO Server.

For Unix-like systems using the recommended MinIO ``systemd`` service, use the ``/etc/default/minio`` file and create an environment variable ``MINIO_OPTS`` for specifying parameters to append to the ``minio`` systemd process:

.. code-block:: shell
   :class: copyable
   
   # Editing /etc/default/minio

   MINIO_OPTS=' --console-address=":9001" --ftp="address=:8021" --ftp="passive-port-range=30000-40000" '

For systems running ``minio`` on the command line, ``MINIO_OPTS`` is optional.
To use it, declare the environment variable using standard shell semantics, then reference the environment variable when starting up the MinIO Server:

.. code-block:: shell
   :class: copyable

   export MINIO_OPTS=' --console-address=":9001" --ftp="address=:8021" --ftp="passive-port-range=30000-40000" '

   minio server $MINIO_OPTS ...

   # The above is equivalent to running the following:
   # minio server --console-address=":9001" \
   #              --ftp="address=:8021"     \
   #              --ftp="passive-port-range=30000-40000"

.. important::

   The ``minio server`` command does not read ``$MINIO_OPTS`` directly.
   The variable only functions if used as described above.

Storage Volumes
---------------

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_VOLUMES

         The directories or drives the :mc:`minio server` process uses as the storage backend.

         Functionally equivalent to setting :mc-cmd:`minio server DIRECTORIES`.
         Use this value when configuring MinIO to run using an environment file.

         If ``MINIO_ARGS`` is set, MinIO reads the storage arguments from it instead.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Environment Variable File Path
------------------------------

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_CONFIG_ENV_FILE

         Specifies the full path to the file the MinIO server process uses for loading environment variables.

         For ``systemd``-managed files, set this value to the path of the environment file (``/etc/default/minio``) to direct MinIO to reload changes to that file when using :mc-cmd:`mc admin service restart` to restart the deployment.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Workers for Expiration
----------------------

See :envvar:`MINIO_ILM_EXPIRATION_WORKERS` in :ref:`minio-server-envvar-ilm`.

Domain
------

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_DOMAIN

         Enables Virtual Host-style requests to the MinIO deployment.
         Set the value to the Fully Qualified Domain Name (FQDN) for MinIO to accept incoming virtual host requests.
         Separate several domains with commas, such as ``minio.example.net,s3.example.net``.

         MinIO does not start if a value is not a valid domain name, or if one domain lies under another in the list, such as ``example.net,minio.example.net``.

         Omitting this setting directs MinIO to only accept the default path-style requests.

         For example, consider a MinIO deployment with an assigned FQDN of ``minio.example.net``.

         - With path-style lookups, applications can access the bucket using its full path as ``minio.example.net/mybucket``.
         - With virtual-host lookups, application can access the bucket as a virtual host as ``mybucket.minio.example.net/``.

         .. important::

            If you configure ``MINIO_DOMAIN``, you **must** consider all subdomains of the specified FQDN as exclusively assigned for use as bucket names.
            Any MinIO services which conflict with those domains, such as replication targets, may exhibit unexpected or undesired behavior as a result of the collision.

            For example, if setting ``MINIO_DOMAIN=minio.example.net``, you **cannot** assign any subdomains of ``minio.example.net`` (in the form of ``*.minio.example.net``) to any MinIO service or target.
            This includes hostnames for use with :ref:`bucket <minio-bucket-replication>`, :ref:`batch <minio-batch-framework-replicate-job>`, or :ref:`site replication <minio-site-replication-overview>`.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Server URL
----------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SERVER_URL

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

The URL of the MinIO Server, such as ``https://minio.example.net:9000``, that the embedded MinIO Console uses for connecting to it.
Use the `fully qualified domain name <https://en.wikipedia.org/wiki/Fully_qualified_domain_name>`__ (FQDN) of the host.

For the Console to function correctly, the MinIO server URL *must* be the FQDN of the host, resolveable, and reachable.

If the specified value does not resolve to the MinIO server, logins via the MinIO Console fail and return a network error after a wait period.
Older versions of the Console may return a generic 'Invalid Login' error instead.
Unset the value *or* address the FQDN resolution issue to allow Console logins to proceed.
This setting may be required if:

- The MinIO Server uses a TLS certificate that does not include the host local IP(s) in the certificate Subject Alternative Name (SAN).

or

- The Console must use a specific hostname to connect or reference the MinIO Server, such as due to a reverse proxy or similar configuration.

MinIO also uses the value as the API endpoint in its startup message, as the ``x-minio-origin-endpoint`` element of bucket notification events, and as the host of the presigned URLs it sends to :ref:`Object Lambda <minio-server-envvar-object-lambda-webhook>` functions.

Public IPs
----------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_PUBLIC_IPS

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

A comma-separated list of IP addresses or host names that MinIO publishes for its buckets in the shared bucket DNS of a federated deployment (:ref:`etcd <minio-server-envvar-etcd>` with :envvar:`MINIO_DOMAIN`).
MinIO resolves host names to their addresses.

When not set, MinIO publishes the IPv4 addresses of the local interfaces and the host names of its endpoints.

DNS Webhook
-----------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_DNS_WEBHOOK_ENDPOINT

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

The URL of a webhook that maintains bucket DNS records, as an alternative to etcd.
When a bucket is created, MinIO sends ``POST <URL>?bucket=<name>&delete=false``; when it is removed, ``delete=true``.
If the URL contains a user and password (``https://user:password@host/path``), MinIO signs each request with a bearer token: an HS512 JWT whose issuer is the user, signed with the password.

Root Drive Threshold
--------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ROOTDRIVE_THRESHOLD_SIZE

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

MinIO refuses to use a drive that is on the root file system.
Set a size (for example ``100GiB``) to replace the check: MinIO then treats every drive of that size or smaller as a root drive.

Synchronous Writes
------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_FS_OSYNC

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Set to ``on`` to open object files on the drives with ``O_SYNC``, so each write reaches the drive before it returns.

Defaults to ``off``.

Object Lock NTP Server
----------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_NTP_SERVER

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

The NTP server, as ``host`` or ``host:port``, that MinIO asks for the current time when it decides whether an :ref:`object lock retention <minio-object-locking>` has expired.
If the server does not answer, MinIO keeps the object retained.

When not set, MinIO uses the system clock.

In-place Update
---------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_UPDATE

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Set to ``off`` to refuse :mc-cmd:`mc admin update` on this deployment and to drop the update notice from the startup messages.

.. versionchanged:: RELEASE.2026-12-18T14-49-06Z.aursu.18

   ``off`` also closes the internode routes that verify and commit an update.

Defaults to ``on``.

Update Mirrors
--------------

*Optional*

.. versionadded:: RELEASE.2026-12-18T14-49-06Z.aursu.18

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_UPDATE_MIRROR_URLS

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

The mirrors :mc-cmd:`mc admin update` may update this deployment from, as HTTPS URL prefixes separated by commas, for example ``https://mirror.example.net/minio/``.

The server accepts the mirror URL of :mc-cmd:`mc admin update` only if it lies under one of these prefixes: the same host and port, and a path at or below the prefix path.
Each server checks the binary URL against its own list, so set the same value on every server.
An entry must be an ``https`` URL without credentials, query or fragment, and without ``.`` or ``..`` path segments; one invalid entry makes the server refuse every mirror.
A redirect of a mirror must also stay under one of the prefixes.
The value is read as it is; an ``env://`` value is refused.

Not set by default: the servers then update only from the fork's release feed, and a mirror URL is refused.

Synchronous Boot
----------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SYNC_BOOT

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Set to ``on`` to hold all S3 and admin API requests at startup until the configuration, IAM and bucket metadata are loaded.
MinIO warns when this takes longer than five minutes.

Defaults to ``off``.

TLS Private Key Password
------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_CERT_PASSWD

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

The password of an encrypted (PEM ``Proc-Type: 4,ENCRYPTED``) TLS private key in the :ref:`certificates directory <minio-tls>`.
MinIO also passes it to the embedded Console.

.. _minio-scanner-speed-options:

Scanner Speed
-------------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SCANNER_SPEED

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: scanner speed
         :delimiter: " "

Manage the maximum wait period for the :ref:`scanner <minio-concepts-scanner>` when balancing MinIO read/write performance to scanner processes.

.. include:: /includes/common/scanner.rst
   :start-after: start-scanner-speed-values
   :end-before: end-scanner-speed-values

Scanner Idle Speed
------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SCANNER_IDLE_SPEED

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Whether the scanner keeps the pauses set by :envvar:`MINIO_SCANNER_SPEED`.

- ``on`` - the scanner pauses between folders and objects as the speed setting says.
- ``off`` - the scanner does not pause and runs at full speed, whatever the speed setting.

Defaults to ``on``.

Data Compression
----------------

The following section documents settings for enabling data compression for objects.
See :ref:`minio-data-compression` for tutorials on using these configuration settings.

MinIO compresses a new object when its extension matches :mc-conf:`~compression.extensions` **or** its ``Content-Type`` matches :mc-conf:`~compression.mime_types`.
With both lists empty, MinIO compresses every object.
The :ref:`excluded types <minio-data-compression-excluded-types>` are never compressed, whatever the lists say.
An object uploaded with server-side encryption is compressed only with :mc-conf:`~compression.allow_encryption` set to ``on``.

All of the settings in this section fall under the following top-level key:

.. mc-conf:: compression

Enable Compression
~~~~~~~~~~~~~~~~~~

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_COMPRESSION_ENABLE

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: compression enable
         :delimiter: " "

*Optional*

Set to ``on`` to enable data compression for new objects.
Defaults to ``off``.

Enabling or disabling data compression does not change existing objects.

Allow Encryption
~~~~~~~~~~~~~~~~

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_COMPRESSION_ALLOW_ENCRYPTION

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: compression allow_encryption
         :delimiter: " "

*Optional*

Set to ``on`` to encrypt objects after compressing them.
Defaults to ``off``.

.. admonition:: Encrypting compressed objects may compromise security
   :class: warning

   MinIO strongly recommends against encrypting compressed objects.
   If you require encryption, carefully evaluate the risk of potentially leaking information about the contents of encrypted objects.

Compression Extensions
~~~~~~~~~~~~~~~~~~~~~~

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_COMPRESSION_EXTENSIONS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: compression extensions
         :delimiter: " "

*Optional*

Comma-separated list of the file extensions to compress.
Setting a new list of file extensions replaces the previously configured list.
Defaults to ``".txt,.log,.csv,.json,.tar,.xml,.bin"``.
Separate the entries with commas and no spaces: MinIO keeps a space as part of the next entry.

.. versionchanged:: RELEASE.2024-03-15T01-07-19Z

   Specify ``"*"`` to direct MinIO to compress all supported file types.

MinIO does not support compressing file types on the :ref:`Excluded File Types <minio-data-compression-excluded-types>` list, even if explicitly specified in this argument.

Compression MIME Types
~~~~~~~~~~~~~~~~~~~~~~

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_COMPRESSION_MIME_TYPES

   .. tab-item:: Configuration Variable
      :sync: config

      .. mc-conf:: compression mime_types
         :delimiter: " "

*Optional*

Comma-separated list of the MIME types to compress.
Setting	a new list of types replaces the previously configured list.
Defaults to ``"text/*,application/json,application/xml,binary/octet-stream"``.
Separate the entries with commas and no spaces: MinIO keeps a space as part of the next entry.

.. admonition:: Default excluded files
   :class: note

   Some	types of files cannot be significantly reduced in size.
   MinIO will *not* compress these, even if specified in an :mc-conf:`~compression.mime_types` argument.
   See :ref:`Excluded types <minio-data-compression-excluded-types>` for details.

Comments
~~~~~~~~

.. tab-set::

   .. tab-item:: Environment Variable

      This setting does not have an environment variable option.
      Use the configuration setting instead.

   .. tab-item:: Configuration Setting
      :selected:

      .. mc-conf:: compression comment
         :delimiter: " "

*Optional*

Specify a comment to associate with the data compression configuration.
Every configuration subsystem has this ``comment`` key; it is not an environment variable.

Erasure Stripe Size
-------------------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ERASURE_SET_DRIVE_COUNT

   .. tab-item:: Configuration Variable
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

*Optional*

The :ref:`erasure set size <minio-ec-basics>` to apply for all drives in a given :term:`server pool`.

If you set this value, you **must** do so *before* you initialize the cluster
The selected stripe size is **immutable** after the cluster has been initialized and affects any future server pools added to the cluster.


.. warning::

   **Do not** change the stripe size setting unless directed to by MinIO engineering.

   Changes to stripe size have significant impact to deployment functionality, availability, performance, and behavior.
   MinIO's stripe selection algorithms set appropriate defaults for the majority of workloads.
   Changing the stripe size from this default is unusual and generally not necessary or advised.

Maximum Object Versions
-----------------------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_OBJECT_MAX_VERSIONS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: api object_max_versions
         :delimiter: " "

*Optional*

Defines the default maximum versions to allow per object.

By default, MinIO allows up to the maximum value of an Int64 versions per object, or over 9.2 quintillion.

.. note::

   MinIO versions from ``RELEASE.2023-08-04T17-40-21Z`` to ``RELEASE.2024-03-26T22-10-45Z`` had a default limit of 10,000 object versions.
   This setting can be used to override that limit to another value.

Arbitrarily high versions per objects may cause performance degradation on some operations, such as ``LIST``.
This is especially true on systems running budget hardware or spinning drives (HDD).
Applications or workloads which produce thousands or more versions per object may require design or architecture review to mitigate potential performance degradations.

Setting a limit of no more than ``100`` should provide enough versions for most typical use cases.

Site Name
---------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SITE_NAME

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: site name
         :delimiter: " "

A name for the site, for example ``cal-rack0``.

Site Region
-----------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SITE_REGION

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: site region
         :delimiter: " "

The region of the deployment, for example ``us-west-1``.
MinIO uses it as the region in signatures, bucket locations, and ARNs.

Drive Max Timeout
-----------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_DRIVE_MAX_TIMEOUT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: drive max_timeout
         :delimiter: " "

The longest time a single call to a drive may take.
A call that takes longer fails.

Defaults to ``30s``.

Scanner Alert Excess Versions
-----------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SCANNER_ALERT_EXCESS_VERSIONS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: scanner alert_excess_versions
         :delimiter: " "

The scanner sends the :data:`s3:Scanner:ManyVersions` event for an object with at least this many versions.

Defaults to ``100``.

Scanner Alert Excess Folders
----------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SCANNER_ALERT_EXCESS_FOLDERS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: scanner alert_excess_folders
         :delimiter: " "

The scanner sends the :data:`s3:Scanner:BigPrefix` event for a prefix with more than this many sub-prefixes in an erasure set.

Defaults to ``50000``.

Batch Replication Workers Wait
------------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_BATCH_REPLICATION_WORKERS_WAIT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: batch replication_workers_wait
         :delimiter: " "

The longest pause between objects of a replication :ref:`batch job <minio-batch-framework>`, to slow the job down.

Defaults to ``0ms``.

Batch Key Rotation Workers Wait
-------------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_BATCH_KEYROTATION_WORKERS_WAIT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: batch keyrotation_workers_wait
         :delimiter: " "

The longest pause between objects of a key rotation :ref:`batch job <minio-batch-framework>`, to slow the job down.

Defaults to ``0ms``.

Batch Expiration Workers Wait
-----------------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_BATCH_EXPIRATION_WORKERS_WAIT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: batch expiration_workers_wait
         :delimiter: " "

The longest pause between objects of a expiration :ref:`batch job <minio-batch-framework>`, to slow the job down.

Defaults to ``0ms``.

Callhome
--------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_CALLHOME_ENABLE

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: callhome enable
         :delimiter: " "

Set ``on`` to send a health diagnostics report of the deployment to MinIO SUBNET, MinIO's commercial support service, once per :envvar:`MINIO_CALLHOME_FREQUENCY`.
The upload uses the ``subnet`` settings below.

Defaults to ``off``.

Callhome Frequency
------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_CALLHOME_FREQUENCY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: callhome frequency
         :delimiter: " "

The time between two callhome reports.

Defaults to ``24h``.

SUBNET License
--------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SUBNET_LICENSE

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: subnet license
         :delimiter: " "

The MinIO SUBNET license of the deployment.

SUBNET API Key
--------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SUBNET_API_KEY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: subnet api_key
         :delimiter: " "

The MinIO SUBNET API key of the deployment.

SUBNET Proxy
------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_SUBNET_PROXY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: subnet proxy
         :delimiter: " "

The HTTP(S) proxy URL MinIO uses to reach SUBNET.
