.. _minio-mc-admin-config:

===================
``mc admin config``
===================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. mc:: mc admin config

Description
-----------

.. start-mc-admin-config-desc

The :mc:`mc admin config` command manages configuration settings for the
:mc:`minio` server.

.. end-mc-admin-config-desc

.. admonition:: Use ``mc admin`` on MinIO Deployments Only
   :class: note

   .. include:: /includes/facts-mc-admin.rst
      :start-after: start-minio-only
      :end-before: end-minio-only

Examples
--------

Syntax
------

.. mc-cmd:: set
   :fullpath:

   Sets a :ref:`configuration key <minio-server-configuration-settings>` on the MinIO deployment.
   Configurations defined by environment variables override configurations defined by this command.

   .. versionchanged:: RELEASE.2026-12-27T10-15-53Z.aursu.21

      A key counts only at the start of the argument or after white space, so ``scanner idle_speed=off``, ``api disable_odirect=on`` and a value holding ``key=`` (such as a webhook endpoint ending in ``?auth_token=x``) are set as written.
      Earlier releases also found keys inside other keys and inside values, and refused or split such settings.

   .. mc-cmd:: --env
      :optional:

      List the environment variable names of the settings instead of their configuration keys.

.. mc-cmd:: get
   :fullpath:

   Gets the current value of a :ref:`configuration key <minio-server-configuration-settings>` on the MinIO deployment, including defaults.
   Settings that come from server environment variables show as ``# MINIO_...`` comments.

.. mc-cmd:: export
   :fullpath:

   Exports the current server configuration, including defaults.
   Settings that come from server environment variables show as ``# MINIO_...`` comments.

.. mc-cmd:: history
   :fullpath:

   Lists the history of changes made to configuration keys by `mc admin config`.

   Configurations defined by environment variables do not show.

   .. mc-cmd:: --count, -n
      :optional:

      List only the last ``n`` entries. Defaults to ``10``.

   .. mc-cmd:: --clear, -c
      :optional:

      Clear the whole configuration history.

.. mc-cmd:: import
   :fullpath:

   Imports configuration settings exported using `mc admin config export`.

.. mc-cmd:: reset
   :fullpath:

   Resets config to defaults.
   Configurations defined in environment variables are not affected.

   .. mc-cmd:: --env
      :optional:

      List the environment variable names of the settings instead of their configuration keys.

.. mc-cmd:: restore
   :fullpath:

   Roll back changes to configuration keys to a previous point in history.

   Does not affect configurations defined by environment variables.

Configuration Settings
----------------------

For a list of available configuration settings, see :ref:`minio-server-configuration-settings`.