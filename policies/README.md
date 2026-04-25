# Halogate Internal Policy Library

**Last Updated:** January 10, 2026  
**Policy Owner:** Founder/CEO  
**Review Cycle:** Annual

---

## Overview

This folder contains Halogate's internal policies and procedures. These documents establish our commitment to security, privacy, and operational excellence—the same standards we help our customers achieve.

## Policy Index

| ID      | Policy                                                                     | Description                                     | Status |
| ------- | -------------------------------------------------------------------------- | ----------------------------------------------- | ------ |
| POL-001 | [Information Security Policy](./01-information-security-policy.md)         | Core security governance and controls           | Active |
| POL-002 | [Acceptable Use Policy](./02-acceptable-use-policy.md)                     | Proper use of company resources                 | Active |
| POL-003 | [Access Control Policy](./03-access-control-policy.md)                     | Authentication and authorization requirements   | Active |
| POL-004 | [Data Protection Policy](./04-data-protection-policy.md)                   | Privacy and data handling requirements          | Active |
| POL-005 | [Incident Response Policy](./05-incident-response-policy.md)               | Security incident detection and response        | Active |
| POL-006 | [Vendor Management Policy](./06-vendor-management-policy.md)               | Third-party risk management                     | Active |
| POL-007 | [Change Management Policy](./07-change-management-policy.md)               | System and code change procedures               | Active |
| POL-008 | [Business Continuity Policy](./08-business-continuity-policy.md)           | Disaster recovery and continuity                | Active |
| POL-009 | [Risk Management Policy](./09-risk-management-policy.md)                   | Risk identification, assessment, and treatment  | Active |
| POL-010 | [Human Resources Security Policy](./10-human-resources-security-policy.md) | Employee lifecycle security requirements        | Active |
| POL-011 | [Secure Development Policy](./11-secure-development-policy.md)             | Secure coding and development practices         | Active |
| POL-012 | [Asset Management Policy](./12-asset-management-policy.md)                 | Information asset identification and protection | Active |
| POL-013 | [Cryptography Policy](./13-cryptography-policy.md)                         | Cryptographic controls and key management       | Active |
| POL-014 | [Monitoring and Logging Policy](./14-monitoring-logging-policy.md)         | System monitoring, logging, and alerting        | Active |
| POL-015 | [Vulnerability Management Policy](./15-vulnerability-management-policy.md) | Vulnerability identification and remediation    | Active |

## Related Documentation

| Document                   | Location                           | Description                            |
| -------------------------- | ---------------------------------- | -------------------------------------- |
| Security & Privacy Posture | `docs/security-privacy-posture.md` | External-facing security documentation |
| Operations Manual          | `docs/operations-manual-v1.0.md`   | Internal operational procedures        |
| Operational SOPs           | `docs/operational-sops/`           | Detailed standard operating procedures |

## Policy Governance

### Approval Authority

- All policies approved by Founder/CEO
- Material changes require re-approval
- Annual review required for all policies

### Review Schedule

| Quarter | Policies for Review                                                                                                    |
| ------- | ---------------------------------------------------------------------------------------------------------------------- |
| Q1      | Information Security (POL-001), Access Control (POL-003), Risk Management (POL-009), Asset Management (POL-012)        |
| Q2      | Data Protection (POL-004), Vendor Management (POL-006), Cryptography (POL-013), Vulnerability Management (POL-015)     |
| Q3      | Incident Response (POL-005), Change Management (POL-007), Secure Development (POL-011), Monitoring & Logging (POL-014) |
| Q4      | Acceptable Use (POL-002), Business Continuity (POL-008), Human Resources Security (POL-010)                            |

### Version Control

- Policies stored in version control (Git)
- Changes tracked with commit history
- Major revisions increment version number

## Compliance Mapping

These policies support compliance with:

| Framework | Relevant Policies                                    |
| --------- | ---------------------------------------------------- |
| SOC 2     | All policies (comprehensive coverage)                |
| ISO 27001 | All policies (comprehensive coverage)                |
| GDPR      | POL-004, POL-005, POL-006, POL-010, POL-013, POL-014 |
| CCPA      | POL-004, POL-005, POL-010, POL-014                   |
| CSA STAR  | POL-001, POL-003, POL-004, POL-006, POL-009, POL-013 |
| NIST CSF  | POL-001, POL-009, POL-011, POL-014, POL-015          |
| OWASP     | POL-011, POL-013, POL-015                            |

## New Team Member Onboarding

All new team members must:

1. Read POL-001 (Information Security), POL-002 (Acceptable Use), POL-010 (HR Security)
2. Sign confidentiality agreement and policy acknowledgment forms
3. Complete security awareness training
4. Review role-specific policies (POL-003, POL-011, POL-012 for developers)
5. Receive access provisioning per POL-003

## Policy Exception Process

To request a policy exception:

1. Document the business justification
2. Identify compensating controls
3. Submit to Founder/CEO for approval
4. If approved, document with expiration date

## Contact

For policy questions or clarifications:

- **Policy Owner:** Founder/CEO
- **Email:** compliance@halogate.io

---

_These policies demonstrate Halogate's commitment to practicing what we preach. We maintain the same security and privacy standards we help our customers achieve._
