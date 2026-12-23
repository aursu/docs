#. Review the Tenant CRD

   Review the :ref:`Tenant CRD <minio-operator-crd>` ``TenantSpec.kes`` object, the ``TenantSpec.configuration`` object, and the :kes-docs:`KES Configuration reference <tutorials/configuration/>`.

   You must prepare all necessary configurations associated to your external Key Management Service of choice before proceeding.

#. Create or Modify your Tenant YAML to set the values of ``KesConfig`` as necessary:

   You must modify your Tenant YAML or ``Kustomize`` templates to reflect the necessary KES configuration.
   The following example is taken from the :aursu-git:`MinIO Operator Kustomize examples <operator/blob/master/examples/kustomization/tenant-kes-encryption/tenant.yaml>`

   .. code-block:: yaml

      kes:
         image: "" # ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.2
         env: [ ]
         replicas: 2
         kesSecret:
            name: kes-configuration
         imagePullPolicy: "IfNotPresent"

   The ``kes-configuration`` secret must reference a Kubernetes Opaque Secret which contains a ``stringData`` object with the full KES configuration as ``server-config.yaml``.
   The ``keystore`` field must contain the full configuration associated with your preferred Key Management System.

   Reference :aursu-git:`the Kustomize example <operator/blob/master/examples/kustomization/tenant-kes-encryption/kes-configuration-secret.yaml>` for additional guidance.

#. Name the encryption key in ``spec.kes.keyName``.

   The Operator sets the KES endpoint, the client certificate, key and CA, and the key name (``MINIO_KMS_KES_KEY_NAME``) in the MinIO configuration itself.
   Do not set these variables in the Secret named by ``TenantSpec.configuration``.

#. Generate a New Encryption Key

   .. include:: /includes/k8s/common-minio-kes.rst
      :start-after: start-kes-generate-key-desc
      :end-before: end-kes-generate-key-desc

#. Enable SSE-KMS for a Bucket

   .. include:: /includes/k8s/common-minio-kes.rst
      :start-after: start-kes-enable-sse-kms-desc
      :end-before: end-kes-enable-sse-kms-desc
