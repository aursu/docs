# 62 — Second audit, batch B1a: critical `mc` findings

Date: 2026-12-21. The second docs audit (a report of 678 findings made against
docs `4c7e072`, minio aursu.16, mc aursu.8 and operator `.10`) is worked through
in batches. B1a holds its 38 critical findings on the `mc` and `mc admin`
reference pages.

## How each finding was checked

Against the current releases, not the report's: docs `main` at `a49b610`,
mc `RELEASE.2026-12-21T10-46-56Z.aursu.10`, minio
`RELEASE.2026-12-20T17-23-16Z.aursu.19`, minio-pkg `v3.1.3-aursu.2`. Every
command was run on the build host with mc aursu.10 against a MinIO aursu.19
server (four tmpfs drives), unless the defect is visible in the text alone (a
syntax block naming another command). 37 findings were confirmed; one was
confirmed in part:

- `mc anonymous links --recursive ALIAS` works in aursu.10 (the report said
  the flag has to come before `links`). Only the syntax block, which named
  `mc policy links`, is wrong; the example stays.

One more defect of the same kind was found on a neighbouring page:
`mc-legalhold-clear.rst` had a "Retrieve the Legal Hold Status" example that
runs `mc legalhold clear`.

## What changed

- **Commands that do something else.** `mc admin group rm` takes `MEMBERS` to
  remove users from a group; the page told readers to use `mc admin user rm`,
  which deletes the account. `mc legalhold info` replaces `mc legalhold clear`
  in the "Retrieve" example; the clear page's example now says what it does.
- **Commands and flags that do not exist.** `--api-version` (not
  `--api_version`), `mc admin rebalance status`, `mc admin replicate rm`,
  `mc admin trace --response-duration` (not `--filter-duration`), `mc anonymous
  get/get-json/list/set/set-json/links` (not `mc policy ...` or no subcommand),
  `mc batch status TARGET JOBID`, `mc ilm tier check/ls/rm` syntax blocks,
  `--size-gt`, `--with-lock`, `mc ready`, `--license`, one `--region`.
- **Values the parser refuses.** `--retention-duration` takes `#d` or `#y`;
  `mc share download --expire` takes a Go duration from `1s` to `168h`, no
  `d`; alias URLs without a path.
- **Required flags and arguments.** `--force` with `mc rm --recursive` and
  `--versions`; `mc retention set --default` without `--recursive`; `mc event
  ls ALIAS [ARN]` (the ARN is optional, the extra alias is gone); `mc idp ldap
  policy attach/detach ALIAS POLICY...`; `mc diff` compares folders only.
- **Names.** `admin:DescribeBatchJob`; `MC_WEB_IDENTITY_TOKEN_FILE_<alias>`.
- **A flag that does not work.** `mc admin scanner trace --response-duration`
  is declared as a switch in mc (`cmd/admin-scanner-trace.go`), so `5ms` is
  taken as an argument and the command stops with a usage error. The page says
  so and points to `mc admin trace --call scanner --response-duration 5ms`.
  `mc batch cancel --id` is likewise accepted and never read; the page says so.

## Not changed here

- The two mc defects (`--response-duration` declared as a switch; `--id` of
  `mc batch cancel` never read) belong to the mc code and are reported there.
