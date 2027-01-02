# V1 Risk Assessment

| Field | Value |
| --- | --- |
| Document ID | V1-SOC2-RISK |
| Version | 0.1-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Related policy | POL-009 |

## 1. Purpose

This assessment records current V1 risks for Owner review. Ratings are draft judgments. They are not approved residual-risk acceptances.

## 2. Rating method

Likelihood and impact are rated Low, Medium, or High. Residual risk is the remaining exposure after the current treatment.

## 3. Register

| ID | Risk | Likelihood | Impact | Current treatment | Residual |
| --- | --- | --- | --- | --- | --- |
| R1 | Console session cookie is stolen | Medium | High | HttpOnly, Secure on HTTPS, SameSite=Lax, 7-day expiry, API-key recover | High until the Owner accepts R1 in writing |
| R2 | Workspace API key is exposed | Medium | High | Hash at rest. Console rotation. | Medium |
| R3 | Receipt chain write fails or is not awaited | Low | High | Ingest is awaited. Smoke tests cover persist and verify. | Low |
| R4 | FreeTSA is unavailable | Medium | Medium | Receipts remain pending. The timestamp job retries every 15 minutes. | Medium |
| R5 | Cloudflare outage | Low | High | Provider status. `/status` and `/api/health`. | Medium |
| R6 | Secret committed or leaked | Low | High | Secrets remain out of source. Incident rotation. | Medium |
| R7 | An inaccurate GRC or STAR claim is published | Medium | Medium | Public trust pages list current controls only. | Low after notice deploy |
| R8 | Production checkout is enabled before billing notices are updated | Medium | Medium | Terms and cookies state that checkout is not enabled. | Medium |
| R9 | Halogate is deployed to a VybeCheck Worker | Low | High | Isolation rules. Deploy only Worker `halogate`. | Low |
| R10 | Local Node is pointed at the default Neon URL | Medium | Medium | Local development uses Postgres on `127.0.0.1:54329`. | Medium |

## 4. Owner decisions

1. On 1 January 2027 the Owner decided that the customer console remains cookie-bootstrap for V1. Named-user login is deferred.
2. Whether Availability is included in the first SOC 2 scope. `/status` is a live check and is not a historical uptime report.
3. Whether paid checkout is enabled before or after the Type 1 window.
4. Residual High risk R1 still needs written acceptance before Type 1. The V1 product change to named-user login is not the chosen treatment.

## 5. Related documents

POL-009, system description, console access narrative, vendor assessments

## 6. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
