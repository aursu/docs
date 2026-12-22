#. Enable SFTP for the desired Tenant:

   Use the following Kubectl command to edit the Tenant YAML configuration:

   .. code-block:: yaml

         kubectl edit tenants/my-tenant -n my-tenant-ns

   Replace ``my-tenant`` and ``my-tenant-ns`` with the desired Tenant and namespace.

      In the ``features:`` section, set the value of ``enableSFTP`` to ``true``:

      .. code-block:: yaml

         spec:
            configuration:
               name: my-tenant-env-configuration
            exposeServices:
               console: true
               minio: true
            features:
               enableSFTP: true

      SFTP needs TLS on the Tenant: ``requestAutoCert`` left at its default of ``true``, or an ``externalCertSecret``.
      The SFTP server uses the TLS private key as its host key.
      From Operator ``v7.1.1-aursu.18``, the Operator refuses a Tenant that turns on SFTP without TLS: it writes ``features.enableSFTP needs TLS: …`` into ``status.currentState`` and changes none of the Tenant's StatefulSets.
      Up to ``v7.1.1-aursu.17``, such a Tenant's MinIO servers exited at start.

      The MinIO Operator checks the new configuration and restarts the Tenant's MinIO pods to apply the change.

      You may also set ``enableSFTP`` in your `Helm chart <https://github.com/aursu/operator/blob/master/helm/tenant/values.yaml>`__ or `Kustomize configuration <https://github.com/aursu/operator/blob/master/examples/kustomization/base/tenant.yaml>`__ to enable SFTP for newly created Tenants.
	 

#. If needed, configure ingress for the SFTP port according to your local policies.

   The Operator adds the SFTP port ``8022`` only to the Tenant's headless Service ``TENANT-NAME-hl``, not to the ``minio`` Service that ``exposeServices`` changes.
   To reach SFTP from outside the cluster, forward or expose that port, for example ``kubectl port-forward svc/my-tenant-hl 8022:8022 -n my-tenant-ns``.

#. Validate the configuration

   The following ``kubectl get`` command uses `yq <https://github.com/mikefarah/yq/#install>`__ to display the value of ``enableSFTP``, indicating whether SFTP is enabled:

   .. code-block:: console
      :class: copyable

      kubectl get tenants/my-tenant -n my-tenant-ns -o yaml | yq '.spec.features'

   Replace ``my-tenant`` and ``my-tenant-ns`` with the desired Tenant and namespace.

   If SFTP is enabled, the output resembles the following:

   .. code-block:: console

      enableSFTP: true

#. Use your preferred SFTP client to connect to the MinIO deployment.
   You must connect as a user whose :ref:`policies <minio-policy>` allow access to the desired buckets and objects.

   The specifics of connecting to the MinIO deployment depend on your SFTP client.
   Refer to the documentation for your client.

   The following example connects to the MinIO Tenant SFTP server forwarded to the local host system, and lists the contents of a bucket named ``runner``.

         .. code-block:: console

            > sftp -P 8022 minio@localhost
            minio@localhost's password:
            Connected to localhost.
            sftp> ls runner/
            chunkdocs  testdir
