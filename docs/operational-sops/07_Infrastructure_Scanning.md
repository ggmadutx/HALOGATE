# Vulnerability Scanning SOP

| Field | Value |
| --- | --- |
| Document ID | SOP-007 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Related policy | POL-015 |

## 1. Purpose

This procedure identifies vulnerabilities in the V1 application, dependencies, and public HTTP surface.

## 2. Scope

- Halogate application code and npm dependencies
- Public headers on `halogate.io`
- Local Node and local Wrangler
- GitHub alerts when available

Replit, Neon, and earlier GRC scanners are out of scope.

## 3. Procedure

1. Run `npx tsc --noEmit`.
2. Run guard tests when guard, mandate, or receipt code changes.
3. Run `npx tsx scripts/smoke-test-v1.ts` against the affected runtime.
4. Review dependency advisories before a production deploy.
5. After deploy, check HTTPS redirect, HSTS, and CSP on the production host.
6. Record findings, severity, and remediation status.
7. Handle public reports under POL-015.

## 4. Records

Retain scan notes and finding records for at least three years.

## 5. Contact

`security@halogate.io`

## 6. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
