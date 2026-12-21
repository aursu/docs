# 65 — Second audit, batch B2b: the other operations pages

Date: 2026-12-21. The second half of the second audit's non-critical findings
on the operations section (B2a, note 64, held the deployment pages): 44
findings on cert-manager, checklists, concepts, data recovery, external IAM,
monitoring, network encryption, replication, server-side encryption and
troubleshooting.

## How each finding was checked

Against docs `main` at `8cc3ced`, MinIO `RELEASE.2026-12-20T17-23-16Z.aursu.19`,
mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`, aursu/operator `v7.1.1-aursu.17`
and aursu/console `master`. Live on the build host against MinIO aursu.19:
the health endpoints (headers, `412` with `maintenance=true` on a single node),
`mc admin prometheus generate ALIAS node` (job `minio-job-node`), and a policy
name in the wrong case (`readOnly`: no such policy).

- 39 confirmed and 3 confirmed in part, fixed here. In part:
  - maintenance check: a load balancer tests whichever node answers
    (confirmed), but healing drives give `412` only for the `vmware`
    deployment type, so that is left out;
  - v3 metrics: per-bucket metrics need the bucket in the path (confirmed); a
    trailing-slash `404` was not checked and is left out;
  - `mc support inspect`: the public-key mode and the private-key default of
    the `inspect` tool are confirmed; the claimed directory output of a
    public-key file was not checked and is left out.
- 2 already fixed (the Operator Console prerequisites, docs #61).

## What changed

- **Wrong on safety or results.** The cert-manager example certificate named
  `*.minio.<ns>.svc...`, which covers neither the Console nor bucket DNS; the
  maintenance health check sent through a load balancer; the SSE-C tab said
  the client key performs SSE-S3; "SSE requires TLS" (only SSE-C is refused
  without it); CA secret changes and pod restarts; `Opaque` vs
  `kubernetes.io/tls` key names.
- **Names the server does not know.** `readWrite`/`readOnly` (policy names are
  case-sensitive); `--certs dir`; the node scrape job `minio-job-node` for the
  `minio_node_drive_*` queries; `/bucket/api/<BUCKET>` paths; the inspect
  output file name `inspect-data.<id>.enc`.
- **Descriptions that did not match the code.** No memory is preallocated (a
  bounded buffer pool); `HEAD` does not verify shards and `GET` heals in the
  background; parity shards are not "hashing information"; the hash is written
  on WRITE and checked on READ; shard placement is a hash rotation, pool
  placement a weighted random choice; logger and audit webhooks apply without
  a restart; audit records redact secrets (aursu.16); the IAM sync order
  includes group mappings; multipart uploads are forwarded between sites; STS
  credentials need the session token; `mc admin replicate rm` takes site
  names; the Console dashboard reads v2 metrics.
- **Smaller.** A Baremetal tab synced as `k8s`; cert-manager comments on
  user-managed certificates; the cert-manager page's tenant name vs
  namespace; alert duration text; dashboard lists; `mc admin config get`
  without the alias; "all settings" for partial examples; the inspect tool
  built from aursu/minio.
