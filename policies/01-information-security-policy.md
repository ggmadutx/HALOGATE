# Information Security Policy

| Field | Value |
| --- | --- |
| Document ID | POL-001 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval, and after a material architecture change |
| Service scope | Halogate V1 guard, console, MCP intercept, and receipts |

## 1. Purpose

This policy establishes the information security requirements for Halogate. Halogate is a self-serve agent runtime circuit breaker and cryptographic receipt engine. The service evaluates guarded tool calls, applies issuer-signed money mandates, and writes hash-chained Ed25519 receipts.

## 2. Scope

This policy applies to:

- The Owner and any employee, contractor, or advisor who receives Halogate access
- Production on Cloudflare Worker `halogate`, D1 database `halogate-v1`, and domain `halogate.io`
- Local development on Node and Postgres
- Source code, secrets, workspace records, receipts, and service logs
- Subprocessors named on `/subprocessors`

This policy does not apply to VybeCheck systems, domains, Workers, or databases.

## 3. Definitions

| Term | Meaning |
| --- | --- |
| Workspace | A customer tenancy created through the developer console |
| Guarded call | A tool or MCP call evaluated by Halogate before execution |
| Receipt | A signed record of a Halogate decision |
| Subprocessor | A third party that processes customer data for Halogate |
| Restricted data | Secrets, API keys, session secrets, and signing keys |

## 4. Roles and responsibilities

| Role | Responsibility |
| --- | --- |
| Owner, Founder, and Counsel | Security accountability, policy approval, incident command, residual-risk acceptance |
| Any person with system access | Follow this policy and report suspected incidents to `security@halogate.io` |

## 5. Policy requirements

### 5.1 Governance

1. The Owner shall approve this policy before it is in force.
2. Controls shall follow the current V1 risk assessment.
3. This draft shall not be cited as an approved control until the Owner records approval.

### 5.2 Protection of information

1. Public traffic shall use HTTPS. Production HTTP shall redirect to HTTPS.
2. Customer console access shall use the HMAC-signed `halogate_session` cookie.
3. API and MCP calls shall require the workspace API key in the `x-api-key` header.
4. API keys shall be stored as SHA-256 hashes. Ciphertext may be retained so the workspace holder can reveal a key in the console.
5. Receipts shall be signed with Ed25519, linked in a SHA-256 hash chain, and masked for personal data at write time.
6. Secrets shall be stored in local `.env`, `.dev.vars`, or Wrangler secrets. Secrets shall not be committed to source.

### 5.3 Required controls

| Control | Requirement |
| --- | --- |
| Internal administrative access | MFA on GitHub, Cloudflare, Stripe, and email |
| Customer console | HMAC-signed session cookie. The current product has no named-user login. |
| Customer API and MCP | Workspace API key |
| Transport | HTTPS, with HSTS on HTTPS responses |
| Receipt integrity | SHA-256 hash chain and Ed25519 signatures |
| Timestamp | RFC 3161 through FreeTSA |
| Logging | Service logs required to operate and secure the product |
| Availability communication | `/status` and `/api/health` |

### 5.4 Incidents

Security incidents shall be reported to `security@halogate.io` and handled under POL-005 and SOP-013. If a personal-data incident affecting a workspace is confirmed, Halogate shall notify the workspace contact without undue delay.

### 5.5 Third parties

Customer data shall be shared only with subprocessors named on `/subprocessors`. Vendor review shall follow POL-006 and SOP-012.

## 6. Exceptions

An exception to this policy requires written approval by the Owner. The approval shall state the control, the reason, the compensating measure, and the review date.

## 7. Enforcement

A violation of this policy may result in removal of access. A suspected violation that affects customer data or production systems shall be treated as an incident under POL-005.

## 8. Records

Halogate shall retain policy approval records, incident records, access-review records, and vendor-assessment records for at least three years after approval, or longer if law or an examination requires it.

## 9. Related documents

POL-003, POL-004, POL-005, POL-006, POL-013, V1 system description, console access narrative

## 10. Review

The Owner shall review this policy at least annually after approval.

## 11. Contact

`security@halogate.io`

## 12. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
