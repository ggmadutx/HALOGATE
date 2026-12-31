# Access Review SOP

| Field | Value |
| --- | --- |
| Document ID | SOP-011 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Related policy | POL-003 |

## 1. Purpose

This procedure reviews internal administrative access and secret handling. Customer console sessions are described in the console access narrative. They are not reviewed as named administrative accounts.

## 2. Quarterly procedure

1. List persons with GitHub, Cloudflare, Stripe, and email access.
2. Confirm that each person still requires access.
3. Confirm that MFA is enabled on those accounts.
4. List Wrangler secrets for Worker `halogate`. Do not copy secret values into the review record.
5. Remove unused access within 24 hours of the decision.
6. Record the date, reviewer, accounts reviewed, and removals.

## 3. Exposure

If a workspace API key is exposed, rotate the key from the console and record the workspace identifier.

## 4. Records

Retain access-review records for at least three years.

## 5. Contact

`security@halogate.io`

## 6. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
