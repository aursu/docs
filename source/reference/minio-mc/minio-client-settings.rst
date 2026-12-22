.. _minio-server-envvar-mc:

=====================
MinIO Client Settings
=====================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page covers settings for the :ref:`MinIO Client <minio-client>`. 

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

Settings
--------

Host Credentials
~~~~~~~~~~~~~~~~

Use this setting to add a temporary alias to use for `mc` commands.
For example, for use with scripting.

The temporary alias uses the :aws-docs:`AWS s3v4 signature <IAM/latest/UserGuide/reference_sigv.html>`.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_HOST_<ALIAS>

         Replace ``<ALIAS>`` at the end of the environment variable with the ``alias`` to set the host for.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

      Use :mc:`mc alias set` to configure an :ref:`alias <alias>`.

Examples
++++++++

**Static Credentials**

.. tab-set::

   .. tab-item:: Syntax

      .. code-block:: shell
         :class: copyable
      
         export MC_HOST_<alias>=https://<Access Key>:<Secret Key>@<YOUR-S3-ENDPOINT>

   .. tab-item:: Example

      .. code-block:: shell
         :class: copyable

         export MC_HOST_myalias=http://minioadmin:minioadmin@localhost:9000

**Security Token Service (STS) Credentials**

.. tab-set::

   .. tab-item:: Syntax

      .. code-block:: shell
         :class: copyable
         
         export MC_HOST_<alias>=https://<Access Key>:<Secret Key>:<Session Token>@<YOUR-S3-ENDPOINT>

   .. tab-item:: Example

      .. code-block:: shell
         :class: copyable

         export MC_HOST_myalias=http://minioadmin:minioadmin:eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3NLZXkiOiJOVUlCT1JaWVRWMkhHMkJNUlNYUiIsImF1ZCI6IlBvRWdYUDZ1Vk80NUlzRU5SbmdEWGo1QXU1WWEiLCJhenAiOiJQb0VnWFA2dVZPNDVJc0VOUm5nRFhqNUF1NVlhIiwiZXhwIjoxNTM0ODk2NjI5LCJpYXQiOjE1MzQ4OTMwMjksImlzcyI6Imh0dHBzOi8vbG9jYWxob3N0Ojk0NDMvb2F1dGgyL3Rva2VuIiwianRpIjoiNjY2OTZjZTctN2U1Ny00ZjU5LWI0MWQtM2E1YTMzZGZiNjA4In0.eJONnVaSVHypiXKEARSMnSKgr-2mlC2Sr4fEGJitLcJF_at3LeNdTHv0_oHsv6ZZA3zueVGgFlVXMlREgr9LXA@localhost:9000

STS Service
~~~~~~~~~~~

.. versionadded:: mc RELEASE.2023-11-06T04-19-23Z

Use this setting to add an STS endpoint to use for `mc` commands.

.. versionchanged:: mc RELEASE.2023-12-02T02-03-28Z 

Supports adding multiple environment variables by alias.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_STS_ENDPOINT_<alias>

      .. code-block:: shell

         export MC_STS_ENDPOINT_myalias=https://sts.minio-operator.svc.cluster.local:4223/sts/ns-1 

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Web Token Identity
~~~~~~~~~~~~~~~~~~

.. versionadded:: mc RELEASE.2023-11-06T04-19-23Z

Use this setting to add a web token identity to use for `mc` commands.

.. versionchanged:: mc RELEASE.2023-12-02T02-03-28Z 

Supports adding multiple environment variables by alias.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_WEB_IDENTITY_TOKEN_FILE_<alias>

      .. code-block:: shell

         export MC_WEB_IDENTITY_TOKEN_FILE_myalias=/var/run/secrets/sts.min.io/serviceaccount/token

      With the Operator's STS endpoint, the token must be a projected service account token with the audience ``sts.min.io``.
      The Operator refuses the pod's default token at ``/var/run/secrets/kubernetes.io/serviceaccount/token``.
      See :ref:`minio-sts-operator` for the projected volume.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Configuration Directory
~~~~~~~~~~~~~~~~~~~~~~~

Specify the path to the configuration folder the MinIO Client should use.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_CONFIG_DIR

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Progress Bar
~~~~~~~~~~~~

Disable the MinIO Client progress bar.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_QUIET

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Pager
~~~~~

.. versionadded:: mc RELEASE.2024-04-29T09-56-05Z

Disable the pager functionality of the MinIO Client in the CLI.
When used, output prints to raw ``STDOUT`` instead.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_DISABLE_PAGER

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Color Theme
~~~~~~~~~~~

Disable the color theme used for MinIO Client output.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_NO_COLOR

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option


JSON
~~~~

Enable formatting the output as JSON lines.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_JSON

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Debug
~~~~~

Enable the debug output.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_DEBUG

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Disable SSL
~~~~~~~~~~~

Disable SSL certificate verification.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_INSECURE

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Limit Download Bandwidth
~~~~~~~~~~~~~~~~~~~~~~~~

Limit the download bandwidth the MinIO Client uses for certain commands.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_LIMIT_DOWNLOAD

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

If not specified, the MinIO Client uses all available bandwidth.

Limit client-side download rates to no more than the specified rate in KiB/s, MiB/s, or GiB/s. This affects only the download from the local device running the MinIO Client. Valid units include:

- B for bytes
- K for kilobytes
- M for megabytes
- G for gigabytes
- Ki for kibibytes
- Mi for mibibytes
- Gi for gibibytes

For example, to limit download rates to no more than 1 GiB/s, use the following on a Linux system:

.. code-block:: shell
   :class: copyable

   export MC_LIMIT_DOWNLOAD=1G

Refer to your operating system instructions for equivalent commands on non-Linux systems.

Limit Upload Bandwidth
~~~~~~~~~~~~~~~~~~~~~~

Limit the upload bandwidth the MinIO Client uses for certain commands.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_LIMIT_UPLOAD

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

If not specified, the MinIO Client uses all available bandwidth.

Limit client-side upload rates to no more than the specified rate in KiB/s, MiB/s, or GiB/s. This affects only the upload from the local device running the MinIO Client. Valid units include:

- B for bytes
- K for kilobytes
- M for megabytes
- G for gigabytes
- Ki for kibibytes
- Mi for mibibytes
- Gi for gibibytes

For example, to limit upload rates to no more than 1 GiB/s, use the following on a Linux system:

.. code-block:: shell
   :class: copyable

   export MC_LIMIT_UPLOAD=1G

Refer to your operating system instructions for equivalent commands on non-Linux systems.

SSE-KMS Encryption
~~~~~~~~~~~~~~~~~~

Encrypt and decrypt options using :ref:`SSE-KMS <minio-sse-data-encryption>` with server managed keys.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_ENC_KMS

         Specify the key with the :envvar:`MC_ENC_KMS` environment variable.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

SSE-S3 Encryption
~~~~~~~~~~~~~~~~~

Encrypt and decrypt options using :ref:`SSE-S3 <minio-sse-data-encryption>` with the server's default key.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_ENC_S3

         Specify the ``alias/prefix`` paths on which to use SSE-S3 encryption, such as ``myminio/mybucket/``.
         The value takes no key: the server encrypts with its default key.
         Separate several paths with commas.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Configuration File for Aliases
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

Read aliases from a file at start-up, in addition to the ``config.json`` aliases.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_CONFIG_ENV_FILE

         Each line of the file is ``MC_HOST_<alias>=<URL>`` or ``<alias>=<URL>``, with the URL in the :envvar:`MC_HOST_<ALIAS>` format.
         :program:`mc` stops with an error if the file cannot be read or a line cannot be parsed.

      .. code-block:: shell

         export MC_CONFIG_ENV_FILE=/etc/mc/aliases.env

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

STS Role
~~~~~~~~

Use these settings with :envvar:`MC_STS_ENDPOINT_<alias>` and :envvar:`MC_WEB_IDENTITY_TOKEN_FILE_<alias>`.
:program:`mc` reads them only when both of those are set for the alias.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_ROLE_ARN_<alias>

         The ARN of the role to assume, passed as ``AWS_ROLE_ARN``.

      .. envvar:: MC_ROLE_SESSION_NAME_<alias>

         The role session name, passed as ``AWS_ROLE_SESSION_NAME``.
         Defaults to a random ``mc-session-name-`` value.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Resolve Host Names
~~~~~~~~~~~~~~~~~~

Resolve a host name to a fixed IP address, as the ``--resolve`` global flag does.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_RESOLVE

         Specify ``HOST[:PORT]=IP``. Separate several values with commas.

      .. code-block:: shell

         export MC_RESOLVE=minio.local:9000=10.10.75.1

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Region
~~~~~~

The region :program:`mc` uses for S3 requests.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_REGION

         Falls back to ``AWS_REGION``.
         If neither is set, :program:`mc` finds the region of each bucket from the server.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Multipart Uploads
~~~~~~~~~~~~~~~~~

Part size and parallelism of multipart uploads in :mc:`mc cp`, :mc:`mc mirror` and :mc:`mc put`, when the command gets no such flag.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_UPLOAD_MULTIPART_SIZE

         The size of each part, such as ``16MiB``.
         If not set, the part size is chosen from the object size.

      .. envvar:: MC_UPLOAD_MULTIPART_THREADS

         The number of parts to upload in parallel. Defaults to ``4``.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Update Check
~~~~~~~~~~~~

Control the check for a newer :program:`mc` release and the verification of :mc:`mc update` downloads.

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MC_UPDATE

         Run without a command, :program:`mc` checks for a newer release.
         The check is skipped only when both ``MC_UPDATE`` and ``MINIO_UPDATE`` are ``off``; ``MC_UPDATE=off`` alone does not stop it.

      .. envvar:: MC_UPDATE_MINISIGN_PUBKEY

         The minisign public key that :mc:`mc update` uses to verify a downloaded release.
         Defaults to the release signing key built into :program:`mc`.

   .. tab-item:: Configuration Setting

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option
