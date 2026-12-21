.. _minio-server-envvar-login-limits:

====================
Login Limit Settings
====================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

This page documents the limits MinIO puts on failed logins, against password guessing.
MinIO applies a change to ``identity_builtin`` made with :mc:`mc admin config set` without a restart; a change to ``identity_ldap`` needs a restart.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Where the Limits Apply
----------------------

- The ``identity_builtin`` limits apply to password logins of MinIO users, service accounts, and the root user over :ref:`SFTP and FTP <minio-ftp>`.
  S3 requests are signed and are not logins.
- The ``identity_ldap`` limits apply to every login of an Active Directory/LDAP user: the :ref:`AssumeRoleWithLDAPIdentity <minio-sts-assumerolewithldapidentity>` STS endpoint, the MinIO Console, SFTP, and FTP.

The nodes of a deployment share the failures they count.
MinIO counts failures by account and by the client address, see :envvar:`MINIO_API_TRUSTED_PROXIES` for MinIO behind a proxy.

Built-in Users
--------------

Backoff
~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_BUILTIN_LOGIN_BACKOFF

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_builtin login_backoff
         :delimiter: " "

The wait after a failed login before the same account may try again from the same client address.

Defaults to ``1s``.

Backoff Factor
~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_BUILTIN_LOGIN_BACKOFF_FACTOR

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_builtin login_backoff_factor
         :delimiter: " "

The factor the wait grows by after every further failure in a row.
``1`` keeps the wait at the backoff.

Defaults to ``2``.

Max Failures
~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_BUILTIN_LOGIN_MAX_FAILURES

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_builtin login_max_failures
         :delimiter: " "

The failed logins in a row that lock the account out for that client address.
``0`` turns this limit off.

Defaults to ``10``.

Lockout
~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_BUILTIN_LOGIN_LOCKOUT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_builtin login_lockout
         :delimiter: " "

How long a lockout lasts.
MinIO also forgets the failures this long after the last wait ended.
``0s`` forgets the failures at once, which in effect turns this limit off.

Defaults to ``15m``.

Max Accounts per Address
~~~~~~~~~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_BUILTIN_LOGIN_MAX_ACCOUNTS_PER_ADDRESS

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_builtin login_max_accounts_per_address
         :delimiter: " "

The different accounts that may fail from one client address within the address lockout before MinIO locks the address out for every account.
``0`` turns this limit off.

Defaults to ``10``.

Address Lockout
~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_BUILTIN_LOGIN_ADDRESS_LOCKOUT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_builtin login_address_lockout
         :delimiter: " "

How long an address lockout lasts, and how long a failed account counts against its address.
``0s`` in effect turns this limit off.

Defaults to ``15m``.

Max Failures per Account
~~~~~~~~~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_BUILTIN_LOGIN_MAX_FAILURES_PER_ACCOUNT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_builtin login_max_failures_per_account
         :delimiter: " "

The failed logins of one account, from any client addresses, within the account window that lock the account out for every address for the account window.
``0`` turns this limit off.

Defaults to ``100``.

Account Window
~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_BUILTIN_LOGIN_ACCOUNT_WINDOW

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_builtin login_account_window
         :delimiter: " "

The window the failures per account count in, and how long the account lockout lasts.
``0s`` in effect turns this limit off.

Defaults to ``15m``.

Active Directory / LDAP Users
-----------------------------

The ``identity_ldap`` subsystem accepts the same keys as ``identity_builtin``, with the prefix ``MINIO_IDENTITY_LDAP_`` and the same defaults, and the following three keys.

- ``MINIO_IDENTITY_LDAP_LOGIN_BACKOFF`` / ``identity_ldap login_backoff``
- ``MINIO_IDENTITY_LDAP_LOGIN_BACKOFF_FACTOR`` / ``identity_ldap login_backoff_factor``
- ``MINIO_IDENTITY_LDAP_LOGIN_MAX_FAILURES`` / ``identity_ldap login_max_failures``
- ``MINIO_IDENTITY_LDAP_LOGIN_LOCKOUT`` / ``identity_ldap login_lockout``
- ``MINIO_IDENTITY_LDAP_LOGIN_MAX_ACCOUNTS_PER_ADDRESS`` / ``identity_ldap login_max_accounts_per_address``
- ``MINIO_IDENTITY_LDAP_LOGIN_ADDRESS_LOCKOUT`` / ``identity_ldap login_address_lockout``
- ``MINIO_IDENTITY_LDAP_LOGIN_MAX_FAILURES_PER_ACCOUNT`` / ``identity_ldap login_max_failures_per_account``
- ``MINIO_IDENTITY_LDAP_LOGIN_ACCOUNT_WINDOW`` / ``identity_ldap login_account_window``

Failure Delay
~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_LDAP_LOGIN_FAILURE_DELAY

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_ldap login_failure_delay
         :delimiter: " "

The least time a failed LDAP login takes, so that an unknown user and a wrong password cannot be told apart by timing.
Set it above the slowest normal LDAP lookup and bind.

Defaults to ``1s``.

Max Waiting
~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_LDAP_LOGIN_MAX_WAITING

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_ldap login_max_waiting
         :delimiter: " "

The attempts of one account from one client address that wait for the result of the attempt in progress instead of being refused, so that parallel logins of one client all go through.
``0`` refuses them at once.

Defaults to ``16``.

Max Wait
~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_IDENTITY_LDAP_LOGIN_MAX_WAIT

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: identity_ldap login_max_wait
         :delimiter: " "

How long such a waiting attempt waits at most before MinIO refuses it.
``0s`` refuses it at once.

Defaults to ``5s``.
