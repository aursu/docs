.. _minio-external-identity-management-ad-ldap:

=========================================
Active Directory / LDAP Access Management
=========================================

.. default-domain:: minio

.. contents:: Table of Contents
   :local:
   :depth: 2

MinIO supports configuring a single Active Directory or LDAP (AD/LDAP) service for external management of user identities.
Enabling AD/LDAP external identity management disables the :ref:`MinIO internal IDP <minio-internal-idp>`.

For identities managed by the external AD/LDAP provider, MinIO uses the user's Distinguished Name and attempts to map it against an existing :ref:`policy <minio-policy>`.

If the AD/LDAP configuration includes the necessary settings to query the user's AD/LDAP group membership, MinIO *also* uses those group Distinguished Names and attempts to map each against an existing :ref:`policy <minio-policy>`.

MinIO by default denies access to all actions or resources not explicitly allowed by a user's assigned or inherited :ref:`policies <minio-policy>`. 
Use :mc:`mc idp ldap policy attach` to attach policies to user and group DNs.
If no policies are attached to either the user DN or any of the group DNs, MinIO refuses the login.

The specific AD/LDAP queries MinIO issues to authenticate the user and retrieve it's group membership are configured as part of :ref:`deploying the cluster with Active Directory / LDAP identity management <minio-external-iam-ad-ldap>`.
This page covers attaching MinIO policies to the possible returned Distinguished Names.

Authentication and Authorization Flow
-------------------------------------

The login flow for an application using Active Directory / LDAP 
credentials is as follows:

1. Specify the AD/LDAP credentials to the MinIO Security Token Service (STS)
   :ref:`minio-sts-assumerolewithldapidentity` API endpoint.

2. MinIO verifies the provided credentials against the AD/LDAP server. 

3. MinIO assigns the :ref:`policies <minio-policy>` attached to the user
   Distinguished Name (DN) to the authenticated user.

   If configured to perform group queries, MinIO also queries for a list of
   AD/LDAP groups in which the user has membership. MinIO assigns the policies
   attached to each returned group DN to the authenticated user.

   If no policies are attached to the user DN or to any group DN, MinIO
   refuses the request, unless an :ref:`access management plugin
   <minio-external-access-management-plugin>` is configured.

4. MinIO returns temporary credentials in the STS API response in the form of an
   access key, secret key, and session token. The credentials have permissions
   matching the policies attached to the authenticated user DN and to its
   group DNs.

MinIO provides an example Go application
:aursu-git:`ldap.go <minio/blob/master/docs/sts/ldap.go>` that handles the
full login flow. 

AD/LDAP users can alternatively create :ref:`access keys <minio-idp-service-account>` associated to their AD/LDAP user Distinguished Name. 
Access Keys are long-lived credentials which inherit their privileges from the parent user. 
The parent user can further restrict those privileges while creating the access keys. 
Use either of the following methods to create a new access key:

- Log into the :ref:`MinIO Console <minio-console>` using the AD/LDAP-managed user credentials.
  Select :guilabel:`Access Keys` followed by :guilabel:`Create access key`.

- Use the :mc:`mc idp ldap accesskey create` command to create the access keys.
  Name the AD/LDAP user by the login username, not the Distinguished Name: MinIO looks the user up with the user search filter and refuses a DN, except for the user's own keys.


Mapping Policies to User DN
---------------------------

The following commands use :mc:`mc idp ldap policy attach` to associate an existing MinIO :ref:`policy <minio-policy>` to an AD/LDAP User DN.

.. code-block:: shell

   mc idp ldap policy attach myminio consoleAdmin \
     --user='cn=sisko,cn=users,dc=example,dc=com'
   
   mc idp ldap policy attach myminio readwrite diagnostics \
     --user='cn=dax,cn=users,dc=example,dc=com'

- MinIO would assign an authenticated user with DN matching 
  ``cn=sisko,cn=users,dc=example,dc=com`` the :userpolicy:`consoleAdmin`
  policy, granting complete access to the MinIO server.

- MinIO would assign an authenticated user with DN matching
  ``cn=dax,cn=users,dc=example,dc=com`` both the :userpolicy:`readwrite` and
  :userpolicy:`diagnostics` policies, granting general read/write access to the
  MinIO server *and* access to diagnostic administrative operations.

- MinIO would assign no policies to an authenticated user with DN matching 
  ``cn=quark,cn=users,dc=example,dc=com`` and deny all access to API operations.

Mapping Policies to Group DN
----------------------------

The following commands use :mc:`mc idp ldap policy attach` to associate an existing MinIO :ref:`policy <minio-policy>` to an AD/LDAP Group DN.

.. code-block:: shell

   mc idp ldap policy attach myminio consoleAdmin \
     --group='cn=ops,cn=groups,dc=example,dc=com'

   mc idp ldap policy attach myminio diagnostics \
     --group='cn=engineering,cn=groups,dc=example,dc=com'

- MinIO would assign any authenticating user with membership in the
  ``cn=ops,cn=groups,dc=example,dc=com`` AD/LDAP group the
  :userpolicy:`consoleAdmin` policy, granting complete access to the MinIO
  server.

- MinIO would assign any authenticating user with membership in the
  ``cn=engineering,cn=groups,dc=example,dc=com`` AD/LDAP group the
  :userpolicy:`diagnostics` policy, granting access to diagnostic administrative
  operations.
