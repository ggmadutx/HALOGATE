# Data Protection Policy

| Field | Value |
| --- | --- |
| Document ID | POL-004 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval |
| Service scope | Halogate V1 |

## 1. Purpose

This policy sets the requirements for handling personal data and workspace data in the Halogate V1 service.

## 2. Scope

This policy applies to workspace records, receipts, service logs, support and privacy correspondence, and billing data when paid checkout is enabled.

## 3. Data Halogate processes

- Console session data
- Workspace plan, mandate limits, hashed API keys, and public keys
- Guarded tool-call payloads and receipts
- Service logs, which may include an IP address and request path
- Support, security, and privacy messages
- Billing details when paid checkout is enabled

The landing playground runs in the browser and does not write a production receipt.

## 4. Requirements

1. Halogate shall collect only the data required to operate the service.
2. Halogate shall not sell workspace data.
3. Halogate shall share customer personal data only with subprocessors named on `/subprocessors`.
4. Personal data in receipt fields shall be masked at write time.
5. Workspace records and receipts shall be retained while the workspace is active and as needed to verify a receipt chain.
6. Customer personal data shall be processed under the instructions in `/dpa`.
7. Halogate does not operate a DSAR portal. Privacy requests shall be handled under SOP-001.

## 5. Classification

| Level | Examples | Handling |
| --- | --- | --- |
| Public | Documentation, trust notices, status | May be published |
| Internal | Policies, SOPs, draft assessments | Limited to persons with a need |
| Confidential | Workspace records, receipts, logs | Access limited. No public posting. |
| Restricted | API keys, session secrets, signing keys | Secrets handling only. Never commit to source. |

## 6. Requests

Privacy questions and requests for access, correction, or deletion shall be sent to `security@halogate.io` with `[PRIVACY]` in the subject. SOP-001 is the handling procedure. SOP-002 is the deletion and masking procedure.

## 7. Exceptions

An exception requires written approval by the Owner.

## 8. Records

Privacy-request records, deletion records, and classification decisions shall be retained for at least three years.

## 9. Related documents

POL-001, POL-013, SOP-001, SOP-002, `/privacy`, `/dpa`, `/subprocessors`

## 10. Contact

`security@halogate.io`

## 11. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
