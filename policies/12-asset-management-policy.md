# Asset Management Policy

| Field | Value |
| --- | --- |
| Document ID | POL-012 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval, and during the quarterly access review |
| Service scope | Halogate V1 |

## 1. Purpose

This policy identifies the assets that store or process Halogate information and assigns ownership.

## 2. Current assets

| Asset | Owner | Classification |
| --- | --- | --- |
| Repository `HALOGATE` | Owner, Founder, and Counsel | Confidential |
| Worker `halogate` | Owner, Founder, and Counsel | Critical |
| D1 `halogate-v1` | Owner, Founder, and Counsel | Critical |
| Domain `halogate.io` | Owner, Founder, and Counsel | Critical |
| Session secret, API keys, Ed25519 keys | Owner, Founder, and Counsel | Restricted |
| Workspace records and receipts | Owner, Founder, and Counsel | Confidential |
| Local Postgres on `127.0.0.1:54329` | Owner, Founder, and Counsel | Internal development |
| GitHub, Cloudflare, and Stripe accounts | Owner, Founder, and Counsel | Restricted administrative |

VybeCheck assets are out of scope and shall remain separate.

## 3. Requirements

1. Each critical asset shall have the Owner as accountable owner.
2. Production secrets shall be inventoried during the quarterly access review. Secret values shall not be copied into the inventory.
3. Retired Replit, Neon, and earlier GRC systems are not current Halogate assets.
4. A lost device that can reach GitHub, Cloudflare, or Stripe shall be reported immediately to `security@halogate.io`.

## 4. Exceptions

An exception requires written approval by the Owner.

## 5. Records

The asset inventory and lost-device reports shall be retained for at least three years.

## 6. Related documents

POL-003, POL-008, POL-013, SOP-011

## 7. Contact

`security@halogate.io`

## 8. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
