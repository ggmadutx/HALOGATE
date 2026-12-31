# Monitoring and Logging Policy

| Field | Value |
| --- | --- |
| Document ID | POL-014 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval |
| Service scope | Halogate V1 |

## 1. Purpose

This policy sets logging and monitoring requirements for the V1 service.

## 2. Monitored items

- `/api/health` and `/status`
- Cloudflare Worker observability
- Application logs for boot, receipt ingest, RFC 3161 jobs, and webhook retries
- Guard decisions written as receipts
- Vulnerability reports to `security@halogate.io`

## 3. Logging requirements

1. Halogate shall keep logs required to operate and secure the service.
2. Logs may include an IP address and request path.
3. Raw API keys, session secrets, and signing keys shall not be written to logs.
4. Personal data in receipts shall be masked at write time.
5. Receipt timestamp jobs shall run on the 15-minute Worker cron.

## 4. Review

The Owner shall review health, failed deploys, and open incidents. SOP-008 is the monitoring procedure.

## 5. Exceptions

An exception requires written approval by the Owner.

## 6. Records

Material monitoring failures and the actions taken shall be retained for at least three years.

## 7. Related documents

POL-005, POL-008, SOP-008, `/status`

## 8. Contact

`security@halogate.io`

## 9. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
