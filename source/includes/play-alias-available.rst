play-alias-only

The following example assumes that the ``myminio`` alias exists in the
:mc-cmd:`mc` :ref:`configuration file <mc-configuration>`, for example for
the local sandbox of the :doc:`Quickstart </index>`. You can replace
``myminio`` with the alias for your preferred S3-compatible deployment.

See :mc:`mc alias` for more information on aliases.

end-play-alias-only


play-s3-alias

The following example assumes that the ``myminio`` and ``s3`` aliases exist in the
:mc-cmd:`mc` :ref:`configuration file <mc-configuration>`. You can replace
``myminio`` and ``s3`` with the aliases for your preferred S3-compatible
deployments.

See :mc:`mc alias` for more information on aliases.

end-play-s3-alias

myminio-alias

The following example uses a ``myminio`` alias, which ``mc`` does not create:
set it with :mc:`mc alias set` for your MinIO deployment, for example
``mc alias set myminio http://localhost:9000 ACCESS_KEY SECRET_KEY``.

See :mc:`mc alias` for more information on aliases.

end-myminio-alias