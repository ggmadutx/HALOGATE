# Acceptable Use Policy

| Field | Value |
| --- | --- |
| Document ID | POL-002 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval |
| Service scope | Halogate V1 |

## 1. Purpose

This policy defines acceptable use of Halogate systems, accounts, credentials, and data.

## 2. Scope

This policy applies to any person who uses Halogate devices, accounts, repositories, Cloudflare, Stripe, local development environments, or production systems.

## 3. Roles and responsibilities

| Role | Responsibility |
| --- | --- |
| Owner, Founder, and Counsel | Authorize production access and enforce this policy |
| Any person with system access | Use Halogate systems only as this policy permits |

## 4. Required use

Personnel shall:

1. Use unique credentials and MFA on GitHub, Cloudflare, Stripe, and email.
2. Lock devices when unattended.
3. Keep customer data in approved systems only.
4. Report suspected incidents, lost credentials, or lost devices immediately to `security@halogate.io`.
5. Keep Halogate work on Halogate systems.
6. Keep Halogate credentials, Workers, databases, and domains separate from VybeCheck.

## 5. Prohibited use

Personnel shall not:

1. Share credentials or API keys.
2. Commit secrets to source.
3. Bypass security controls.
4. Use production customer data for testing that is not required to operate or repair the service.
5. Access workspace data without an operational need.
6. Publish Halogate on a VybeCheck Worker or on `*.vybecheck.workers.dev`.

## 6. Development and production

1. Code shall be reviewed before merge.
2. Production changes shall follow POL-007 and SOP-010.
3. Production access shall be limited to the Owner and any person the Owner authorizes in writing.
4. Halogate shall be deployed only as Worker `halogate` on `halogate.io`.

## 7. Monitoring

Halogate may review system use to protect the service, investigate incidents, and meet legal obligations. Review of customer workspace data shall be limited to an operational, support, or security need.

## 8. Exceptions

An exception requires written approval by the Owner.

## 9. Enforcement

A violation may result in removal of access and, where customer data or production systems are affected, incident handling under POL-005.

## 10. Related documents

POL-001, POL-003, POL-004, POL-007

## 11. Contact

`security@halogate.io`

## 12. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
