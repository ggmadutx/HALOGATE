# Risk Management Policy

| Field | Value |
| --- | --- |
| Document ID | POL-009 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Classification | Internal |
| Review cycle | Annual after approval, after a Critical incident, and after a material architecture change |
| Service scope | Halogate V1 |

## 1. Purpose

This policy sets how Halogate identifies, rates, treats, and reviews risk for the V1 service.

## 2. Process

1. Identify risks to guard decisions, receipts, console access, subprocessors, and availability.
2. Rate likelihood and impact as Low, Medium, or High.
3. Treat each risk with a control, a documented acceptance, or a planned change.
4. Record the risk in the V1 risk assessment.
5. Review the register at least annually, after a Critical incident, and after a material architecture change.

## 3. Current focus areas

- Console access without named-user login or customer MFA
- API key exposure
- Receipt integrity and timestamp delay
- Subprocessor dependency on Cloudflare and FreeTSA
- Production checkout remaining disabled
- Inaccurate public or internal statements carried forward from the earlier product

## 4. Acceptance

Only the Owner may accept a residual High risk. Acceptance shall be in writing and shall state the risk, the reason, and the review date.

## 5. Records

The risk register and acceptance records shall be retained for at least three years.

## 6. Related documents

POL-001, V1 risk assessment, vendor assessments

## 7. Contact

`security@halogate.io`

## 8. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
