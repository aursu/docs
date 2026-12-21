# 61 — The component diagram with a Console pod removed (D212)

Date: 2026-12-21. Docs audit, register D212, found while preparing #62
(note 60).

## Problem

`operations/deployments/k8s-minio-tenants.rst` showed
`images/k8s/OperatorsComponent-Diagram.png` below the description of the
Tenant pods. The diagram draws a "Console POD" with a Console container next to
the Operator pod in the Operator's namespace. The Operator has had no Console
since upstream 6.0.0; aursu/operator `v7.1.1-aursu.17` runs one Operator
Deployment (`resources/base/deployment.yaml`).

## Change

- Deleted the `.. image::` block from `k8s-minio-tenants.rst`.
- Deleted `images/k8s/OperatorsComponent-Diagram.png`; no other page uses it.

The page keeps its text description of the pod's containers (MinIO, init
container, sidecar) and of the Persistent Volume Claims, which says everything
the Tenant half of the diagram showed.

## Why not the alternative

- **Redraw the diagram without the Console pod.** The text above it already
  describes the same parts, and a picture is one more thing to keep in step
  with the code. A redrawn diagram can be added later if the page needs one.
