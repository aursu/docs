.. _minio-server-envvar-root:

====================
Root Access Settings
====================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page covers settings that control root (superuser) access for the MinIO process. 
The root user has complete access and permissions to perform operations on the MinIO deployment.

Root User and Root Password are required even if you use the :kes-docs:`MinIO Key Encryption Service <>` or other key management utility.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Root User
---------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ROOT_USER

         The access key for the :ref:`root <minio-users-root>` user.

      .. warning::
   
         If :envvar:`MINIO_ROOT_USER` and :envvar:`MINIO_ROOT_PASSWORD` are unset, the :mc:`minio` binary defaults to ``minioadmin``; the MinIO container image does not start.
   
         **NEVER** use the default credentials in production environments.
         MinIO strongly recommends specifying a unique, long, and random :envvar:`MINIO_ROOT_USER` value for all environments.

   .. tab-item:: Configuration Setting
      :sync: config

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Root Password
-------------

.. tab-set::

   .. tab-item:: Environment Variable
      :selected:

      .. envvar:: MINIO_ROOT_PASSWORD

         The secret key for the :ref:`root <minio-users-root>` user.

      .. warning::

         If :envvar:`MINIO_ROOT_USER` and :envvar:`MINIO_ROOT_PASSWORD` are unset, the :mc:`minio` binary defaults to ``minioadmin``; the MinIO container image does not start.

         **NEVER** use the default credentials in production environments.
         MinIO strongly recommends specifying a unique, long, and random :envvar:`MINIO_ROOT_PASSWORD` value for all environments.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Root User File
--------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ROOT_USER_FILE

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

The path of a file that holds the root user name.
A path relative to ``/run/secrets/``, as Docker and Podman mount secrets, also works.
MinIO uses the file in place of :envvar:`MINIO_ROOT_USER`.

The older ``MINIO_ACCESS_KEY_FILE`` and ``MINIO_SECRET_KEY_FILE`` work the same way; if both kinds are set, the root user and password files take precedence.
The MinIO container image sets all four variables to ``access_key`` and ``secret_key`` in ``/run/secrets/``.

Root Password File
------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_ROOT_PASSWORD_FILE

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

The path of a file that holds the root password.
A path relative to ``/run/secrets/`` also works.
MinIO uses the file in place of :envvar:`MINIO_ROOT_PASSWORD`.

.. warning::

   If a credential file named this way does not exist and no other root credentials are set, MinIO refuses to start with the default credentials and lists the missing files.
   A missing file is not an error when the credentials come from elsewhere, such as :envvar:`MINIO_ROOT_USER` and :envvar:`MINIO_ROOT_PASSWORD`.
   An empty file always stops the server.

   .. versionchanged:: RELEASE.2026-12-14T23-54-00Z.aursu.16

      Earlier releases ignore a missing or empty file: with no other root credentials, the server starts with the default credentials ``minioadmin`` / ``minioadmin`` and only logs a warning.

.. _minio-disable-root-access:

Root Access
-----------

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_API_ROOT_ACCESS

   .. tab-item:: Configuration Setting
      :sync: config
  
      .. mc-conf:: api root_access
         :delimiter: " "

.. versionadded:: MinIO Server RELEASE.2023-05-04T21-44-30Z

Specify ``on`` to enable and ``off`` to disable the :ref:`root <minio-users-root>` user account.
Disabling the root service account also disables all service accounts associated with root, excluding those used by site replication.
Defaults to ``on``.

.. important::

   If you disable root API access with this setting, you **must** still set a root user and a root password for internal use.

Ensure you have at least one other admin user, such as one with the :userpolicy:`consoleAdmin` policy, before disabling the root account.
If you do not have another admin user, disabling the root account locks administrative access to the deployment.

You can use this variable to temporarily override the configuration setting and re-enable root access to the deployment.

To reset after an unintentional lock, set :envvar:`MINIO_API_ROOT_ACCESS` ``on`` to override this setting and temporarily re-enable the root account.
You can then change this setting to ``on`` *or* make the necessary user/policy changes to ensure normal administrative access through other non-root accounts.

Unique Root Credentials
-----------------------

.. include:: /includes/common/common-deploy.rst
   :start-after: start-common-deploy-create-unique-root-credentials 
   :end-before: end-common-deploy-create-unique-root-credentials