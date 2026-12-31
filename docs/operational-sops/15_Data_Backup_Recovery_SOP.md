# Data Backup and Recovery SOP

| Field | Value |
| --- | --- |
| Document ID | SOP-015 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Related policy | POL-008 |

## 1. Purpose

This procedure protects and restores V1 workspace and receipt data.

## 2. Production

1. Production data resides in D1 `halogate-v1`.
2. Recovery shall use the Cloudflare D1 restore capabilities available to the account.
3. The source of truth for code is the `HALOGATE` repository.
4. Secrets shall be restored from Wrangler secrets or from the Owner secret store. Secrets shall not be restored from git.

## 3. Local development

Local Node uses Postgres on `127.0.0.1:54329`. Local data is not the production store.

## 4. Restore procedure

1. Declare an incident under SOP-013 if production data is unavailable.
2. Restore D1 using the current Cloudflare recovery path.
3. Confirm `/api/health` and a receipt read.
4. Resume the RFC 3161 job for unanchored receipts.
5. Record the restore time and any data gap.

Production shall not be restored from the default Neon URL in local `.env`.

## 5. Records

Retain restore records for at least three years.

## 6. Contact

`security@halogate.io`

## 7. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
