# Secure Development Policy

| Field | Value |
| --- | --- |
| Document ID | POL-011 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval |
| Service scope | Halogate V1 |

## 1. Purpose

This policy sets secure development requirements for the Halogate V1 TypeScript service.

## 2. Requirements

1. Receipt and session cryptography shall use TypeScript and `node:crypto`.
2. Node with Postgres and Cloudflare Worker with D1 shall remain aligned when persistence, receipts, scheduled jobs, rate limits, or boot logic change.
3. Cloudflare persistence shall use D1 SQL. Production code shall not rely on Postgres row-level security, `set_config`, `gen_random_uuid`, `timestamptz`, or `jsonb`.
4. Receipt ingest shall be awaited.
5. `.env`, `.dev.vars`, and other secrets shall not be committed.
6. Changes shall be reviewed before merge.
7. Dependencies shall remain within the current stack majors unless a documented stronger reason exists.

## 3. Verification

| Change | Required check |
| --- | --- |
| Any code change | `npx tsc --noEmit` |
| Guard, amount, mandate, or receipt | Guard tests |
| Runtime or public path | `npx tsx scripts/smoke-test-v1.ts` |
| Cloudflare runtime | Local Wrangler `/api/health` |

## 4. Exceptions

An exception requires written approval by the Owner.

## 5. Records

Review notes, test results, and exception approvals shall be retained with the change record.

## 6. Related documents

POL-007, POL-013, POL-015, SOP-007, SOP-010

## 7. Contact

`security@halogate.io`

## 8. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
