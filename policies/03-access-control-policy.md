# Access Control Policy

| Field | Value |
| --- | --- |
| Document ID | POL-003 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval, and after an access-model change |
| Service scope | Halogate V1 |

## 1. Purpose

This policy controls access to Halogate systems, source code, production infrastructure, and workspace data.

## 2. Scope

This policy covers internal administrative access and customer access to the console, API, and MCP intercept.

## 3. Current access model

Halogate operates two access paths. These paths are distinct controls and shall be described separately in any examination narrative.

### 3.1 Internal administration

Internal administration covers GitHub, Cloudflare, Wrangler, D1, Stripe, and email.

1. Access shall be limited to the Owner and any person the Owner authorizes in writing.
2. MFA shall be enabled before access is used.
3. Production secrets shall be stored as Wrangler secrets or in local secret files. Production secrets shall not be stored in source.

### 3.2 Customer console, API, and MCP

1. A visitor to `/console` may start a workspace or recover one with the sidecar API key. Starting a workspace sets the `halogate_session` cookie.
2. The cookie is HMAC-signed, HttpOnly, SameSite=Lax, Secure on HTTPS, Path=/, and Max-Age of 7 days.
3. The current console has no named-user login and no customer MFA.
4. Possession of a valid session cookie is possession of the workspace for that session.
5. API and MCP calls shall require `x-api-key`.
6. A workspace holder may reveal or rotate the API key from the console.
7. API keys shall be stored as SHA-256 hashes.
8. Recovery shall accept an active, unexpired workspace API key and shall not reveal the key hash.

The console access narrative records this design for auditor review.

## 4. Principles

1. Least privilege
2. Need to know
3. No shared internal administrative credentials
4. Customer data accessed only to operate, support, or secure the service

## 5. Provisioning and removal

1. The Owner shall approve internal access before it is granted.
2. MFA shall be enabled before GitHub, Cloudflare, or Stripe access is used.
3. Access shall be removed within 24 hours after a person no longer requires it.
4. A workspace API key shall be rotated if it is exposed.

## 6. Reviews

| Review | Frequency | Scope |
| --- | --- | --- |
| Internal administrative access | Quarterly | GitHub, Cloudflare, Stripe, email |
| Secrets | Quarterly | Wrangler secrets and local secret files |
| Workspace key handling | After an exposure report | Affected workspace |

SOP-011 is the review procedure.

## 7. Exceptions

An exception requires written approval by the Owner. An exception shall not authorize a customer console design that the product does not implement.

## 8. Records

Access approvals, quarterly reviews, and key-rotation records shall be retained for at least three years.

## 9. Related documents

POL-001, POL-002, POL-011, SOP-011, console access narrative

## 10. Contact

`security@halogate.io`

## 11. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
