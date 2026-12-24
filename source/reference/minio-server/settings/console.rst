.. _minio-server-envvar-console:

======================
MinIO Console Settings
======================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

.. versionchanged:: RELEASE.2025-05-24T17-08-30Z

   Upstream MinIO reduced the embedded Console to object browser capabilities similar to those available through the :mc:`mc` tool, and some of the settings on this page lost their purpose there.

.. versionchanged:: RELEASE.2026-11-24T06-24-34Z.aursu.1

   The aursu/minio fork embeds the full Console again (see :ref:`minio-console`), and the settings on this page apply to it.

This page covers settings that manage access and behavior for the MinIO Console.

.. _minio-console-session-keys:

Session Keys
------------

The Console encrypts its session cookies, and signs the ``state`` of an SSO login, with keys that MinIO derives from the :ref:`root credentials <minio-server-envvar-root>` and the deployment ID.
Every node of a deployment derives the same keys.
Rotating the root credentials ends every Console session and every pending SSO login.
While the default credentials ``minioadmin`` / ``minioadmin`` are in use, anyone can forge Console sessions; the startup warning says so.

.. versionchanged:: RELEASE.2026-12-18T14-49-06Z.aursu.18

   Earlier releases derived the keys from the deployment ID and the OpenID client ID, which clients can learn, so a captured cookie could be decrypted and sessions and SSO state forged (CVE-2026-113466).
   Sessions and pending SSO logins issued before the upgrade are refused, and users sign in again.
   During a rolling restart old and new nodes derive different keys: restart every node, then sign in.

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-defined
   :end-before: end-minio-settings-defined

.. include:: /includes/common-mc-admin-config.rst
   :start-after: start-minio-settings-test-before-prod
   :end-before: end-minio-settings-test-before-prod

Browser Settings
----------------

The following settings control behavior for the embedded MinIO Console.

MinIO Console
~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_BROWSER

         Specify ``off`` to disable the embedded MinIO Console.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Animation
~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_BROWSER_LOGIN_ANIMATION

         .. versionadded:: MinIO Server RELEASE.2023-05-04T21-44-30Z

         Specify ``off`` to disable the animated login screen for the MinIO Console. 
         Defaults to ``on``.
   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Browser Redirect
~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_BROWSER_REDIRECT

         .. versionadded:: MinIO Server RELEASE.2023-09-16T01-01-47Z

         Specify whether requests from a web browser automatically redirect to the Console address: ``on`` or ``off``.
         Defaults to ``on``. Any other value, such as ``true``, turns the redirect off.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Browser Redirect URL
~~~~~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_BROWSER_REDIRECT_URL

         Specify the full URL (``http://`` or ``https://``) under which browsers reach the MinIO Console, including any reverse-proxy path.
         MinIO redirects browser requests from the S3 port to this URL and serves the Console under its path.
         The Console's listen address is set by :mc-cmd:`~minio server --console-address`.

         MinIO also prints this URL as the ``WebUI:`` address in its startup message, and builds the OpenID Connect callback from it as ``<URL>/oauth_callback``.
         MinIO does not start if the value is not a valid ``http://`` or ``https://`` URL.
   
         If you want to host the MinIO Console exclusively from a reverse-proxy service, you must specify the hostname managed by that service.
   
         For example, consider a reverse proxy configured to route ``https://example.net/minio/`` to the MinIO Console.
         Set this environment variable to ``https://example.net/minio/`` in that case.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Session Duration
~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_BROWSER_SESSION_DURATION

         .. versionadded:: MinIO Server RELEASE.2023-08-23T10-07-06Z

         Specify the duration of a browser session for working with the MinIO Console.

         Use the units ``s``, ``m``, ``h`` and ``d``, for example ``90m``, ``8h``, ``7d`` or ``1d12h``.
         The Console logs a value it cannot parse once and uses ``12h``.

         - A session that signs in with a user name and password lasts this duration, ``12h`` without this setting.
         - A session that signs in through an :ref:`OpenID Connect <minio-external-identity-management-openid>` provider (SSO) that issues a refresh token is renewed by the Console with that token, on the session's next request, for as long as the provider accepts it, and at most this duration from sign-in (``12h`` without this setting).
           The provider ends the session by refusing the refresh token: with Keycloak's defaults (SSO Session Idle 30 minutes), a user idle for more than 30 minutes signs in again, also where this variable is ``8h``.
           A logout from the provider reaches the Console at the next renewal.
         - An SSO session without a refresh token, from a provider that sends none or a Keycloak client with refresh tokens off, lasts this duration if set, else as long as the provider's access token, at least 15 minutes and at most ``12h``.

         On Kubernetes, set it in the Tenant's ``spec.env``.

         .. versionchanged:: RELEASE.2026-12-24T09-32-06Z.aursu.20

            The Console renews SSO sessions with the provider's refresh token, and accepts days.
            Earlier releases ended an SSO session with the provider's access token, after 15 minutes with Keycloak's defaults, ignored a value with days, such as ``7d``, and with a value such as ``8h`` kept a session working for that long after the user logged out of the provider or was disabled there.
            An SSO sign-in begun before the upgrade starts again.

         If ``MINIO_STS_DURATION`` is set, the Console uses that value instead.
         ``MINIO_STS_DURATION`` also replaces the requested duration of every ``AssumeRoleWithWebIdentity`` call, for all OpenID clients, not only the Console.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Log Query URL
~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_LOG_QUERY_URL

         Specify the URL of a log search service for the Console's Log Search tool.
         The Console queries it over HTTP as ``GET <URL>/api/query?token=<TOKEN>&q=reqinfo``.
         MinIO does not write logs to this URL: the service must collect them itself, for example from an :ref:`audit log webhook <minio-logging-publish-audit-logs>`.

      .. envvar:: MINIO_LOG_QUERY_AUTH_TOKEN

         The token the Console passes to the log search service as ``token``.
         Takes effect only with :envvar:`MINIO_LOG_QUERY_URL`.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Content Security Policy
~~~~~~~~~~~~~~~~~~~~~~~

*Optional*

Configure MinIO Console to generate a `Content-Security-Policy <https://en.wikipedia.org/wiki/Content_Security_Policy>`__ header in HTTP responses.
Defaults to ``default-src 'self' 'unsafe-eval' 'unsafe-inline'; script-src 'self' https://unpkg.com;  connect-src 'self' https://unpkg.com;``

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_BROWSER_CONTENT_SECURITY_POLICY

         .. code-block:: shell
            :class: copyable

            export MINIO_BROWSER_CONTENT_SECURITY_POLICY="default-src 'self' 'unsafe-eval' 'unsafe-inline';"

            
   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: browser csp_policy
         :delimiter: " "

         .. code-block:: shell
            :class: copyable
		 
            mc admin config set myminio browser \
               csp_policy="default-src 'self' 'unsafe-eval' 'unsafe-inline';" \
               [ARGUMENT=VALUE ...]


Strict Transport Security
~~~~~~~~~~~~~~~~~~~~~~~~~

*Optional*

Configure MinIO console to generate a `Strict-Transport-Security <https://en.wikipedia.org/wiki/HTTP_Strict_Transport_Security>`__ header in HTTP responses.

To generate the header, you **must** set a duration using either :envvar:`MINIO_BROWSER_HSTS_SECONDS` or :mc-conf:`~browser.hsts_seconds`.
Other HSTS settings are optional.

.. tab-set::

   .. tab-item:: Environment Variables
      :sync: envvar

      .. envvar:: MINIO_BROWSER_HSTS_SECONDS

         The ``max_age`` the configured policy remains in effect, in seconds.
         Defaults to ``0``, disabled.
         You **must** configure a *non-zero* duration to enable the ``Strict-Transport-Security`` header.

         .. code-block:: shell
            :class: copyable

            export MINIO_BROWSER_HSTS_SECONDS=31536000            

      .. envvar:: MINIO_BROWSER_HSTS_INCLUDE_SUB_DOMAINS

         Set to ``on`` to also apply the configured HSTS policy to all MinIO Console subdomains.
         Defaults to ``off``.

         .. code-block:: shell
            :class: copyable

            export MINIO_BROWSER_HSTS_INCLUDE_SUB_DOMAINS="on"

      .. envvar:: MINIO_BROWSER_HSTS_PRELOAD

         Set to ``on`` to direct the client browser to add the MinIO Console domain to its HSTS preload list.
         Defaults to ``off``.

         .. code-block:: shell
            :class: copyable

            export MINIO_BROWSER_HSTS_PRELOAD="on"

   .. tab-item:: Configuration Settings
      :sync: config

      The following configuration settings require a service restart to take effect.
      To restart the service, use :mc-cmd:`mc admin service restart`.

      .. mc-conf:: browser hsts_seconds
         :delimiter: " "

         The ``max_age`` the configured policy remains in effect, in seconds.
         Defaults to ``0``, disabled.
         You **must** configure a *non-zero* duration to enable the ``Strict-Transport-Security`` header.

         .. code-block:: shell
            :class: copyable

            mc admin config set myminio browser \
               hsts_seconds="31536000" \
               [ARGUMENT=VALUE ...]

      .. mc-conf:: browser hsts_include_subdomains
         :delimiter: " "

         Set to ``on`` to also apply the configured HSTS policy to all MinIO Console subdomains.
         Defaults to ``off``.

         .. code-block:: shell
            :class: copyable

            mc admin config set myminio browser \
               hsts_include_subdomains="on" \
               hsts_seconds="31536000" \
               [ARGUMENT=VALUE ...]

      .. mc-conf:: browser hsts_preload
         :delimiter: " "

         Set to ``on`` to direct the client browser to add the MinIO Console domain to its HSTS preload list.
         Defaults to ``off``.

         .. code-block:: shell
            :class: copyable

            mc admin config set myminio browser \
               hsts_preload="on" \
               hsts_seconds="31536000" \
               [ARGUMENT=VALUE ...]


Examples
++++++++

The following examples show the rendered header for the given configuration settings.
The equivalent environment variables generate the same result.
All examples use a value of ``31536000``, which is the number of seconds in a calendar year (365 days).

``hsts_seconds``

  .. code-block:: shell
     :class: copyable

     mc admin config set ALIAS browser hsts_seconds=31536000

  .. code-block:: shell
     :class: copyable

     Strict-Transport-Security: max-age=31536000

``hsts_include_subdomains``

  .. code-block:: shell
     :class: copyable

     mc admin config set ALIAS browser hsts_seconds=31536000 hsts_include_subdomains=on

  .. code-block:: shell
     :class: copyable

     Strict-Transport-Security: max-age=31536000; includeSubDomains

``hsts_preload``

  .. code-block:: shell
     :class: copyable

     mc admin config set ALIAS browser hsts_seconds=31536000 hsts_include_subdomains=on hsts_preload=on

  .. code-block:: shell
     :class: copyable

     Strict-Transport-Security: max-age=31536000; includeSubDomains; preload


Referrer Policy
~~~~~~~~~~~~~~~

*Optional*

Configure MinIO Console to generate a `Referrer-Policy <https://www.w3.org/TR/referrer-policy/>`__ header in HTTP responses.
Defaults to ``strict-origin-when-cross-origin``.

Valid values are ``no-referrer``, ``no-referrer-when-downgrade``, ``origin``, ``origin-when-cross-origin``, ``same-origin``, ``strict-origin``, ``strict-origin-when-cross-origin`` and ``unsafe-url``.
MinIO refuses any other value.

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_BROWSER_REFERRER_POLICY

         .. code-block:: shell
            :class: copyable

            export MINIO_BROWSER_REFERRER_POLICY="strict-origin-when-cross-origin"

   .. tab-item:: Configuration Setting
      :sync: config

      .. mc-conf:: browser referrer_policy
         :delimiter: " "

         .. code-block:: shell

            mc admin config set myminio browser \
               referrer_policy="strict-origin-when-cross-origin" \
               [ARGUMENT=VALUE ...]


Prometheus Settings
-------------------

The following settings manage how MinIO interacts with your Prometheus service.

Prometheus URL
~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_PROMETHEUS_URL

         Specify the URL for a Prometheus service configured to :ref:`scrape MinIO metrics <minio-metrics-collect-using-prometheus>`.

         The MinIO Console populates the :guilabel:`Dashboard` with cluster metrics using the ``minio-job`` Prometheus scraping job.

         If you are using a standalone MinIO Console process, this variable corresponds with ``CONSOLE_PROMETHEUS_URL``.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Prometheus Job ID
~~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_PROMETHEUS_JOB_ID

         Specify the custom Prometheus job ID used for :ref:`scraping MinIO metrics <minio-metrics-collect-using-prometheus>`. 

         MinIO defaults to ``minio-job``.

         If you are using a standalone MinIO Console process, this variable corresponds with ``CONSOLE_PROMETHEUS_JOB_ID``.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Prometheus Auth Token
~~~~~~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable

      .. envvar:: MINIO_PROMETHEUS_AUTH_TOKEN

         Specify the bearer token the Console should use to connect to a Prometheus service (sent as ``Authorization: Bearer TOKEN``).

         For example, a token you might use could resemble the following:

         .. code-block:: text

            eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJwcm9tZXRoZXVzIiwic3ViIjoibWluaW8iLCJleHAiOjQ4NTAwMzg0MDJ9.GZCKR3d0FH2TCvNHSd39HaVfSuQVVV0s8glICBDmhT51V6CQ_hw8gTYlKHJmcpR8aHkqiJwCqcYJhaMmqwe00XY

         Takes effect only with :envvar:`MINIO_PROMETHEUS_URL`.

         If you are using a standalone MinIO Console process, this variable corresponds with ``CONSOLE_PROMETHEUS_AUTH_TOKEN``.

   .. tab-item:: Configuration Setting

      This setting does not have a configuration variable setting.
      Use the Environment Variable instead.

Prometheus Extra Labels
~~~~~~~~~~~~~~~~~~~~~~~

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_PROMETHEUS_EXTRA_LABELS

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

Additional label filters the Console adds to its Prometheus queries, for a Prometheus that scrapes several deployments.
Used only together with :envvar:`MINIO_PROMETHEUS_URL`; MinIO passes the value to the Console unchanged.

Console Debug Log Level
-----------------------

*Optional*

.. tab-set::

   .. tab-item:: Environment Variable
      :sync: envvar

      .. envvar:: MINIO_CONSOLE_DEBUG_LOGLEVEL

   .. tab-item:: Configuration Setting
      :sync: config

      .. include:: /includes/common-mc-admin-config.rst
         :start-after: start-minio-settings-no-config-option
         :end-before: end-minio-settings-no-config-option

The debug log level of the embedded Console.
MinIO passes the value to the Console unchanged.
