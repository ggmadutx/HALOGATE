# Console Access Narrative

| Field | Value |
| --- | --- |
| Document ID | V1-SOC2-ACCESS |
| Version | 0.1-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Related policy | POL-003 |

## 1. Purpose

This narrative describes the current access design so that a Type 1 review uses the operating product rather than earlier MFA and role-based access claims.

## 2. Customer console

1. A visitor opens `/console`.
2. If no valid session exists, the console offers Start workspace or Recover with the sidecar API key. It does not create a workspace on page load.
3. Start workspace posts to `/api/v1/console/bootstrap`. Recover posts the API key to `/api/v1/console/recover`.
4. A successful start or recover sets `halogate_session`.
5. The cookie is HMAC-signed, HttpOnly, SameSite=Lax, Secure on HTTPS, Path=/, and Max-Age of 7 days.
6. The console then loads the workspace, policy, keys, and receipt ledger for that session.

The current product has no named-user registration, password login, or customer MFA. Possession of the session cookie is possession of the workspace for that session. The console has no sign-out control. A holder who loses the cookie recovers the workspace with the sidecar API key.

## 3. Customer API and MCP

1. Calls require `x-api-key`.
2. Keys are stored as SHA-256 hashes.
3. The console may reveal a key to the session holder and may rotate the key.
4. MCP intercept uses the same workspace key.

## 4. Internal administration

GitHub, Cloudflare, Wrangler, D1, Stripe, and email are internal administrative systems. POL-003 requires MFA on those systems. Those controls are separate from the customer console.

## 5. Examination implication

On 1 January 2027 the Owner decided that Halogate V1 keeps cookie-bootstrap and API-key recovery. Named-user login and customer MFA stay deferred. A Type 1 Security report may describe this design accurately after the Owner accepts residual risk R1 in writing. This draft records the current design and that V1 decision. The packet remains unapproved.

## 6. Related documents

POL-003, SOP-011, system description

## 7. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
