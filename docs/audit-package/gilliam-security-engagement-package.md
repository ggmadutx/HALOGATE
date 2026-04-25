# Halogate — Independent Security Review & Internal PIMS Audit Package

**Prepared for:** Gilliam Security  
**Prepared by:** Geoffrey Madu Jr., CEO/Founder  
**Date:** February 11, 2026  
**Classification:** Confidential — Audit Use Only

---

## 1. Engagement Overview

### Purpose

This package supports a combined engagement covering two audit objectives:

| Objective                   | Standard Reference    | Description                                                                |
| --------------------------- | --------------------- | -------------------------------------------------------------------------- |
| Independent Security Review | ISO 27001:2022 A.5.35 | Independent review of Halogate's approach to managing information security |
| Internal PIMS Audit         | ISO 27701:2019 5.7.2  | Internal audit of the Privacy Information Management System                |

### About Halogate

| Item                | Detail                                                                             |
| ------------------- | ---------------------------------------------------------------------------------- |
| Company             | Halogate                                                                           |
| Product             | Enterprise privacy compliance platform for Web3/blockchain and traditional finance |
| Founded             | 2025                                                                               |
| Team size           | 3 people                                                                           |
| Infrastructure      | AWS (fully cloud-hosted, no on-premise)                                            |
| Primary data types  | Organizational compliance data, user account data (email, name), audit logs        |
| PII processing role | Processor (for customer compliance data); Controller (for own employee/user data)  |

### Certifications & Credentials Achieved

| Credential       | Status | Date              | Evidence                                                 |
| ---------------- | ------ | ----------------- | -------------------------------------------------------- |
| CSA STAR Level 1 | Listed | February 10, 2026 | https://cloudsecurityalliance.org/star/registry/halogate |

### Certification Roadmap

| Target         | Timeline |
| -------------- | -------- |
| SOC 2 Type I   | Q3 2026  |
| ISO 27001:2022 | Q4 2026  |
| ISO 27701:2019 | Q1 2027  |

---

## 2. ISMS & PIMS Controls Summary

### ISO 27001:2022 — 133 Controls

| Status                | Count | Percentage |
| --------------------- | ----- | ---------- |
| Implemented           | 109   | 82%        |
| Risk Accepted         | 1     | <1%        |
| Not Applicable        | 23    | 17%        |
| Partially Implemented | 0     | 0%         |

### ISO 27701:2019 — 82 Controls

| Status                | Count | Percentage |
| --------------------- | ----- | ---------- |
| Implemented           | 79    | 96.3%      |
| Not Applicable        | 3     | 3.7%       |
| Partially Implemented | 0     | 0%         |

### Combined Posture — 215 Controls

| Status         | Count |
| -------------- | ----- |
| Implemented    | 188   |
| Risk Accepted  | 1     |
| Not Applicable | 26    |
| Partial        | 0     |

### Risk-Accepted Control

| Control                  | ID       | Rationale                                                                 | Governing Document |
| ------------------------ | -------- | ------------------------------------------------------------------------- | ------------------ |
| Mobile Device Management | EXT-8.48 | 3-person team, no corporate-owned devices, no sensitive data on endpoints | GOV-043            |

**Compensating controls (8):** Full-disk encryption, MFA on all services, SSO with session management, zero local data storage, auto screen lock, OS auto-updates, BYOD policy, AWS KMS/Secrets Manager.

**Review triggers (5):** Team exceeds 10 people, government data handling begins, endpoint security incident, auditor finding, or scheduled 6-month review (August 11, 2026).

### Not-Applicable Controls (23)

- 20 physical security controls — cloud-hosted on AWS, covered by AWS shared responsibility model
- 1 security champion program — 3-person team, scales later
- 2 ISO 27701 controls — no joint controller arrangements, no automated individual decisions

---

## 3. Document Index

### 3A. Governance Documents (43 total)

All located in `docs/governance/`. Each document includes document ID, version, classification level, formal approval block, and annual review schedule.

#### CEO-Signed — February 6, 2026 (27 documents)

| ID      | Title                                        | Category           |
| ------- | -------------------------------------------- | ------------------ |
| GOV-002 | Risk Appetite Statement                      | Core Governance    |
| GOV-003 | Security Metrics & KPIs Framework            | Core Governance    |
| GOV-004 | Security Budget Allocation                   | Core Governance    |
| GOV-005 | Management Responsibilities Assignment       | Core Governance    |
| GOV-008 | CEO Commitment to Privacy Leadership         | PIMS/Privacy       |
| GOV-009 | DPO Appointment & Authority                  | PIMS/Privacy       |
| GOV-010 | Approved Privacy Policy                      | PIMS/Privacy       |
| GOV-011 | Privacy & Security Objectives                | PIMS/Privacy       |
| GOV-013 | Continual Improvement Procedure              | PIMS/Privacy       |
| GOV-014 | Background Screening Policy                  | People Security    |
| GOV-015 | Employment Security Terms                    | People Security    |
| GOV-016 | Confidentiality & NDA Agreement              | People Security    |
| GOV-017 | Disciplinary Process for Security Violations | People Security    |
| GOV-018 | Security Onboarding Checklist                | People Security    |
| GOV-019 | Security Exit Procedures                     | People Security    |
| GOV-024 | Information Asset Register                   | Operational        |
| GOV-025 | Segregation of Duties Matrix                 | Operational        |
| GOV-026 | Post-Incident Review Procedure               | Operational        |
| GOV-027 | Intellectual Property Rights Register        | Operational        |
| GOV-028 | Policy Compliance Review Procedure           | Operational        |
| GOV-032 | Legal Basis Register                         | Privacy Operations |
| GOV-037 | Security Awareness Program                   | Training           |
| GOV-038 | Role-Based Training Schedule                 | Training           |
| GOV-039 | Privacy Competence Framework                 | Training           |
| GOV-040 | Privacy Awareness Program                    | Training           |
| GOV-041 | Privacy Communication Procedures             | Training           |
| GOV-042 | Zero Trust Architecture Roadmap              | Architecture       |

#### CEO-Signed — February 11, 2026 (1 document)

| ID      | Title                      | Category        |
| ------- | -------------------------- | --------------- |
| GOV-043 | MDM Risk Acceptance Record | Risk Management |

#### Pending CEO Signature — On Hold (15 documents)

These require external commitments (committee formation, vendor agreements, cross-border mechanisms) before they can be signed. Content is complete and ready for review.

| ID      | Title                                 | Blocker                     |
| ------- | ------------------------------------- | --------------------------- |
| GOV-001 | Security Governance Committee Charter | Committee formation         |
| GOV-006 | Security Exception Management Process | External vendor commitments |
| GOV-007 | PIMS Scope & Establishment            | Organizational readiness    |
| GOV-012 | Management Review Procedure           | Committee formation         |
| GOV-020 | Contractor Security Management        | External vendor commitments |
| GOV-021 | Insider Threat Program                | Organizational readiness    |
| GOV-022 | Business Continuity Plan              | Organizational readiness    |
| GOV-023 | ICT Continuity Plan                   | Organizational readiness    |
| GOV-029 | Contact with Authorities Register     | Organizational readiness    |
| GOV-030 | Supplier Security Requirements        | External vendor commitments |
| GOV-031 | Sub-Processor Management Procedure    | External vendor commitments |
| GOV-033 | DPIA Methodology                      | External mechanisms         |
| GOV-034 | Cross-Border Transfer Procedure       | External mechanisms         |
| GOV-035 | PII Disclosure Register               | External mechanisms         |
| GOV-036 | PII Processor Controls                | External mechanisms         |

### 3B. Security Policies (15 total)

Located in `docs/audit-package/policies/`. All approved by CEO.

| ID      | Title                           |
| ------- | ------------------------------- |
| POL-001 | Information Security Policy     |
| POL-002 | Acceptable Use Policy           |
| POL-003 | Access Control Policy           |
| POL-004 | Data Protection Policy          |
| POL-005 | Incident Response Policy        |
| POL-006 | Vendor Management Policy        |
| POL-007 | Change Management Policy        |
| POL-008 | Business Continuity Policy      |
| POL-009 | Risk Management Policy          |
| POL-010 | Human Resources Security Policy |
| POL-011 | Secure Development Policy       |
| POL-012 | Asset Management Policy         |
| POL-013 | Cryptography Policy             |
| POL-014 | Logging and Monitoring Policy   |
| POL-015 | Vulnerability Management Policy |

### 3C. Standard Operating Procedures (8 total)

Located in `docs/audit-package/sops/`.

| ID      | Title                             |
| ------- | --------------------------------- |
| SOP-001 | DSR Verification                  |
| SOP-002 | Crypto-Shredding Execution        |
| SOP-003 | Privacy Training & Culture Manual |
| SOP-004 | Privacy Council Charter           |
| SOP-005 | Regulatory Horizon Scanning       |
| SOP-006 | Security Awareness Training       |
| SOP-007 | Infrastructure Scanning           |
| SOP-008 | Continuous Monitoring & Alerting  |

---

## 4. Technical Architecture

### Infrastructure (AWS)

| Service             | Purpose                                    | Relevant Controls                 |
| ------------------- | ------------------------------------------ | --------------------------------- |
| AWS KMS             | Encryption key management, BYOK support    | A.8.24 (Cryptography)             |
| AWS WAF             | Web application firewall, managed rules    | A.8.23 (Web Filtering)            |
| AWS GuardDuty       | Threat detection, anomaly monitoring       | A.8.16 (Monitoring)               |
| AWS Macie           | PII discovery, data classification         | A.8.12 (Data Leakage Prevention)  |
| AWS Inspector       | Vulnerability scanning, container security | EXT-8.40 (Container Security)     |
| AWS Security Hub    | Centralized security findings              | A.8.16 (Monitoring)               |
| AWS Config          | Configuration compliance tracking          | A.8.9 (Configuration Management)  |
| AWS ACM             | TLS certificate management, auto-renewal   | EXT-8.36 (Certificate Management) |
| AWS S3              | Object storage, encrypted at rest          | A.8.24 (Cryptography)             |
| AWS CloudFront      | CDN, HTTPS enforcement                     | A.8.20 (Network Security)         |
| AWS SES             | Transactional email                        | A.5.14 (Information Transfer)     |
| AWS Secrets Manager | Secret rotation, access control            | A.8.24 (Cryptography)             |

### Application Stack

| Layer          | Technology                                        |
| -------------- | ------------------------------------------------- |
| Frontend       | React 18, TypeScript, Tailwind CSS                |
| Backend        | Node.js, Express, TypeScript                      |
| Database       | PostgreSQL (Neon-backed)                          |
| ORM            | Drizzle ORM                                       |
| Authentication | OpenID Connect (Replit Auth), RBAC                |
| AI Services    | OpenAI, AWS Bedrock, AWS Textract, AWS Comprehend |
| E-Signature    | signNow                                           |

### Multi-Tenant Architecture

- All database queries scoped by `orgProfileId` (tenant identifier)
- Defense-in-depth: isolation enforced at API, database, storage, and logging layers
- PII masked in all logs
- Default-deny: missing/invalid tenant context blocks access
- Full audit trail of tenant data access

### Data Classification (4 Levels)

| Level        | Description                                  | Handling                   |
| ------------ | -------------------------------------------- | -------------------------- |
| Public       | Marketing content, public documentation      | No restrictions            |
| Internal     | Operational data, internal communications    | Access-controlled          |
| Confidential | Customer compliance data, PII                | Encrypted, tenant-isolated |
| Restricted   | Encryption keys, credentials, audit evidence | KMS-managed, strict access |

### Encryption

| Context         | Method                              |
| --------------- | ----------------------------------- |
| Data at rest    | AES-256 (AWS S3, PostgreSQL)        |
| Data in transit | TLS 1.2+ (ACM-managed certificates) |
| Key management  | AWS KMS with BYOK option            |
| Secret storage  | AWS Secrets Manager with rotation   |

---

## 5. Automated Evidence Sources

### Database Tables

| Table                     | Content                                                       | Collection                         |
| ------------------------- | ------------------------------------------------------------- | ---------------------------------- |
| `security_scan_results`   | Vulnerability scan results with severity, status, remediation | Weekly automated (Sundays 2am UTC) |
| `security_scan_schedules` | Scan configuration and scheduling                             | Configured                         |
| `audit_logs`              | All system events, user actions, data access                  | Continuous                         |
| `compliance_controls`     | Control implementation status with evidence mapping           | Maintained                         |
| `risk_assessments`        | Risk register entries with treatment decisions                | As-needed                          |
| `data_processing_records` | PII processing activities, legal basis, retention             | Maintained                         |
| `dsar_requests`           | Data subject access requests and fulfillment                  | Event-driven                       |
| `consent_records`         | Consent collection and withdrawal tracking                    | Event-driven                       |

### Security Scanning

- Weekly automated dependency scans (npm audit)
- Results persisted to `security_scan_results` for audit trail
- Critical vulnerabilities: 24-hour remediation SLA
- High vulnerabilities: 7-day remediation SLA
- Zero tolerance: no deployment with unresolved Critical/High findings

---

## 6. Organizational Context

### Team Structure

| Role            | Person                | Responsibilities                                          |
| --------------- | --------------------- | --------------------------------------------------------- |
| CEO/Founder     | Geoffrey Madu Jr.     | ISMS owner, risk decisions, policy approval               |
| DPO             | Appointed per GOV-009 | Privacy oversight, DSAR management, DPIA execution        |
| CTO/Engineering | (Technical lead)      | Control implementation, architecture, security operations |

### ISMS Scope

- All information assets supporting the Halogate platform
- Cloud infrastructure (AWS)
- Application code and data
- User and organizational data processed on behalf of customers
- Excludes: physical premises (fully remote, cloud-hosted)

### Statement of Applicability

- 133 ISO 27001:2022 controls assessed
- 109 applicable and implemented
- 1 risk-accepted with formal documentation (GOV-043)
- 23 not applicable with documented justification
- Full mapping available in platform Controls Library

---

## 7. Specific Items for Review

### For the Independent Security Review (A.5.35)

The reviewer should assess:

1. **Governance adequacy** — Do the 43 governance documents (28 signed, 15 pending) form a coherent ISMS? Are the 15 hold-off documents reasonably deferred?
2. **Controls mapping** — Are the 109 implemented controls properly evidenced? Is the evidence sufficient?
3. **Risk treatment** — Is the GOV-043 MDM risk acceptance appropriate? Are the 8 compensating controls adequate? Are the 5 review triggers reasonable?
4. **AWS architecture** — Does the technical architecture properly implement the claimed controls?
5. **Not-applicable justifications** — Are the 23 N/A determinations defensible for a cloud-only, 3-person organization?
6. **Gap identification** — What gaps remain before Stage 1 audit readiness?

### For the Internal PIMS Audit (ISO 27701 5.7.2)

The auditor should assess:

1. **Privacy controls** — Are the 79 implemented ISO 27701 controls operating effectively?
2. **Data processing records** — Are processing activities documented with legal basis and retention periods?
3. **DSAR procedures** — Is the DSAR process functional and timely?
4. **Consent management** — Is consent properly collected, recorded, and withdrawable?
5. **Privacy impact assessments** — Is the DPIA methodology (GOV-033, pending signature) adequate in content?
6. **Cross-border transfers** — What mechanisms are needed given current and planned data flows?
7. **PII protection** — Is PII masked in logs and protected across tenant boundaries?

---

## 8. Access Requirements

The following access will be provisioned for the duration of the engagement. All access is read-only unless otherwise noted and will be revoked upon engagement completion.

### 8A. Platform Access

| Access                    | Type                   | Purpose                                                                                                                                           | Provisioning                              |
| ------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Halogate platform account | Read-only auditor role | Review controls library, audit logs, compliance dashboards, security scan results, RBAC model, tenant isolation, automated evidence collection    | Auditor account created by Halogate admin |
| Platform database exports | Read-only              | Verify data model supports claimed controls (tenant isolation columns, audit log structure, security scan tables, consent records, DSAR tracking) | CSV/JSON exports provided on request      |

### 8B. AWS Console Access

| Access                 | Type                            | Purpose                                           | Provisioning                                |
| ---------------------- | ------------------------------- | ------------------------------------------------- | ------------------------------------------- |
| AWS IAM read-only role | `ReadOnlyAccess` managed policy | Independently verify security stack configuration | Cross-account IAM role with MFA requirement |

Specific AWS services to verify:

| Service         | What to Verify                                                    |
| --------------- | ----------------------------------------------------------------- |
| KMS             | Key policies, rotation configuration, BYOK setup                  |
| WAF             | Managed rule sets, custom rules, logging                          |
| GuardDuty       | Detector status, finding history, notification configuration      |
| Macie           | Classification job results, PII discovery findings                |
| Inspector       | Scan coverage, vulnerability findings, remediation status         |
| Security Hub    | Standards enabled, compliance scores, finding aggregation         |
| Config          | Rules configured, compliance timeline, resource tracking          |
| ACM             | Certificate inventory, auto-renewal status, expiration monitoring |
| S3              | Bucket policies, encryption settings, access logging              |
| Secrets Manager | Rotation policies, access controls                                |
| IAM             | User/role inventory, policy assignments, MFA enforcement          |

### 8C. Source Code Repository

| Access               | Type      | Purpose                                                                                                                                      | Provisioning                                  |
| -------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Application codebase | Read-only | Review multi-tenant isolation implementation, authentication flow, encryption handling, audit logging, RBAC enforcement, PII masking in logs | Repository read access or secure code sharing |

Key areas for code review:

- Tenant isolation: all database queries scoped by `orgProfileId`
- Authentication: OpenID Connect implementation, session management
- RBAC: role-based access control enforcement at API and UI layers
- Audit logging: event capture, PII masking, tamper protection
- Encryption: data-at-rest and in-transit implementation
- Input validation: request sanitization, injection prevention

### 8D. Database Evidence Exports

The following will be exported from PostgreSQL and provided as structured data:

| Export                        | Content                                                                                            | Format |
| ----------------------------- | -------------------------------------------------------------------------------------------------- | ------ |
| Security scan history         | All entries from `security_scan_results` — scan dates, findings, severities, remediation timelines | CSV    |
| Audit log sample              | Representative sample of system events demonstrating logging coverage                              | CSV    |
| Access control records        | Current user list, role assignments, provisioning/deprovisioning dates                             | CSV    |
| Data processing records       | Processing activities, legal basis, retention periods, data categories                             | CSV    |
| DSAR request history          | Requests received, response timelines, completion status (or confirmation of zero requests)        | CSV    |
| Consent records               | Consent collection events, withdrawal tracking, purpose mapping                                    | CSV    |
| Control implementation status | All controls with implementation status, evidence references, responsible parties                  | CSV    |

### 8E. Additional Materials

| Material                   | Content                                                                                | Status              |
| -------------------------- | -------------------------------------------------------------------------------------- | ------------------- |
| Incident history           | Log of any security incidents to date, or written confirmation of zero incidents       | Prepared on request |
| Training records           | Completion dates for security awareness training for all team members                  | Prepared on request |
| Vendor inventory           | List of third-party services with data access, including DPAs and security assessments | Prepared on request |
| Network/data flow diagrams | Visual representation of data flows between components and external services           | Prepared on request |

### 8F. Access Governance

| Policy            | Detail                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------- |
| Access duration   | Duration of engagement only (estimated 2-3 weeks)                                           |
| Access revocation | All credentials and roles revoked within 24 hours of engagement completion                  |
| NDA requirement   | Mutual NDA executed before any access is granted                                            |
| Data handling     | All exported data must be securely destroyed by Gilliam Security upon engagement completion |
| Audit of access   | All auditor access to Halogate systems will be logged in the audit trail                    |
| Point of contact  | Geoffrey Madu Jr. for access requests and escalations                                       |

---

## 9. Deliverables Requested

| Deliverable        | Purpose                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| Gap report         | Findings from independent security review, prioritized by severity                              |
| PIMS audit report  | Findings from internal PIMS audit per GOV-028 procedures                                        |
| Recommendations    | Prioritized remediation steps before Stage 1 audit                                              |
| Formal attestation | Letter confirming independent review and audit were conducted (for certification body evidence) |

---

## 10. File Locations Reference

All materials referenced in this package are organized as follows:

```
docs/
  governance/                    # 43 governance documents (GOV-001 to GOV-043)
  audit-package/
    policies/                    # 15 security policies (POL-001 to POL-015)
    sops/                        # 8 standard operating procedures
    evidence/                    # Automated evidence collection
    soc2-readiness-assessment.md # SOC 2 self-assessment
    INTEGRITY-MANIFEST.md        # Package integrity verification
    TRUST-CENTER-PUBLIC.md       # Public transparency documentation
  ceo-action-items-iso-assessments.md  # Current ISO status & timeline
  compliance/
    soc2-readiness-assessment.md # SOC 2 readiness baseline
```

### Platform Evidence (Live System)

The following evidence is generated and stored in the PostgreSQL database and can be exported on request:

- Security scan results and remediation history
- Audit logs (all system events)
- Access control records
- Data processing records
- DSAR request history
- Consent records
- Control implementation evidence

---

## 11. Contact & Logistics

| Item                | Detail                                   |
| ------------------- | ---------------------------------------- |
| Primary contact     | Geoffrey Madu Jr., CEO/Founder           |
| Engagement timeline | Q2 2026                                  |
| Access method       | Secure document sharing (to be arranged) |
| Platform demo       | Available on request                     |
| Questions           | Direct to CEO                            |

---

_This package is confidential and intended solely for the use of the engaged audit firm. Unauthorized distribution is prohibited._
