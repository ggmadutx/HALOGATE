# Change Management Policy

| Field | Value |
| --- | --- |
| Document ID | POL-007 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval |
| Service scope | Halogate V1 |

## 1. Purpose

This policy controls changes to Halogate code, schema, Worker configuration, secrets, and public notices.

## 2. Scope

This policy applies to the `HALOGATE` repository, Worker `halogate`, D1 `halogate-v1`, Wrangler configuration, and public pages on `halogate.io`.

## 3. Change types

| Type | Examples | Approval |
| --- | --- | --- |
| Standard | Documentation, copy, dependency patch | Owner review |
| Normal | Guard, receipt, console, MCP, billing, D1 migration | Review, typecheck, tests, then deploy only after Owner authorization |
| Emergency | Production outage or critical vulnerability | Remediate first. Review immediately after. |

## 4. Required checks before production deploy

1. `npx tsc --noEmit`
2. Guard tests when guard, amount, mandate, or receipt behavior changes
3. `npx tsx scripts/smoke-test-v1.ts` against the affected runtime
4. Local Wrangler `/api/health` when Cloudflare runtime changes
5. Confirmation that the deploy target is Worker `halogate`, D1 `halogate-v1`, and `halogate.io`
6. Confirmation that `workers_dev` and `preview_urls` remain false

A production deploy shall occur only when the Owner authorizes it.

## 5. Records

Halogate shall retain the pull request or commit, the test result, and the deploy note. SOP-010 is the execution procedure.

## 6. Exceptions

An emergency change may proceed before ordinary review. The Owner shall review the change immediately after the production condition is contained.

## 7. Related documents

POL-011, POL-015, SOP-010

## 8. Contact

`security@halogate.io`

## 9. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
