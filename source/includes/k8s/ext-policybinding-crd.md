
# sts.min.io/v1beta1

Package v1beta1 - The following parameters are specific to the
`sts.min.io/v1beta1` MinIO Policy Binding CRD API PolicyBinding is an
Authorization mechanism managed by the Minio Operator. Using Kubernetes
ServiceAccount JSON Web Tokens the binding allow a ServiceAccount to
assume temporary IAM credentials. For more complete documentation on
this object, see the [MinIO Kubernetes
Documentation](https://aursu.github.io/minio/developers/sts-for-operator.html).
PolicyBinding is added as part of the MinIO Operator v5.0.0.  

-   [PolicyBinding](#policybinding)

-   [PolicyBindingList](#policybindinglist)

## Application

Application defines the `Namespace` and `ServiceAccount` to authorize
the usage of the policies listed

-   [PolicyBindingSpec](#policybindingspec)

<table>
<colgroup>
<col style="width: 25%" />
<col style="width: 75%" />
</colgroup>
<thead>
<tr class="header">
<th style="text-align: left;">Field</th>
<th style="text-align: left;">Description</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td style="text-align: left;"><p><strong><code>namespace</code></strong>
<em>string</em></p></td>
<td style="text-align: left;"><p><strong>Required</strong><br />
</p></td>
</tr>
<tr class="even">
<td
style="text-align: left;"><p><strong><code>serviceaccount</code></strong>
<em>string</em></p></td>
<td style="text-align: left;"><p><strong>Required</strong><br />
</p></td>
</tr>
</tbody>
</table>

## PolicyBinding

PolicyBinding is a [Kubernetes
object](https://kubernetes.io/docs/concepts/overview/working-with-objects/kubernetes-objects/)
describing a MinIO PolicyBinding.

-   [PolicyBindingList](#policybindinglist)

<table>
<colgroup>
<col style="width: 25%" />
<col style="width: 75%" />
</colgroup>
<thead>
<tr class="header">
<th style="text-align: left;">Field</th>
<th style="text-align: left;">Description</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td
style="text-align: left;"><p><strong><code>apiVersion</code></strong>
<em>string</em></p></td>
<td
style="text-align: left;"><p><code>sts.min.io/v1beta1</code></p></td>
</tr>
<tr class="even">
<td style="text-align: left;"><p><strong><code>kind</code></strong>
<em>string</em></p></td>
<td style="text-align: left;"><p><code>PolicyBinding</code></p></td>
</tr>
<tr class="odd">
<td style="text-align: left;"><p><strong><code>metadata</code></strong>
<em><a
href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.35/#objectmeta-v1-meta">ObjectMeta</a></em></p></td>
<td style="text-align: left;"><p>Refer to Kubernetes API documentation
for fields of <code>metadata</code>.</p></td>
</tr>
<tr class="even">
<td style="text-align: left;"><p><strong><code>spec</code></strong>
<em><a
href="#policybindingspec">PolicyBindingSpec</a></em></p></td>
<td style="text-align: left;"><p><strong>Required</strong><br />
</p>
<p>The root field for the MinIO PolicyBinding object.</p></td>
</tr>
<tr class="odd">
<td style="text-align: left;"><p><strong><code>status</code></strong>
<em><a
href="#policybindingstatus">PolicyBindingStatus</a></em></p></td>
<td style="text-align: left;"><p>Status provides details of the state of
the PolicyBinding</p></td>
</tr>
</tbody>
</table>

## PolicyBindingList

PolicyBindingList is a list of PolicyBinding resources

<table>
<colgroup>
<col style="width: 25%" />
<col style="width: 75%" />
</colgroup>
<thead>
<tr class="header">
<th style="text-align: left;">Field</th>
<th style="text-align: left;">Description</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td
style="text-align: left;"><p><strong><code>apiVersion</code></strong>
<em>string</em></p></td>
<td
style="text-align: left;"><p><code>sts.min.io/v1beta1</code></p></td>
</tr>
<tr class="even">
<td style="text-align: left;"><p><strong><code>kind</code></strong>
<em>string</em></p></td>
<td style="text-align: left;"><p><code>PolicyBindingList</code></p></td>
</tr>
<tr class="odd">
<td style="text-align: left;"><p><strong><code>metadata</code></strong>
<em><a
href="https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.35/#listmeta-v1-meta">ListMeta</a></em></p></td>
<td style="text-align: left;"><p>Refer to Kubernetes API documentation
for fields of <code>metadata</code>.</p></td>
</tr>
<tr class="even">
<td style="text-align: left;"><p><strong><code>items</code></strong>
<em><a
href="#policybinding">PolicyBinding</a>
array</em></p></td>
<td style="text-align: left;"></td>
</tr>
</tbody>
</table>

## PolicyBindingSpec

PolicyBindingSpec (`spec`) defines the configuration of a MinIO
PolicyBinding object.  

-   [PolicyBinding](#policybinding)

<table>
<colgroup>
<col style="width: 25%" />
<col style="width: 75%" />
</colgroup>
<thead>
<tr class="header">
<th style="text-align: left;">Field</th>
<th style="text-align: left;">Description</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td
style="text-align: left;"><p><strong><code>application</code></strong>
<em><a
href="#application">Application</a></em></p></td>
<td style="text-align: left;"><p><strong>Required</strong><br />
</p>
<p>The Application Property identifies the namespace and service account
that will be authorized</p></td>
</tr>
<tr class="even">
<td style="text-align: left;"><p><strong><code>policies</code></strong>
<em>string array</em></p></td>
<td style="text-align: left;"><p><strong>Required</strong><br />
</p></td>
</tr>
</tbody>
</table>

## PolicyBindingStatus

PolicyBindingStatus is the status for a PolicyBinding resource. The
Operator does not write it.

-   [PolicyBinding](#policybinding)

<table>
<colgroup>
<col style="width: 25%" />
<col style="width: 75%" />
</colgroup>
<thead>
<tr class="header">
<th style="text-align: left;">Field</th>
<th style="text-align: left;">Description</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td
style="text-align: left;"><p><strong><code>currentState</code></strong>
<em>string</em></p></td>
<td style="text-align: left;"><p>Not written by the Operator: it stays
empty.</p></td>
</tr>
<tr class="even">
<td style="text-align: left;"><p><strong><code>usage</code></strong>
<em><a
href="#policybindingusage">PolicyBindingUsage</a></em></p></td>
<td style="text-align: left;"><p>Not written by the Operator.</p></td>
</tr>
</tbody>
</table>

## PolicyBindingUsage

PolicyBindingUsage are metrics regarding the usage of the policyBinding

-   [PolicyBindingStatus](#policybindingstatus)

<table>
<colgroup>
<col style="width: 25%" />
<col style="width: 75%" />
</colgroup>
<thead>
<tr class="header">
<th style="text-align: left;">Field</th>
<th style="text-align: left;">Description</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td
style="text-align: left;"><p><strong><code>authotizations</code></strong>
<em>integer</em></p></td>
<td style="text-align: left;"><p>Not written by the Operator: it stays
0. The field name is spelled as the API has it.</p></td>
</tr>
</tbody>
</table>
