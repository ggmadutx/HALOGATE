# Business Continuity Policy

| Field | Value |
| --- | --- |
| Document ID | POL-008 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval, and after a Critical outage |
| Service scope | Halogate V1 |

## 1. Purpose

This policy sets how Halogate maintains availability of the V1 service and recovers from disruption.

## 2. Dependencies

| Dependency | Role | Continuity note |
| --- | --- | --- |
| Cloudflare Worker `halogate` | Production compute and site | Provider status is published at cloudflarestatus.com |
| D1 `halogate-v1` | Production workspace and receipt store | Recovery follows Cloudflare D1 capabilities |
| FreeTSA | RFC 3161 timestamps | Receipts may remain pending until the timestamp job succeeds |
| Stripe | Billing when checkout is enabled | Paid checkout is not enabled on production as of 31 December 2026 |
| Local Node and Postgres | Development runtime | Not the production store |

## 3. Requirements

1. Production hosting shall remain on Worker `halogate` and `halogate.io`.
2. Receipt ingest shall complete before a write is treated as successful. Receipt chain writes shall not be left unawaited.
3. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued). RFC 3161 is the active timestamp anchor.
4. Availability shall be reported on `/status` and `/api/health`.
5. SOP-014 shall test recovery. SOP-015 shall govern backup and restore.
6. Recovery testing shall not deploy Halogate to a VybeCheck Worker.

## 4. Recovery priorities

1. Restore public HTTPS and `/api/health`.
2. Restore console, guard, MCP intercept, and receipt writes.
3. Resume RFC 3161 timestamping for pending receipts.
4. Confirm that no cross-product deploy occurred.

## 5. Exceptions

An exception requires written approval by the Owner.

## 6. Records

Continuity tests and restore records shall be retained for at least three years.

## 7. Related documents

POL-005, POL-014, SOP-014, SOP-015, `/status`

## 8. Contact

`security@halogate.io`

## 9. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
