# GOV-039: Privacy Competence Assessment Framework

| Field                        | Value               |
| ---------------------------- | ------------------- |
| **Document ID**              | GOV-039             |
| **Version**                  | 1.0                 |
| **Classification**           | Internal            |
| **Owner**                    | CEO / Founder (DPO) |
| **Approver**                 | CEO / Founder       |
| **Effective Date**           | February 6, 2026    |
| **Next Review Date**         | February 6, 2027    |
| **ISO 27701:2019 Reference** | 5.5.2 - Competence  |

---

## 1. Purpose

This framework defines the privacy competence requirements for all Halogate personnel who handle personally identifiable information (PII), establishes a method for assessing competence levels, identifies gaps, and provides a structured development plan. It ensures the organization can demonstrate to auditors that personnel processing PII have the necessary knowledge and skills to do so in compliance with applicable privacy regulations.

## 2. Scope

This framework applies to:

- All Halogate personnel who access, process, store, or transmit PII (currently all 3 team members)
- Contractors with access to systems containing PII
- Future hires in roles involving PII handling
- Reseller partners who may access customer PII through the partner portal

## 3. Privacy Knowledge Areas

The following knowledge areas define the competence requirements for personnel handling PII at Halogate:

### 3.1 Core Privacy Knowledge Areas

| ID    | Knowledge Area                | Description                                                                                                                                            | Relevance to Halogate                                                    |
| ----- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| PK-01 | Privacy Principles            | Lawfulness, fairness, transparency, purpose limitation, data minimization, accuracy, storage limitation, integrity and confidentiality, accountability | Foundation for all PII processing decisions across the platform          |
| PK-02 | Data Subject Rights           | Right of access, rectification, erasure, restriction, portability, objection, automated decision-making                                                | DSAR automation system requires understanding of each right              |
| PK-03 | Legal Bases for Processing    | Consent, contract, legal obligation, vital interests, public interest, legitimate interests; documentation requirements                                | Determining appropriate legal basis for each processing activity         |
| PK-04 | Breach Notification           | 72-hour notification to supervisory authorities, notification to data subjects, content requirements, risk assessment, documentation                   | Operating the Breach Sentinel system; incident response procedures       |
| PK-05 | International Data Transfers  | Adequacy decisions, standard contractual clauses, binding corporate rules, transfer impact assessments, Schrems II implications                        | Platform serves global blockchain companies with cross-border data flows |
| PK-06 | Consent Management            | Valid consent requirements, withdrawal mechanisms, children's consent, explicit consent for special categories, record-keeping                         | Consent management module operations and configuration                   |
| PK-07 | Privacy by Design and Default | Data protection impact assessments, privacy-enhancing technologies, default settings, technical and organizational measures                            | Core principle in platform development and feature design                |
| PK-08 | DPIA Methodology              | When DPIAs are required, methodology, risk assessment, mitigation measures, consultation with supervisory authorities                                  | Conducting DPIAs for Halogate and advising customers                     |

### 3.2 Halogate-Specific Privacy Knowledge Areas

| ID    | Knowledge Area                | Description                                                                                                                     | Relevance to Halogate                                                       |
| ----- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| PK-09 | Blockchain Privacy Challenges | Immutability vs. right to erasure, pseudonymization on-chain, crypto-shredding techniques, on-chain vs. off-chain data storage  | Core differentiator of Halogate platform                                    |
| PK-10 | Multi-Tenant Data Isolation   | Tenant isolation mechanisms, cross-tenant data contamination prevention, PII masking across tenants                             | Mandatory security requirement for platform operations                      |
| PK-11 | Data Classification (4-Level) | Public, Internal, Confidential, Restricted classifications; handling requirements per level; PII classification rules           | Correct classification drives access controls and handling procedures       |
| PK-12 | Crypto-Shredding              | Key destruction as data deletion mechanism, key management lifecycle, evidence of destruction, applicability to blockchain data | Halogate's primary mechanism for GDPR-compliant data deletion on blockchain |
| PK-13 | Processor Obligations         | Data processing agreements, sub-processor management, no own-purpose processing, instruction compliance, audit rights           | Halogate acts as processor for customer PII                                 |

## 4. Competence Levels

Three competence levels are defined for each knowledge area:

### 4.1 Level Definitions

| Level       | Name         | Definition                                                                                                                                                   | Expected Capability                                                                                            |
| ----------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| **Level 1** | Awareness    | Basic understanding of the concept and its relevance to Halogate operations. Can identify situations where the topic is relevant and knows when to escalate. | Can recognize privacy issues; knows who to ask; follows established procedures                                 |
| **Level 2** | Practitioner | Working knowledge sufficient to apply the concept in daily work. Can make informed decisions within established guidelines and procedures.                   | Can apply privacy principles to daily work; can make routine privacy decisions; can explain concepts to others |
| **Level 3** | Expert       | Deep knowledge enabling strategic decision-making, policy development, and advisory capacity. Can handle complex or novel situations independently.          | Can develop privacy policies; can advise on complex scenarios; can lead DPIAs; can interface with regulators   |

### 4.2 Minimum Competence Requirements by Role

| Knowledge Area                 | CEO / DPO              | Technical Roles        | Operations Roles       |
| ------------------------------ | ---------------------- | ---------------------- | ---------------------- |
| PK-01: Privacy Principles      | Level 3 (Expert)       | Level 2 (Practitioner) | Level 2 (Practitioner) |
| PK-02: Data Subject Rights     | Level 3 (Expert)       | Level 1 (Awareness)    | Level 2 (Practitioner) |
| PK-03: Legal Bases             | Level 3 (Expert)       | Level 1 (Awareness)    | Level 2 (Practitioner) |
| PK-04: Breach Notification     | Level 3 (Expert)       | Level 2 (Practitioner) | Level 2 (Practitioner) |
| PK-05: International Transfers | Level 3 (Expert)       | Level 1 (Awareness)    | Level 2 (Practitioner) |
| PK-06: Consent Management      | Level 3 (Expert)       | Level 2 (Practitioner) | Level 2 (Practitioner) |
| PK-07: Privacy by Design       | Level 3 (Expert)       | Level 2 (Practitioner) | Level 1 (Awareness)    |
| PK-08: DPIA Methodology        | Level 3 (Expert)       | Level 1 (Awareness)    | Level 2 (Practitioner) |
| PK-09: Blockchain Privacy      | Level 3 (Expert)       | Level 2 (Practitioner) | Level 2 (Practitioner) |
| PK-10: Multi-Tenant Isolation  | Level 2 (Practitioner) | Level 3 (Expert)       | Level 1 (Awareness)    |
| PK-11: Data Classification     | Level 3 (Expert)       | Level 2 (Practitioner) | Level 2 (Practitioner) |
| PK-12: Crypto-Shredding        | Level 3 (Expert)       | Level 3 (Expert)       | Level 1 (Awareness)    |
| PK-13: Processor Obligations   | Level 3 (Expert)       | Level 1 (Awareness)    | Level 2 (Practitioner) |

## 5. Competence Assessment Method

### 5.1 Assessment Process

The assessment uses a two-stage approach: self-assessment followed by manager verification.

**Stage 1: Self-Assessment**

- Each team member completes a self-assessment questionnaire rating their competence level (1-3) for each knowledge area
- Self-assessment includes confidence rating (High/Medium/Low) for each area
- Self-assessment is completed annually and upon role change

**Stage 2: Manager Verification (CEO/DPO)**

- CEO/DPO reviews self-assessment results
- Conducts brief discussion (15-30 minutes) to validate self-assessment accuracy
- Adjusts ratings where self-assessment appears overstated or understated
- Documents verified competence level with supporting evidence

### 5.2 Assessment Evidence

Competence is verified through combination of:

| Evidence Type             | Description                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| Formal Qualifications     | IAPP certifications (CIPP/E, CIPM, CIPT), university degrees, professional qualifications |
| Training Completion       | Completed training modules with passing assessment scores (per GOV-037 and GOV-038)       |
| Work Experience           | Documented experience in privacy-related roles or projects                                |
| Practical Demonstration   | Ability to correctly handle real-world privacy scenarios (observed during operations)     |
| Certification Maintenance | Active certification status with required CPE credits maintained                          |

### 5.3 Assessment Schedule

| Event                       | Assessment Activity                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------ |
| New hire (within 30 days)   | Initial self-assessment + manager verification to establish baseline                 |
| Annual (February each year) | Full reassessment of all knowledge areas                                             |
| Role change                 | Reassessment against new role's minimum requirements                                 |
| Post-training               | Targeted reassessment of knowledge areas covered by completed training               |
| Post-incident               | Reassessment of relevant knowledge areas if privacy incident reveals competence gaps |

## 6. Gap Analysis Process

### 6.1 Identifying Gaps

A competence gap exists when an individual's verified competence level is below the minimum requirement for their role in any knowledge area.

| Gap Severity                | Definition                                                                    | Timeline to Address                               |
| --------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------- |
| **Critical Gap**            | More than 1 level below requirement (e.g., Level 1 where Level 3 is required) | Within 30 days -- immediate development plan      |
| **Standard Gap**            | 1 level below requirement (e.g., Level 1 where Level 2 is required)           | Within 90 days -- planned development             |
| **Enhancement Opportunity** | Meets minimum but additional competence would benefit the role                | Within 12 months -- as part of annual development |

### 6.2 Gap Analysis Documentation

For each identified gap, the following is documented:

| Field                  | Description                                                        |
| ---------------------- | ------------------------------------------------------------------ |
| Personnel              | Name and role                                                      |
| Knowledge Area         | PK-XX identifier and name                                          |
| Current Level          | Verified competence level                                          |
| Required Level         | Minimum for role                                                   |
| Gap Severity           | Critical, Standard, or Enhancement                                 |
| Root Cause             | Lack of training, lack of experience, new requirement, role change |
| Development Action     | Specific training, mentoring, certification, or experience needed  |
| Target Completion Date | Based on gap severity timeline                                     |
| Resource Requirements  | Budget, time allocation, external training needs                   |

## 7. Development Planning for Competence Gaps

### 7.1 Development Actions by Gap Type

| Gap Type                                          | Recommended Development Actions                                               |
| ------------------------------------------------- | ----------------------------------------------------------------------------- |
| Knowledge gap (doesn't know the concept)          | Formal training course, self-study materials, IAPP certification program      |
| Skills gap (knows the concept but can't apply it) | Hands-on exercises, mentoring by CEO/DPO, supervised real-world application   |
| Experience gap (limited exposure)                 | Shadowing, involvement in DPIAs, participation in incident response exercises |
| Confidence gap (knows and can do, but uncertain)  | Mentoring, peer discussion, progressive responsibility increase               |

### 7.2 Individual Development Plans

Each team member maintains a privacy competence development plan that includes:

- Current competence levels across all knowledge areas
- Identified gaps and target levels
- Planned development actions with timelines
- Budget and resource requirements
- Progress checkpoints (quarterly review)
- Completion criteria for each development action

### 7.3 Development Plan Review

| Review Type          | Frequency                              | Participants             |
| -------------------- | -------------------------------------- | ------------------------ |
| Progress check-in    | Quarterly                              | Individual + CEO/DPO     |
| Annual full review   | Annual (aligned with reassessment)     | Individual + CEO/DPO     |
| Post-training update | After each completed training activity | Individual (self-update) |

## 8. Competence Records Retention

### 8.1 Records Maintained

| Record                           | Retention Period                                                                  | Storage                      |
| -------------------------------- | --------------------------------------------------------------------------------- | ---------------------------- |
| Self-assessment questionnaires   | Duration of employment + 2 years                                                  | Halogate compliance platform |
| Manager verification records     | Duration of employment + 2 years                                                  | Halogate compliance platform |
| Gap analysis documentation       | Duration of employment + 2 years                                                  | Halogate compliance platform |
| Individual development plans     | Duration of employment + 2 years                                                  | Halogate compliance platform |
| Training completion certificates | 3 years after completion or duration of employment + 1 year (whichever is longer) | Halogate compliance platform |
| External certification copies    | Duration of certification validity + 1 year                                       | Halogate compliance platform |
| Competence assessment history    | Duration of employment + 2 years                                                  | Halogate compliance platform |

### 8.2 Audit Availability

All competence records are maintained in the Halogate compliance platform and available for:

- ISO 27701 certification audits (demonstrating 5.5.2 compliance)
- GDPR accountability evidence (Article 5(2))
- Internal management reviews
- Supervisory authority inquiries

## 9. External Certifications

### 9.1 Recommended Certifications by Role

| Certification                                                  | Issuing Body        | Relevant For        | Priority                                                   | Estimated Cost             |
| -------------------------------------------------------------- | ------------------- | ------------------- | ---------------------------------------------------------- | -------------------------- |
| **CIPP/E** (Certified Information Privacy Professional/Europe) | IAPP                | CEO/DPO             | High -- primary evidence of DPO competence                 | $800-$1,500 (exam + study) |
| **CIPM** (Certified Information Privacy Manager)               | IAPP                | CEO/DPO, Operations | High -- demonstrates privacy program management capability | $800-$1,500                |
| **CIPT** (Certified Information Privacy Technologist)          | IAPP                | Technical roles     | Medium -- demonstrates privacy-in-engineering capability   | $800-$1,500                |
| **CISM** (Certified Information Security Manager)              | ISACA               | CEO/DPO             | Medium -- broader security governance certification        | $1,500-$2,500              |
| **AWS Security Specialty**                                     | AWS                 | Technical roles     | Medium -- validates cloud security expertise               | $300-$500                  |
| **ISO 27001 Lead Implementer**                                 | Various (PECB, BSI) | CEO/DPO             | Medium -- supports ISMS implementation                     | $2,000-$3,500              |

### 9.2 Certification Roadmap (3-Person Team)

| Timeline | Target Certification         | Team Member           | Rationale                                    |
| -------- | ---------------------------- | --------------------- | -------------------------------------------- |
| Q2 2026  | CIPP/E                       | CEO/DPO               | DPO competence evidence for ISO 27701 audit  |
| Q3 2026  | CIPM or CIPT                 | Technical team member | Privacy engineering competence evidence      |
| Q4 2026  | ISO 27001 Lead Implementer   | CEO/DPO               | Supports ISO 27001 certification preparation |
| Q1 2027  | CISM or additional IAPP cert | As team grows         | Expanding organizational privacy competence  |

### 9.3 Certification Maintenance

- Personnel with IAPP certifications must maintain 20 CPE credits per year
- Personnel with ISACA certifications must maintain required CPE credits per certification cycle
- Certification lapse is treated as a competence gap and triggers reassessment

## 10. Annual Reassessment Cycle

| Month          | Activity                                                        |
| -------------- | --------------------------------------------------------------- |
| January        | Self-assessment questionnaires distributed                      |
| February       | Manager verification and gap analysis completed                 |
| March          | Individual development plans updated; training budget confirmed |
| April-November | Development activities executed; quarterly progress reviews     |
| December       | Year-end competence status report for management review         |

## 11. Related Documents

| Document ID | Title                                 |
| ----------- | ------------------------------------- |
| GOV-037     | Security Awareness Training Program   |
| GOV-038     | Role-Based Security Training Schedule |
| GOV-040     | Privacy Awareness Program             |
| GOV-041     | Privacy Communication Procedures      |
| GOV-009     | DPO Appointment Letter                |

## 12. Approval and Signatures

### Document Approval

| Role               | Name                | Signature         | Date             |
| ------------------ | ------------------- | ----------------- | ---------------- |
| **Document Owner** | CEO / Founder (DPO) | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver**       | CEO / Founder       | Geoffrey Madu Jr. | February 6, 2026 |

### Acknowledgment

By signing below, the CEO/Founder approves this Privacy Competence Assessment Framework and commits to maintaining privacy competence records for all personnel handling PII.

**CEO / Founder Signature:** Geoffrey Madu Jr.

**Date:** February 6, 2026

---

_This document supports ISO 27701:2019 certification readiness (target Q1 2027) by establishing a formal competence framework per clause 5.5.2. The framework is designed for a 3-person team and will scale with organizational growth._

**Document Control:**
| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | February 6, 2026 | CEO / Founder | Initial version |
