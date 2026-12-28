.. _minio-server-envvar-deprecated:

===================
Deprecated Settings
===================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page covers deprecated settings that control core behavior of the MinIO process. 

Settings on this page may be removed at any time.
Users should migrate to the recommended replacement at the earliest opportunity.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Environment Variables
---------------------

The following *environment variables* are deprecated.
They are listed here for historical reference only.

.. envvar:: MINIO_SECRET_KEY

   .. deprecated:: RELEASE.2021-04-22T15-44-28Z

   The secret key for the :ref:`root <minio-users-root>` user.

   This environment variable is *deprecated* in favor of the :envvar:`MINIO_ROOT_PASSWORD` environment variable.

   .. warning::

      :envvar:`MINIO_ACCESS_KEY` and :envvar:`MINIO_SECRET_KEY` must be set together: setting only one stops the server.
      With neither set, the :mc:`minio` binary defaults to ``minioadmin``; the MinIO container image does not start.

      **NEVER** use the default credentials in production environments.
      MinIO strongly recommends specifying a unique, long, and random :envvar:`MINIO_ACCESS_KEY` value for all environments.

.. envvar:: MINIO_ACCESS_KEY

   .. deprecated:: RELEASE.2021-04-22T15-44-28Z

   The access key for the :ref:`root <minio-users-root>` user.

         This environment variable is *deprecated* in favor of the :envvar:`MINIO_ROOT_USER` environment variable.

   .. warning::

      :envvar:`MINIO_ACCESS_KEY` and :envvar:`MINIO_SECRET_KEY` must be set together: setting only one stops the server.
      With neither set, the :mc:`minio` binary defaults to ``minioadmin``; the MinIO container image does not start.

      **NEVER** use the default credentials in production environments.
      MinIO strongly recommends specifying a unique, long, and random :envvar:`MINIO_ACCESS_KEY` value for all environments.

.. envvar:: MINIO_ACCESS_KEY_OLD

   .. deprecated:: RELEASE.2021-04-22T15-44-28Z

   MinIO no longer reads this variable.

   To perform root credential rotation, modify the :envvar:`MINIO_ROOT_USER` and :envvar:`MINIO_ROOT_PASSWORD` environment variables.

.. envvar:: MINIO_OPERATOR_DEPLOYMENT_NAME

   .. deprecated:: Operator 6.0.4

   The Operator no longer reads this variable.

   Specifies the namespace to create and use for Operator.

   When not specified, the default value is ``minio-operator``.

.. envvar:: MINIO_SECRET_KEY_OLD

   .. deprecated:: RELEASE.2021-04-22T15-44-28Z

   MinIO no longer reads this variable.

   To perform root credential rotation, modify the :envvar:`MINIO_ROOT_USER` and :envvar:`MINIO_ROOT_PASSWORD` environment variables.

Old Names Still Read
~~~~~~~~~~~~~~~~~~~~

MinIO still reads the following old names.
Use the replacement instead; where both are set, the entry says which one wins.

.. envvar:: MINIO_COMPRESS

   Replaced by :envvar:`MINIO_COMPRESSION_ENABLE`, which takes precedence, as does ``MINIO_COMPRESS_ENABLE``.

.. envvar:: MINIO_COMPRESS_ENABLE

   Replaced by :envvar:`MINIO_COMPRESSION_ENABLE`, which takes precedence.

.. envvar:: MINIO_COMPRESS_ALLOW_ENCRYPTION

   Replaced by :envvar:`MINIO_COMPRESSION_ALLOW_ENCRYPTION`, which takes precedence.

.. envvar:: MINIO_COMPRESS_EXTENSIONS

   Replaced by :envvar:`MINIO_COMPRESSION_EXTENSIONS`.
   The released MinIO does not apply the value of the old variable: it only applies the new one again.
   It names the old variable in a warning at start.

.. envvar:: MINIO_COMPRESS_MIMETYPES

   Replaced by :envvar:`MINIO_COMPRESSION_MIME_TYPES`.
   If set, the old variable takes precedence over the new one.

.. envvar:: MINIO_COMPRESS_MIME_TYPES

   Replaced by :envvar:`MINIO_COMPRESSION_MIME_TYPES`.
   If set, it takes precedence over the new variable and over ``MINIO_COMPRESS_MIMETYPES``.

.. envvar:: MINIO_SCANNER_DELAY

   Replaced by :envvar:`MINIO_SCANNER_SPEED`.
   The released MinIO always applies the speed setting, so this variable, ``MINIO_SCANNER_MAX_WAIT``, ``MINIO_SCANNER_CYCLE``, ``MINIO_CRAWLER_DELAY``, ``MINIO_CRAWLER_MAX_WAIT`` and the ``scanner delay``, ``max_wait`` and ``cycle`` keys have no effect.
   MinIO names each of them that is set in a warning at start, ``... no longer has any effect, use ...``.

   .. versionchanged:: RELEASE.2026-12-27T10-15-53Z.aursu.21

      Earlier releases give no warning, and an invalid value of one of these settings fails the configuration.

.. envvar:: MINIO_REGION

   Replaced by :envvar:`MINIO_SITE_REGION`.
   If set, the old variable takes precedence over the new one.
   The released MinIO ignores ``MINIO_REGION_NAME`` and names it in a warning at start.

.. envvar:: MINIO_ENDPOINTS

   Replaced by :envvar:`MINIO_VOLUMES`.
   MinIO reads it only when neither ``MINIO_ARGS`` nor :envvar:`MINIO_VOLUMES` is set.

.. envvar:: MINIO_POLICY_OPA_URL

   Replaced by :envvar:`MINIO_POLICY_PLUGIN_URL`, with ``MINIO_POLICY_OPA_AUTH_TOKEN`` replaced by :envvar:`MINIO_POLICY_PLUGIN_AUTH_TOKEN`.
   MinIO uses the OPA settings only when no access management plugin URL is set.
   The same applies to the ``policy_opa url`` and ``auth_token`` keys and to the older ``MINIO_IAM_OPA_URL`` and ``MINIO_IAM_OPA_AUTHTOKEN``, which take precedence over them.

.. envvar:: MINIO_ROOTDISK_THRESHOLD_SIZE

   Replaced by :envvar:`MINIO_ROOTDRIVE_THRESHOLD_SIZE`, which takes precedence.

.. envvar:: MINIO_LOGGER_HTTP_ENDPOINT

   Replaced by :envvar:`MINIO_LOGGER_WEBHOOK_ENDPOINT`.
   MinIO creates a server log webhook target from it, also with an ``_ID`` suffix.
   Such a target takes precedence over the ``logger_webhook`` settings of the same target.

.. envvar:: MINIO_AUDIT_LOGGER_HTTP_ENDPOINT

   Replaced by :envvar:`MINIO_AUDIT_WEBHOOK_ENDPOINT`.
   MinIO creates an audit log webhook target from it, also with an ``_ID`` suffix.
   Such a target takes precedence over the ``audit_webhook`` settings of the same target.

.. envvar:: MINIO_DELETE_CLEANUP_INTERVAL

   Replaced by :envvar:`MINIO_API_DELETE_CLEANUP_INTERVAL`, which takes precedence.

.. envvar:: MINIO_API_TRANSITION_WORKERS

   Replaced by :envvar:`MINIO_ILM_TRANSITION_WORKERS`.
   This variable and the ``api transition_workers`` key, ``100`` by default, apply only when the ILM setting is not set.
