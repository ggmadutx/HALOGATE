# V1 Vendor Assessments

| Field | Value |
| --- | --- |
| Document ID | V1-SOC2-VENDORS |
| Version | 0.1-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Related policy | POL-006 |
| Related procedure | SOP-012 |

## 1. Purpose

This document records the current subprocessors for Halogate V1. The draft uses public vendor documentation. It is not an approval and it is not a substitute for the vendor reports themselves.

## 2. Cloudflare, Inc.

| Field | Assessment |
| --- | --- |
| Purpose | Hosts `halogate.io`, Worker `halogate`, and D1 `halogate-v1` |
| Data | Workspace records, receipts, logs, and request data |
| Location | United States, on the Cloudflare global network |
| Public assurance | Cloudflare publishes SOC 2 Type II, ISO 27001, and related reports |
| Halogate use | Production runtime |
| Residual risk | Production availability and data location depend on Cloudflare |
| Status | Active |

## 3. FreeTSA

| Field | Assessment |
| --- | --- |
| Purpose | RFC 3161 timestamps for receipt batches |
| Data | SHA-256 Merkle root of receipt hashes |
| Location | Not stated on freetsa.org |
| Public assurance | Public TSA certificates and verification instructions |
| Halogate use | Active timestamp anchor |
| Residual risk | Timestamp delay if the TSA is unavailable. Receipts remain pending. |
| Status | Active |

## 4. Stripe

| Field | Assessment |
| --- | --- |
| Purpose | Paid checkout and subscription billing |
| Data | Billing contact and payment details |
| Location | United States |
| Public assurance | Stripe publishes SOC 2 Type II, PCI DSS Level 1, and ISO 27001 |
| Halogate use | When paid checkout is enabled |
| Residual risk | Production checkout currently reports that checkout is not configured |
| Status | Named. Not processing production checkout as of 31 December 2026. |

## 5. Review cycle

These vendors shall be reassessed at least annually under SOP-012. `/subprocessors` shall be updated before a new vendor processes customer personal data.

## 6. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
