# Vendor Management Policy

| Field | Value |
| --- | --- |
| Document ID | POL-006 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval |
| Service scope | Halogate V1 |

## 1. Purpose

This policy governs third parties that host Halogate, timestamp receipts, or process billing data.

## 2. Scope

This policy applies to subprocessors named on `/subprocessors` and to any proposed vendor that would process customer personal data.

## 3. Current subprocessors

| Vendor | Purpose | Status |
| --- | --- | --- |
| Cloudflare, Inc. | Hosts `halogate.io`, Worker `halogate`, and D1 `halogate-v1` | Active |
| FreeTSA | RFC 3161 timestamps for receipt batches | Active |
| Stripe | Paid checkout and subscription billing | Named. Used when paid checkout is enabled. |

The public list is `/subprocessors`. The data processing terms are `/dpa`.

## 4. Requirements

1. A critical vendor that processes customer data shall be reviewed before use and at least annually.
2. The review shall cover purpose, data shared, location, public security documentation, and offboarding.
3. A new subprocessor that will process customer personal data shall be added to `/subprocessors` before processing begins.
4. Customers may object as described in `/dpa`.
5. SOP-012 is the assessment procedure. Current assessments are recorded in the V1 vendor assessment document.

## 5. Offboarding

When a vendor is removed, Halogate shall revoke access, confirm data handling, and update `/subprocessors`.

## 6. Exceptions

An exception requires written approval by the Owner.

## 7. Records

Vendor assessments and offboarding records shall be retained for at least three years.

## 8. Related documents

POL-001, POL-004, SOP-012, vendor assessments

## 9. Contact

`security@halogate.io`

## 10. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
