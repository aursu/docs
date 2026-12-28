.. _minio-console:

=============
MinIO Console
=============

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2


The MinIO Console is a rich graphical user interface that supports browsing buckets and objects on your deployment and administering it.

This page provides an overview of the MinIO Console and describes configuration options and instructions for logging in.

Overview
--------

.. versionchanged:: RELEASE.2025-05-24T17-08-30Z

   Upstream MinIO reduced the embedded Console to object browser capabilities similar to those available through the :mc:`mc` tool.
   Administrative interactions, such as user management, required the :mc:`mc admin` command.

.. versionchanged:: RELEASE.2026-11-24T06-24-34Z.aursu.1

   The aursu/minio fork embeds the full Console again, with the administration pages of Console v1.7.6 (users, groups, policies, access keys, buckets, monitoring and the other settings).
   It is built from :aursu-git:`aursu/console <console>`.

The MinIO Console is embedded as part of the MinIO Server. 
You can also deploy a standalone MinIO Console using the instructions in the :aursu-git:`github repository <console>`.

Supported Browsers
~~~~~~~~~~~~~~~~~~

MinIO Console runs on a variety of current, stable release browsers.

For the best experience in the MinIO Console, use the latest stable release of your preferred browser.
Some browsers that are supported include:

- Chrome
- Edge
- Safari
- Firefox
- Opera

This list is *not* exhaustive and is subject to change.

For a full list of browsers and versions for running MinIO Console, see the `Browserslist <https://browsersl.ist/#q=%3E0.2%25%2Cnot+dead+and+not+op_mini+all>`__ website.

.. tip:: 
   
   MinIO Console does *not* support Opera Mini.

Configuration
-------------

The MinIO Console inherits the majority of its configuration settings from the
MinIO Server. The following environment variables enable specific behavior in
the MinIO Console:

.. list-table::
   :header-rows: 1
   :widths: 30 70
   :width: 100%

   * - Environment Variable
     - Description

   * - :envvar:`MINIO_PROMETHEUS_URL`
     - The URL for a Prometheus server configured to scrape metrics from the 
       MinIO deployment. The MinIO Console uses this server for populating the
       metrics dashboard.

       See :ref:`minio-metrics-collect-using-prometheus` for a tutorial on 
       configuring Prometheus to collect metrics from MinIO.

   * - :envvar:`MINIO_BROWSER_REDIRECT_URL`
     - The externally resolvable hostname for the MinIO Console used by the 
       configured :ref:`external identity manager 
       <minio-authentication-and-identity-management>` for returning the
       authentication response.

       This variable is typically necessary when using a reverse proxy, 
       load balancer, or similar system to expose the MinIO Console to the 
       public internet. Specify an externally reachable hostname that resolves
       to the MinIO Console.

.. _minio-console-port-assignment:

Static vs Dynamic Port Assignment
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

MinIO by default selects a random port for the MinIO Console on each server
startup. Browser clients accessing the MinIO Server are automatically 
redirected to the MinIO Console on its dynamically selected port. 
This behavior emulates the legacy web browser behavior while reducing the
the risk of a port collision on systems which were running MinIO *before* the 
embedded Console update.

You can select an explicit static port by passing the 
:mc-cmd:`minio server --console-address` commandline option when starting 
each MinIO Server in the deployment. 

For example, the following command starts a distributed MinIO deployment using
a static port assignment of ``9001`` for the MinIO Console. This deployment
would respond to S3 API operations on the default MinIO server port ``:9000``
and browser access on the MinIO Console port ``:9001``.

.. code-block:: shell
   :class: copyable

   minio server https://minio-{1...4}.example.net/mnt/drive-{1...4} \
         --console-address ":9001"

Deployments behind network routing components which require static ports for 
routing rules may require setting a static MinIO Console port. For example,
load balancers, reverse proxies, or Kubernetes ingress may by default block
or exhibit unexpected behavior with the the dynamic redirection behavior.

You must also ensure that the host system firewall grants access to the configured Console port.

.. _minio-console-play-login:

Logging In
----------

The MinIO Console displays a login screen for unauthenticated users.
The Console defaults to providing a username and password prompt for a :ref:`MinIO-managed user <minio-internal-idp>`.

For deployments with an :ref:`AD/LDAP <minio-external-identity-management-ad-ldap>` identity provider, AD/LDAP users log in with their AD/LDAP username and password in the same prompt.
For deployments with :ref:`OpenID Connect <minio-external-identity-management-openid>` providers, the login screen shows a single sign-on button with the provider's display name, or :guilabel:`Login with SSO` for several providers.
A single sign-on session is renewed with the provider's refresh token while the provider accepts it, at most :envvar:`MINIO_BROWSER_SESSION_DURATION` from sign-in, 12 hours when it is not set.
:guilabel:`Logout` revokes the session's credentials on the server and, for a single sign-on session, also ends the session with the provider.
To log in with credentials generated using a :ref:`Security Token Service (STS) <minio-security-token-service>` API, select :guilabel:`Use STS` from the :guilabel:`Other Authentication Methods` list and enter the access key, secret key, and session token.

.. versionchanged:: RELEASE.2026-12-24T09-32-06Z.aursu.20

   Earlier releases ended a single sign-on session with the provider's access token, at least 15 minutes and at most 12 hours, unless :envvar:`MINIO_BROWSER_SESSION_DURATION` set a duration, and the logout left the session's credentials valid on the server until they expired.

.. versionchanged:: RELEASE.2026-12-27T10-15-53Z.aursu.21

   A single sign-on session is renewable only when the provider sends an ``id_token`` on refresh; otherwise it is not renewed and lasts as long as its credentials.
   A session signed in before the upgrade to this release is not renewed and ends when its credentials expire; signing in again gives a renewable session.

.. admonition:: Try out the Console with a local sandbox
   :class: note

   Start the local sandbox of the :doc:`Quickstart </index>` and open
   http://localhost:9001. Log in with the username ``minioadmin`` and the
   password ``minioadmin`` that the sandbox command sets. You can also access this deployment using
   :mc:`mc` and the ``myminio`` alias.

Documentation
-------------

The :guilabel:`Documentation` menu entry opens the upstream MinIO documentation at ``min.io`` in a separate browser window or tab.
The Console does not link to this documentation site.

Available Tasks
---------------

Once logged in to the MinIO Console, users can perform many kinds of tasks.

- :ref:`Manage objects <minio-console-managing-objects>` by browsing existing objects, uploading objects, or modifying bucket settings.
- :ref:`Review or modify identity and security <minio-console-security-access>` with access keys, policies, and Identity Provider settings.
- :ref:`Monitor the health and activities <minio-console-managing-deployment>` with metrics, logs, and notifications.

.. toctree::
   :titlesonly:
   :hidden:

   /administration/console/managing-objects
   /administration/console/security-and-access
   /administration/console/managing-deployment
