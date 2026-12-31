# Incident Response Policy

| Field | Value |
| --- | --- |
| Document ID | POL-005 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval, and after a Critical incident |
| Service scope | Halogate V1 |

## 1. Purpose

This policy defines how Halogate detects, contains, recovers from, and reviews security and availability incidents.

## 2. Scope

This policy applies to production, internal administrative systems, receipts, workspace data, and public vulnerability reports.

## 3. Incident criteria

An incident includes any of the following:

1. Unauthorized access to GitHub, Cloudflare, D1, Stripe, or a workspace
2. Exposure of an API key, session secret, or signing key
3. Confirmed personal-data exposure
4. Production outage or degraded `/api/health`
5. Receipt-chain integrity failure
6. Successful abuse of the guard, MCP intercept, or console

## 4. Severity and response start

| Severity | Example | Start response |
| --- | --- | --- |
| Critical | Production unavailable, confirmed data exposure, key compromise | Immediate |
| High | Exploitable vulnerability, suspected unauthorized access | Within 4 hours |
| Medium | Contained issue with limited impact | Within 1 business day |
| Low | Failed probe or policy miss with no data impact | Within 3 business days |

## 5. Roles

The Owner is the incident commander. Any person who observes an incident shall report it to `security@halogate.io`.

## 6. Response requirements

1. Record the time, reporter, and observed facts.
2. Classify severity.
3. Contain the incident. Containment may include rotating exposed keys, disabling a workspace, or rolling back a deploy.
4. Check `/status` and `/api/health`.
5. Notify affected workspace contacts if personal data is involved.
6. Recover and verify health, receipts, and access.
7. Complete a post-incident review for Critical and High events within 10 business days.

SOP-013 is the execution procedure. Public vulnerability reports shall follow `/security` and POL-015.

## 7. Exceptions

A deviation from the response timetable requires written approval by the Owner and shall be recorded in the incident file.

## 8. Records

Incident records and post-incident reviews shall be retained for at least three years.

## 9. Related documents

POL-001, POL-014, POL-015, SOP-013, `/status`, `/security`

## 10. Contact

`security@halogate.io`

## 11. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
