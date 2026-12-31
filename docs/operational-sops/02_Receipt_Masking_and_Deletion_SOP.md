# Receipt Masking and Workspace Deletion SOP

| Field | Value |
| --- | --- |
| Document ID | SOP-002 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Related policy | POL-004, POL-013 |
| Disposition | Repurposed from the earlier crypto-shredding SOP |

## 1. Purpose

This procedure operates write-time receipt masking and handles workspace deletion. Halogate V1 does not destroy customer data by cryptographic shredding.

## 2. Masking

1. Guarded tool calls shall write receipts through the receipt ingest path.
2. Personal data in receipt fields shall be masked at write time by the PII masking utility.
3. If a receipt is stored with unmasked personal data, the event shall be treated as a High incident under POL-005. The stored field shall be masked or removed, and the ingest path shall be reviewed.

## 3. Deletion

1. Confirm the requester under SOP-001.
2. Identify the workspace, API keys, mandates, and receipts.
3. Delete or disable workspace credentials.
4. Delete workspace records that are not required to verify an issued receipt chain, unless retention is required by law.
5. Record the items deleted, the items retained, and the reason for retention.

Receipts already issued may be retained as operational evidence of Halogate decisions. Masked fields shall remain masked.

## 4. Records

Retain deletion records for at least three years.

## 5. Contact

`security@halogate.io`

## 6. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
