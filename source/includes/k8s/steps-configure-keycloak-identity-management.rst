.. |KEYCLOAK_URL| replace:: keycloak-service.keycloak-namespace.svc.cluster-domain.example
.. |MINIO_S3_URL| replace:: minio.minio-tenant.svc.cluster-domain.example
.. |MINIO_CONSOLE_URL| replace:: minio-console.minio-tenant.svc.cluster-domain.example

#. Configure or Create a Client for Accessing Keycloak

   Authenticate to the Keycloak :guilabel:`Administrative Console` and navigate to :guilabel:`Clients`.

   .. include:: /includes/common/common-configure-keycloak-identity-management.rst
      :start-after: start-configure-keycloak-client
      :end-before: end-configure-keycloak-client

#. Create Client Scope for MinIO Client

   Client scopes allow Keycloak to map user attributes as part of the JSON Web Token (JWT) returned in authentication requests.
   This allows MinIO to reference those attributes when assigning policies to the user.
   This step creates the necessary client scope to support MinIO authorization after successful Keycloak authentication.

   .. include:: /includes/common/common-configure-keycloak-identity-management.rst
      :start-after: start-configure-keycloak-client-scope
      :end-before: end-configure-keycloak-client-scope

#. Apply the Necessary Attribute to Keycloak Users/Groups

   You must assign an attribute named ``policy`` to the Keycloak Users or Groups. 
   Set the value to any :ref:`policy <minio-policy>` on the MinIO deployment.

   .. include:: /includes/common/common-configure-keycloak-identity-management.rst
      :start-after: start-configure-keycloak-user-group-attributes
      :end-before: end-configure-keycloak-user-group-attributes

#. Configure MinIO for Keycloak Authentication

   MinIO supports multiple methods for configuring Keycloak authentication:

   - Using the MinIO Tenant Console
   - Using a terminal/shell and the :mc:`mc idp openid` command

   .. tab-set::

      .. tab-item:: MinIO Tenant Console

         You can use the MinIO Tenant Console to configure Keycloak as the External Identity Provider for the MinIO Tenant.

         Access the Console service using the NodePort, Ingress, or Load Balancer endpoint.
         You can use the following command to review the Console configuration:

         .. code-block:: shell
            :class: copyable

            kubectl describe svc/TENANT_NAME-console -n TENANT_NAMESPACE

         Replace ``TENANT_NAME`` and ``TENANT_NAMESPACE`` with the name of the MinIO Tenant and its Namespace, respectively.

         .. include:: /includes/common/common-configure-keycloak-identity-management.rst
            :start-after: start-configure-keycloak-minio-console
            :end-before: end-configure-keycloak-minio-console

      .. tab-item:: CLI

         .. include:: /includes/common/common-configure-keycloak-identity-management.rst
            :start-after: start-configure-keycloak-minio-cli
            :end-before: end-configure-keycloak-minio-cli

   If MinIO reaches Keycloak through the in-cluster Service name while users sign in through another Keycloak hostname, the tokens carry an issuer that differs from the one in the discovery document MinIO reads.
   MinIO then refuses those tokens.
   Set :mc-conf:`issuer <identity_openid.issuer>` to the issuer in the tokens, for example ``mc idp openid update ALIAS PRIMARY_IAM issuer="https://keycloak.example.net/realms/REALM"``.
   The Tenant Console form has no issuer field.

   Restart the MinIO deployment for the changes to apply.
   If you configured Keycloak from the Tenant Console, select :guilabel:`Restart` in the notice the Console displays.

   Check the MinIO logs and verify that startup succeeded with no errors related to the OIDC configuration.

   If you attempt to log in with the Console, you should now see an (SSO) button using the configured :guilabel:`Display Name`.

   Select the SSO button: the Console redirects you to the Keycloak login page.
   Log in there with a configured Keycloak user.
   Upon successful authentication, Keycloak should redirect you back to the MinIO Console using either the originating Console URL *or* the :guilabel:`Redirect URI` if configured.

   The Console renews the session with the Keycloak refresh token while Keycloak accepts it: with Keycloak's defaults (SSO Session Idle 30 minutes, SSO Session Max 10 hours), a user idle for more than 30 minutes signs in again.
   A session lasts at most 12 hours from sign-in; to change that limit, set :envvar:`MINIO_BROWSER_SESSION_DURATION` in the Tenant's ``spec.env``:

   .. code-block:: yaml

      spec:
        env:
          - name: MINIO_BROWSER_SESSION_DURATION
            value: "8h"


#. Generate Application Credentials using the Security Token Service (STS)

   .. include:: /includes/common/common-configure-keycloak-identity-management.rst
      :start-after: start-configure-keycloak-sts
      :end-before: end-configure-keycloak-sts

#. Next Steps


Applications should implement the :ref:`STS AssumeRoleWithWebIdentity <minio-sts-assumerolewithwebidentity>` flow using their :ref:`SDK <minio-drivers>` of choice.
When STS credentials expire, applications should have logic in place to regenerate the JWT token, STS token, and MinIO credentials before retrying and continuing operations.

Alternatively, users can generate :ref:`access keys <minio-id-access-keys>` through the MinIO Console for the purpose of creating long-lived API-key like access using their Keycloak credentials.
