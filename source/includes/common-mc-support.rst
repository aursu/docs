.. start-minio-only

.. admonition:: SUBNET registration
   :class: note

   Upstream ``mc`` runs the ``mc support`` commands only for deployments registered with |subnet|.
   ``aursu/mc`` from ``RELEASE.2026-11-30T20-44-49Z.aursu.2`` runs the diagnostics without registration; the commands that talk to SUBNET appear only when SUBNET credentials are configured.

.. end-minio-only

.. start-support-logs-opt-in

The uploading feature remains disabled by default until explicitly enabled for a deployment on an opt-in only basis.
If enabled, you can disable the feature at any time with :mc-cmd:`mc support callhome disable`.

.. end-support-logs-opt-in