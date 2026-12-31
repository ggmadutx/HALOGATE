# Continuous Monitoring SOP

| Field | Value |
| --- | --- |
| Document ID | SOP-008 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Related policy | POL-014 |

## 1. Purpose

This procedure monitors V1 availability, receipt timestamping, and security reports.

## 2. Checks

| Check | Location | Cadence |
| --- | --- | --- |
| Service health | `/api/health` and `/status` | Daily, and after deploy |
| Worker logs | Cloudflare observability | After deploy and during incidents |
| RFC 3161 job | Pending receipts and Worker cron | Daily |
| Vulnerability mail | `security@halogate.io` | Each business day |
| Production host | `https://halogate.io/api/health` | Daily |

## 3. Procedure

1. Open `/status` and confirm overall status, database status, and timestamp configuration.
2. If health is degraded, start SOP-013.
3. If receipts remain pending beyond the 15-minute timestamp job, check FreeTSA and the Worker cron.
4. Record material failures and the action taken.

## 4. Records

Retain material monitoring records for at least three years.

## 5. Contact

`security@halogate.io`

## 6. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
