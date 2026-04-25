# Pull Request Template: Halogate Compliance Enforcement

## Summary

Provide a brief description of the changes and the problem they solve.

## Type of Change

- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Security/Hardening update (no feature change, but improves security posture)

## Compliance & Security Checklist (SOC 2 CC6.1 / CC7.1)

- [ ] **Multi-tenant Isolation**: Does this change touch data? If so, have you verified `orgProfileId` scoping?
- [ ] **Audit Logging**: Does this change add or modify sensitive operations? Are they logged in `audit_logs`?
- [ ] **Read-side Auditing**: If accessing PII/Evidence, is `auditReadSide` middleware applied?
- [ ] **Data Validation**: Have you used Zod schemas (`validateBody`/`validateQuery`) for all new inputs?
- [ ] **Sensitive Data Handling**: Are secrets/PII properly masked or encrypted?

## Evidence for Audit

Please attach evidence of successful implementation and testing. This is required for our SOC 2 Type 1 evidence package.

- [ ] CI Pipeline passing (Attach screenshot or link)
- [ ] Unit/Integration tests added/updated
- [ ] Manual verification logs (e.g., successful audit log entries)

## Auditor Verification

- [ ] Verified that this change does not break "Auditor Verification Mode" (Read-only for auditors).

---

_Note: Any PR missing evidence of testing or compliance checks will be automatically rejected._
