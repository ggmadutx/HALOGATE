# Business Continuity Testing SOP

| Field | Value |
| --- | --- |
| Document ID | SOP-014 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Related policy | POL-008 |

## 1. Purpose

This procedure tests whether Halogate can recover the V1 service.

## 2. Timing

The test shall be performed annually and after a Critical outage.

## 3. Procedure

1. Confirm that Worker `halogate` serves `halogate.io`.
2. Confirm that `/api/health` reports database status and timestamp configuration.
3. Confirm that a console workspace can be opened and that a receipt can be written in a non-production check, or confirm production health if a live write is not appropriate.
4. Confirm that the RFC 3161 job can timestamp pending receipts.
5. Confirm the deploy rollback steps in SOP-010.
6. Record results and gaps.

Recovery shall not be tested by deploying Halogate to a VybeCheck Worker.

## 4. Records

Retain continuity-test records for at least three years.

## 5. Contact

`security@halogate.io`

## 6. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
