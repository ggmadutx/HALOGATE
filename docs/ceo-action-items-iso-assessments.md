# CEO Action Items - ISO 27001:2022 & ISO 27701:2019 Compliance

**Date:** February 11, 2026 (Updated)
**Prepared for:** CEO/Founder Review
**Status:** 27 documents CEO-signed, 15 documents pending external commitments, AWS security stack mapped, MDM risk-accepted (GOV-043)

---

## Executive Summary

43 governance documents (GOV-001 through GOV-043) have been created. 27 have been CEO-signed (26 internal commitments + GOV-042 Zero Trust Roadmap). 15 are on hold pending external commitments (committees, vendor agreements, cross-border mechanisms). AWS security services (Macie, GuardDuty, Inspector, ACM, WAF, KMS, Security Hub, Config) have been fully mapped to controls, resolving 5 previously partial controls.

| Framework      | Total Controls | Implemented | Partial | N/A/External | Implementation Rate           |
| -------------- | -------------- | ----------- | ------- | ------------ | ----------------------------- |
| ISO 27001:2022 | 133            | 109         | 0       | 23           | **82%** (+ 1 Risk Accepted)   |
| ISO 27701:2019 | 82             | 79          | 0       | 3            | **96.3%**                     |
| **Combined**   | **215**        | **188**     | **0**   | **26**       | **87.4%** (+ 1 Risk Accepted) |

**Key Achievements:**

- Implementation jumped from 96 to 188 controls through governance documentation + AWS mapping
- CEO signed 27 governance documents on February 6, 2026
- AWS security stack (Macie, GuardDuty, Inspector, ACM, WAF, KMS) mapped to 5 previously partial controls
- Zero Trust Architecture Roadmap (GOV-042) created and signed
- MDM control (EXT-8.48) formally risk-accepted with 8 compensating controls (GOV-043, Feb 11, 2026)
- CSA STAR Level 1 listed on CSA STAR Registry (February 10, 2026)
- Zero partially implemented controls remaining

---

## COMPLETED: CEO-Signed Documents (27 of 42)

All signed February 6, 2026 by Geoffrey Madu Jr., CEO/Founder.

### Core Governance

- [x] **GOV-002** - Risk Appetite Statement
- [x] **GOV-003** - Security Metrics & KPIs Framework
- [x] **GOV-004** - Security Budget Allocation
- [x] **GOV-005** - Management Responsibilities Assignment

### PIMS/Privacy Leadership

- [x] **GOV-008** - CEO Commitment to Privacy Leadership
- [x] **GOV-009** - DPO Appointment & Authority
- [x] **GOV-010** - Approved Privacy Policy
- [x] **GOV-011** - Privacy & Security Objectives
- [x] **GOV-013** - Continual Improvement Procedure

### People Security

- [x] **GOV-014** - Background Screening Policy
- [x] **GOV-015** - Employment Security Terms
- [x] **GOV-016** - Confidentiality & NDA Agreement
- [x] **GOV-017** - Disciplinary Process for Security Violations
- [x] **GOV-018** - Security Onboarding Checklist
- [x] **GOV-019** - Security Exit Procedures

### Operational Controls

- [x] **GOV-024** - Information Asset Register
- [x] **GOV-025** - Segregation of Duties Matrix
- [x] **GOV-026** - Post-Incident Review Procedure
- [x] **GOV-027** - Intellectual Property Rights Register
- [x] **GOV-028** - Policy Compliance Review Procedure

### Supplier & Privacy Operations

- [x] **GOV-032** - Legal Basis Register

### Training & Awareness

- [x] **GOV-037** - Security Awareness Program
- [x] **GOV-038** - Role-Based Training Schedule
- [x] **GOV-039** - Privacy Competence Framework
- [x] **GOV-040** - Privacy Awareness Program
- [x] **GOV-041** - Privacy Communication Procedures

### Zero Trust

- [x] **GOV-042** - Zero Trust Architecture Roadmap

---

## PENDING: Hold-Off Documents (15 of 42) - Require External Commitments

27 signed + 15 hold-off = 42 total governance documents.

These documents have `[Pending CEO Review]` placeholder dates. They require formal committees, vendor agreements, or external mechanisms before signing.

### Require Committee Formation

- [ ] **GOV-001** - Security Governance Committee Charter
- [ ] **GOV-012** - Management Review Procedure

### Require External Vendor Commitments

- [ ] **GOV-006** - Security Exception Management Process
- [ ] **GOV-020** - Contractor Security Management
- [ ] **GOV-030** - Supplier Security Requirements
- [ ] **GOV-031** - Sub-Processor Management Procedure

### Require External Mechanisms

- [ ] **GOV-033** - DPIA Methodology
- [ ] **GOV-034** - Cross-Border Transfer Procedure
- [ ] **GOV-035** - PII Disclosure Register
- [ ] **GOV-036** - PII Processor Controls

### Require Organizational Readiness

- [ ] **GOV-007** - PIMS Scope & Establishment
- [ ] **GOV-021** - Insider Threat Program
- [ ] **GOV-022** - Business Continuity Plan
- [ ] **GOV-023** - ICT Continuity Plan
- [ ] **GOV-029** - Contact with Authorities Register

---

## RESOLVED: AWS Security Stack Mapped to Controls

Previously 6 partially implemented controls. AWS services resolved 5 of them:

| Control                             | Was     | Now               | AWS Service Evidence                                                                                                                                                                                                                         |
| ----------------------------------- | ------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data Leakage Prevention (A.8.12)    | Partial | **Implemented**   | AWS Macie + GuardDuty                                                                                                                                                                                                                        |
| Web Filtering (A.8.23)              | Partial | **Implemented**   | AWS WAF managed rules                                                                                                                                                                                                                        |
| Certificate Management (EXT-8.36)   | Partial | **Implemented**   | AWS ACM (halogate.io cert, auto-renewal)                                                                                                                                                                                                     |
| Container Security (EXT-8.40)       | Partial | **Implemented**   | AWS Inspector + ECR scanning                                                                                                                                                                                                                 |
| Zero Trust Architecture (EXT-8.42)  | Partial | **Implemented**   | GOV-042 roadmap + AWS IAM/KMS/WAF/GuardDuty                                                                                                                                                                                                  |
| Mobile Device Management (EXT-8.48) | Partial | **Risk Accepted** | Formally risk-accepted (GOV-043, Feb 11, 2026). 8 compensating controls: FDE, MFA, SSO, zero local data, screen lock, auto-updates, BYOD policy, AWS KMS. Review triggers: team >10, gov data, incident, auditor finding, or 6-month review. |

---

## REMAINING GAPS

### Zero Partially Implemented Controls

1. ~~**Mobile Device Management** (ISO27001-EXT-8.48)~~ — **Risk Accepted** (GOV-043, February 11, 2026). Compensating controls: full-disk encryption, MFA on all services, SSO with session management, zero local data storage, auto screen lock, OS auto-updates, BYOD policy, AWS KMS/Secrets Manager. Review triggers defined: team >10 people, government data handling, endpoint security incident, auditor finding, or scheduled 6-month review.

### Requires External Vendor (Q2 2026)

2. **External Penetration Test** (ISO27001-EXT-8.45) - Commission from qualified firm
3. **Independent Security Review** (ISO27001-A.5.35) - Engage independent reviewer

### Requires Internal Execution (Q2 2026)

4. **Internal PIMS Audit** (ISO27701-5.7.2) - Conduct first audit per GOV-028 procedures

### Not Applicable (23 Controls - No Action Required)

- 20 physical security controls (cloud-hosted, covered by AWS shared responsibility)
- 1 security champion program (3-person team, scales later)
- 2 ISO 27701 controls (no joint controller arrangements, no automated individual decisions)

---

## RECOMMENDED TIMELINE

| Action                                                    | Target Date  | Status                                     |
| --------------------------------------------------------- | ------------ | ------------------------------------------ |
| CEO signs 27 governance documents (26 internal + GOV-042) | Feb 6, 2026  | **COMPLETE**                               |
| AWS security stack mapped to controls                     | Feb 6, 2026  | **COMPLETE**                               |
| Zero Trust Architecture Roadmap created                   | Feb 6, 2026  | **COMPLETE**                               |
| Sign 15 hold-off documents (when ready)                   | Q2-Q3 2026   | Pending                                    |
| Commission external penetration test                      | Q2 2026      | Pending                                    |
| Commission independent security review                    | Q2 2026      | Pending                                    |
| Conduct first internal PIMS audit                         | Q2 2026      | Pending                                    |
| CSA STAR Level 1 self-assessment                          | Feb 10, 2026 | **COMPLETE** — Listed on CSA STAR Registry |
| Select ISO 27001 certification body                       | Q3 2026      | Pending                                    |
| Stage 1 Audit (documentation review)                      | Q4 2026      | Pending                                    |
| Stage 2 Audit (implementation)                            | Q4 2026      | Pending                                    |
| ISO 27701 Certification Audit                             | Q1 2027      | Pending                                    |

---

## DOCUMENT DIRECTORY

All governance documents are located at: `docs/governance/`

Each document includes:

- Document ID and version number
- Last reviewed date
- Classification level
- Formal approval block with signature line
- Annual review schedule
- Content tailored honestly to 3-person startup reality while meeting audit standards
