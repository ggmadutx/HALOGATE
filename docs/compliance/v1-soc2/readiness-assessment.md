# V1 SOC 2 Type 1 Readiness Assessment

| Field | Value |
| --- | --- |
| Document ID | V1-SOC2-READY |
| Version | 0.1-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Proposed scope | Halogate V1 guard, console, MCP intercept, and receipts on Worker `halogate` and D1 `halogate-v1` |
| Proposed criteria | Security. Availability only if the Owner includes it. |

## 1. Purpose

This assessment evaluates whether Halogate V1 is ready to begin a SOC 2 Type 1 examination. It does not reuse the March 2026 scores for `app.halogate.io`.

## 2. Summary

The V1 service has operating product controls and a rewritten draft policy set. The service is not ready to start a Type 1 examination until the Owner approves the documents, deploys the current public notices, and decides the console-access design.

## 3. Trust Services Criteria mapping

| Area | Draft status | Observation |
| --- | --- | --- |
| CC1 Control environment | Partial | Owner accountability is defined. Policies remain drafts. |
| CC2 Communication | Partial | Public notices exist in the local tree. Production deploy remains pending Owner authorization. |
| CC3 Risk assessment | Partial | A draft risk register exists. Owner review is open. |
| CC4 Monitoring | Partial | `/status` and `/api/health` exist in the local tree. Historical uptime is not published. |
| CC5 Control activities | Partial | Policies and SOPs are rewritten as drafts. |
| CC6 Logical access | Gap | Internal MFA is a policy requirement. The customer console has no named-user login or MFA. |
| CC7 System operations | Partial | Health, incident, and vulnerability procedures are drafted. |
| CC8 Change management | Partial | Typecheck, tests, and deploy isolation are defined. Operating evidence still requires collection. |
| CC9 Risk mitigation | Partial | The subprocessor list and vendor assessments are drafted. |

## 4. Items suitable for auditor presentation after approval

- Guarded tool calls and MCP intercept
- Issuer-signed mandates
- Hash-chained Ed25519 receipts
- Write-time PII masking
- HTTPS, HSTS, and CSP
- RFC 3161 timestamps
- The POL and SOP set, after Owner approval

## 5. Items to close or explicitly accept before Type 1

1. Owner approval of this draft set
2. Deploy of current public notices, DPA, subprocessors, and status page
3. Decision on customer console access design
4. First recorded access review, vendor review, and health check under the new SOPs
5. Confirmation that production checkout language remains accurate

## 6. Out of this assessment

CSA STAR, ISO 27001, penetration testing, and SOC 2 Type II.

## 7. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
