# Halogate V1 System Description

| Field | Value |
| --- | --- |
| Document ID | V1-SOC2-SYS |
| Version | 0.1-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Proposed examination | SOC 2 Type 1 |
| Proposed criteria | Security. Availability only if the Owner includes it. |

## 1. Purpose

This system description identifies the Halogate V1 service, infrastructure, trust boundaries, and principal controls for Owner review and for a later Type 1 examination.

## 2. Service

Halogate is a self-serve agent runtime circuit breaker and cryptographic receipt engine. The service sits in front of money-moving tools, reads the USD amount from the payload, applies the issuer-signed mandate, and writes a signed receipt for each decision.

Decision values are `ALLOW`, `DENY`, `STEP_UP_REQUIRED`, and `LOOP_DETECTED_DENY`.

Plans are Free, with 10,000 guarded calls a month; Pro at $99 for 250,000 calls and step-up webhooks; and Scale at $399 with audit export. Paid checkout is not enabled on production as of 31 December 2026.

## 3. In-scope components

- Public site `halogate.io`
- Developer console
- Guard SDK and hosted receipt ingest
- MCP intercept at `/mcp`
- Mandate evaluation
- Ed25519 receipts, SHA-256 hash chain, and write-time PII masking
- RFC 3161 timestamping
- Public notices at `/trust`, `/security`, `/privacy`, `/cookies`, `/terms`, `/dpa`, `/subprocessors`, `/status`, and `/verify`

## 4. Out-of-scope components

- Earlier GRC portal, DSAR portal, crypto-shredding, RAG, ZK, and legal e-sign
- VybeCheck
- Local Node and Postgres, which constitute the development runtime

Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued). The scheduled job may record queued interest for an eligible Scale workspace. The job does not broadcast a mainnet transaction. RFC 3161 is the active timestamp anchor.

## 5. Infrastructure

| Component | Production value |
| --- | --- |
| Compute and site | Cloudflare Worker `halogate` |
| Database | D1 `halogate-v1` |
| Domain | `halogate.io` |
| Timestamp authority | FreeTSA at `https://freetsa.org/tsr` |
| Billing | Stripe, when paid checkout is enabled |
| `workers_dev` and preview URLs | False |
| Scheduled jobs | Worker cron every 15 minutes |

Local development uses Node and Postgres on `127.0.0.1:54329`.

## 6. Trust boundaries

1. Customers reach the console with the `halogate_session` cookie.
2. Agents and sidecars call the API or MCP intercept with `x-api-key`.
3. Cloudflare terminates public HTTPS and executes the Worker.
4. FreeTSA receives a SHA-256 Merkle root. FreeTSA does not receive receipt payloads.
5. Stripe receives billing data only when checkout is enabled.

## 7. Principal controls

- HTTPS redirect, HSTS, and first-party Content Security Policy
- HMAC-signed console cookie
- Hashed workspace API keys
- Issuer-signed money mandates
- Hash-chained Ed25519 receipts
- Write-time masking of personal data in receipts
- RFC 3161 anchor job on the 15-minute Worker cron
- Public vulnerability reporting at `/security`

## 8. Complementary user-entity responsibilities

Customers are responsible for the payloads their agents send, for protecting workspace API keys, and for protecting the console session cookie.

## 9. Subservice organizations

Subservice organizations are listed at `/subprocessors` and assessed in `vendor-assessments.md`.

## 10. Related documents

POL-001 through POL-015, SOP-001, SOP-002, SOP-006 through SOP-015, console access narrative, risk assessment, readiness assessment

## 11. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
