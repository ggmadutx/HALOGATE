# Cryptography Policy

| Field | Value |
| --- | --- |
| Document ID | POL-013 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval, and after a cryptographic design change |
| Service scope | Halogate V1 |

## 1. Purpose

This policy sets the cryptographic controls used by Halogate V1.

## 2. Approved uses

| Use | Method |
| --- | --- |
| Transport | HTTPS and TLS |
| Session cookie | HMAC with `SESSION_SECRET` |
| API key storage | SHA-256 hash. Optional ciphertext for console reveal. |
| Receipt hash | SHA-256 |
| Receipt signature | Ed25519 |
| Mandate signature | Issuer Ed25519 key |
| Timestamp | RFC 3161 through FreeTSA |
| Random values | `node:crypto` |

Custom cryptography shall not be used.

## 3. Key handling

1. `SESSION_SECRET` is required on Cloudflare.
2. Signing keys and API keys are Restricted.
3. Keys shall not be committed to source.
4. An exposed workspace API key shall be rotated from the console.
5. An exposed session secret or signing key shall be treated as a Critical incident under POL-005.

## 4. Out of scope

Halogate V1 does not operate crypto-shredding or AWS KMS customer-key destruction. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued). The related job records queued interest only and does not broadcast a mainnet transaction. RFC 3161 is the active timestamp anchor.

## 5. Exceptions

An exception requires written approval by the Owner.

## 6. Records

Key-rotation records and cryptographic incident records shall be retained for at least three years. Secret values shall not be stored in those records.

## 7. Related documents

POL-001, POL-004, SOP-002

## 8. Contact

`security@halogate.io`

## 9. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
