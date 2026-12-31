# Incident Response Execution SOP

| Field | Value |
| --- | --- |
| Document ID | SOP-013 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Related policy | POL-005 |

## 1. Purpose

This procedure executes incident response for Halogate V1.

## 2. Procedure

1. Open a record with the time, reporter, and observed facts.
2. Check `/status` and `/api/health`.
3. Classify severity under POL-005.
4. Contain the incident:
   - Rotate an exposed API key, session secret, or signing key.
   - Roll back a failed Worker deploy if required.
   - Disable a workspace if its key is abused.
5. Preserve relevant logs.
6. Notify affected workspace contacts if personal data is involved.
7. Recover and recheck health, receipt writes, and administrative access.
8. For Critical and High events, complete a post-incident review within 10 business days.

Public vulnerability reports shall follow `/security` and POL-015.

## 3. Records

Retain incident records for at least three years.

## 4. Contact

`security@halogate.io`

## 5. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
