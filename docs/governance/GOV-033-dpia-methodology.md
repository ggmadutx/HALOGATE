# GOV-033: Privacy Impact Assessment / DPIA Methodology

| Field                         | Value                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------- |
| **Document ID**               | GOV-033                                                                         |
| **Title**                     | Data Protection Impact Assessment (DPIA) Methodology                            |
| **Version**                   | 1.0                                                                             |
| **Classification**            | Internal                                                                        |
| **Owner**                     | CEO / Data Protection Officer                                                   |
| **Approver**                  | CEO                                                                             |
| **Effective Date**            | March 10, 2026                                                                  |
| **Next Review Date**          | March 10, 2027                                                                  |
| **ISO 27701:2019 References** | A.7.2.5 (Privacy Impact Assessment)                                             |
| **ISO 27001:2022 References** | A.5.8 (Information Security in Project Management)                              |
| **GDPR References**           | Article 35 (Data Protection Impact Assessment), Article 36 (Prior Consultation) |

---

## 1. Purpose

This document defines Halogate's methodology for conducting Data Protection Impact Assessments (DPIAs). A DPIA is a process to systematically assess the privacy impact of a proposed processing activity, identify risks to data subjects, and determine mitigation measures before processing begins.

**Honest Context:** As a 3-person startup building a privacy compliance platform, we practice what we preach. Our DPIA process is proportionate to our size - thorough but not bureaucratic. The CEO/DPO conducts DPIAs with input from the technical lead. As the team grows, this process will scale accordingly.

---

## 2. Scope

This methodology applies to:

- All new processing activities by Halogate (as Controller or Processor)
- Significant changes to existing processing activities
- New features or products that involve personal data processing
- New sub-processor engagements that significantly change processing
- Processing activities identified through the screening criteria below

---

## 3. DPIA Screening Criteria

### 3.1 Mandatory DPIA Triggers (GDPR Article 35)

A DPIA **must** be conducted when the proposed processing is likely to result in a high risk to the rights and freedoms of individuals. The following triggers require a mandatory DPIA:

| #   | Trigger                                                             | Halogate Example                                   |
| --- | ------------------------------------------------------------------- | -------------------------------------------------- |
| 1   | Systematic and extensive evaluation of personal aspects (profiling) | Automated compliance risk scoring of individuals   |
| 2   | Large-scale processing of special category data (Art. 9)            | If platform processes health data, biometric data  |
| 3   | Systematic monitoring of publicly accessible areas                  | Not applicable (no physical monitoring)            |
| 4   | New technology processing                                           | AI/ML features processing personal data            |
| 5   | Processing that prevents data subjects from exercising rights       | Any feature that could impede DSAR fulfillment     |
| 6   | Large-scale profiling with legal/significant effects                | Automated decisions affecting individuals' rights  |
| 7   | Matching or combining datasets                                      | Cross-referencing customer datasets for compliance |
| 8   | Data concerning vulnerable individuals                              | Processing data of minors or employees             |
| 9   | Innovative use or application of technology                         | Blockchain-based compliance proofs involving PII   |

### 3.2 Two-or-More Rule

If a processing activity meets **two or more** of the following criteria, a DPIA is required:

- [ ] Evaluation or scoring of individuals
- [ ] Automated decision-making with legal or significant effects
- [ ] Systematic monitoring
- [ ] Processing of sensitive or highly personal data
- [ ] Processing on a large scale
- [ ] Matching or combining datasets from different sources
- [ ] Processing data of vulnerable individuals
- [ ] Innovative use of technology
- [ ] Processing that prevents individuals from exercising rights
- [ ] Cross-border transfer to countries without adequacy decisions

### 3.3 DPIA Screening Checklist

For every new processing activity or significant change, complete this screening:

| Question                                                                       | Yes/No | Notes |
| ------------------------------------------------------------------------------ | ------ | ----- |
| Does the processing involve new technology?                                    |        |       |
| Does the processing involve profiling or automated decision-making?            |        |       |
| Does the processing involve special category data?                             |        |       |
| Does the processing involve large-scale data collection?                       |        |       |
| Does the processing combine data from multiple sources?                        |        |       |
| Could the processing prevent individuals from exercising their rights?         |        |       |
| Does the processing involve cross-border transfers to non-adequate countries?  |        |       |
| Does the processing involve data about vulnerable individuals?                 |        |       |
| Is this a type of processing not previously undertaken by Halogate?            |        |       |
| Has a supervisory authority indicated this type of processing requires a DPIA? |        |       |

**Outcome:**

- 0-1 "Yes" answers: DPIA not required (document screening result)
- 2+ "Yes" answers: DPIA required
- Any mandatory trigger (Section 3.1): DPIA required regardless of score

---

## 4. DPIA Process

### 4.1 Process Overview

```
Step 1: Screening
    ↓ (DPIA required?)
Step 2: Data Mapping
    ↓
Step 3: Necessity and Proportionality Assessment
    ↓
Step 4: Risk Identification
    ↓
Step 5: Risk Assessment (Likelihood x Impact)
    ↓
Step 6: Mitigation Measures
    ↓
Step 7: Residual Risk Assessment
    ↓
Step 8: DPO Review and Sign-Off
    ↓
Step 9: CEO Approval
    ↓
Step 10: Implementation and Monitoring
```

### 4.2 Step 1: Screening

- Complete the DPIA Screening Checklist (Section 3.3)
- Document the screening result and rationale
- If DPIA is not required, file the screening record and proceed with processing
- If DPIA is required, proceed to Step 2

### 4.3 Step 2: Data Mapping

Document the following for the proposed processing:

| Element                  | Description                                                            |
| ------------------------ | ---------------------------------------------------------------------- |
| Processing activity name | Clear, descriptive name                                                |
| Processing purpose       | Why is this processing necessary?                                      |
| Legal basis              | Which Art. 6 (and Art. 9 if applicable) ground applies?                |
| Data categories          | What personal data is collected/processed?                             |
| Data sources             | Where does the data come from?                                         |
| Data subjects            | Whose data is processed?                                               |
| Data recipients          | Who receives the data? (internal teams, sub-processors, third parties) |
| Data flows               | How does data move through systems?                                    |
| Retention period         | How long is data kept?                                                 |
| Storage locations        | Where is data stored? (regions, systems)                               |
| International transfers  | Is data transferred outside the EEA?                                   |
| Automated decisions      | Are any decisions made without human involvement?                      |

### 4.4 Step 3: Necessity and Proportionality

Assess whether the proposed processing is:

| Question                                                   | Assessment |
| ---------------------------------------------------------- | ---------- |
| Is the processing necessary to achieve the stated purpose? |            |
| Could the purpose be achieved with less data?              |            |
| Could the purpose be achieved without personal data?       |            |
| Is the retention period justified?                         |            |
| Are the data recipients justified?                         |            |
| Is the processing proportionate to the purpose?            |            |
| Are there adequate safeguards for data subjects' rights?   |            |

### 4.5 Step 4: Risk Identification

Identify risks to data subjects (not to Halogate). Common risk categories:

| Risk Category                 | Example Risks                                         |
| ----------------------------- | ----------------------------------------------------- |
| **Unauthorized access**       | Data breach, insider threat, weak access controls     |
| **Unauthorized modification** | Data integrity loss, unauthorized changes             |
| **Data loss**                 | Accidental deletion, hardware failure, ransomware     |
| **Excessive collection**      | Collecting more data than necessary                   |
| **Purpose limitation**        | Data used for purposes beyond original intent         |
| **Transparency**              | Data subjects unaware of processing                   |
| **Individual rights**         | Inability to exercise DSAR, erasure, portability      |
| **Accuracy**                  | Inaccurate data leading to wrong decisions            |
| **International transfer**    | Data transferred without adequate safeguards          |
| **Re-identification**         | Pseudonymized data being re-identified                |
| **Automated decisions**       | Unfair or biased automated processing                 |
| **Function creep**            | Gradual expansion of processing beyond original scope |

### 4.6 Step 5: Risk Assessment

#### 4.6.1 Risk Scoring Matrix

Each identified risk is scored on two dimensions:

**Likelihood Scale:**

| Score | Level          | Description                                   |
| ----- | -------------- | --------------------------------------------- |
| 1     | Rare           | Could occur only in exceptional circumstances |
| 2     | Unlikely       | Could occur but not expected                  |
| 3     | Possible       | Could occur at some point                     |
| 4     | Likely         | Will probably occur in most circumstances     |
| 5     | Almost Certain | Expected to occur regularly                   |

**Impact Scale (to Data Subjects):**

| Score | Level      | Description                                              |
| ----- | ---------- | -------------------------------------------------------- |
| 1     | Negligible | Minor inconvenience; easily recoverable                  |
| 2     | Minor      | Some distress; manageable impact                         |
| 3     | Moderate   | Significant impact; difficulty in overcoming             |
| 4     | Major      | Serious consequences; long-term impact                   |
| 5     | Severe     | Irreversible impact; significant harm to rights/freedoms |

#### 4.6.2 Risk Rating Matrix

|                   | Impact: 1  | Impact: 2  | Impact: 3  | Impact: 4     | Impact: 5     |
| ----------------- | ---------- | ---------- | ---------- | ------------- | ------------- |
| **Likelihood: 5** | Medium (5) | High (10)  | High (15)  | Critical (20) | Critical (25) |
| **Likelihood: 4** | Low (4)    | Medium (8) | High (12)  | High (16)     | Critical (20) |
| **Likelihood: 3** | Low (3)    | Medium (6) | Medium (9) | High (12)     | High (15)     |
| **Likelihood: 2** | Low (2)    | Low (4)    | Medium (6) | Medium (8)    | High (10)     |
| **Likelihood: 1** | Low (1)    | Low (2)    | Low (3)    | Low (4)       | Medium (5)    |

#### 4.6.3 Risk Rating Thresholds

| Rating       | Score | Action Required                                                                                               |
| ------------ | ----- | ------------------------------------------------------------------------------------------------------------- |
| **Low**      | 1-4   | Accept risk; standard controls sufficient                                                                     |
| **Medium**   | 5-9   | Implement additional mitigation measures                                                                      |
| **High**     | 10-16 | Significant mitigation required before processing; DPO escalation                                             |
| **Critical** | 17-25 | Processing must not proceed without CEO approval and potentially supervisory authority consultation (Art. 36) |

### 4.7 Step 6: Mitigation Measures

For each risk rated Medium or above, identify specific mitigation measures:

| Risk               | Current Controls    | Additional Measures            | Responsible | Timeline      |
| ------------------ | ------------------- | ------------------------------ | ----------- | ------------- |
| [Risk description] | [Existing controls] | [Proposed additional controls] | [Owner]     | [Target date] |

Common mitigation measures for Halogate:

- **Technical:** Encryption, pseudonymization, access controls, audit logging, PII minimization, data masking, multi-tenant isolation
- **Organizational:** Policies, training, DPA execution, vendor management, incident response procedures
- **Contractual:** DPA clauses, sub-processor restrictions, breach notification requirements
- **Rights-based:** DSAR procedures, consent mechanisms, privacy notices, opt-out mechanisms

### 4.8 Step 7: Residual Risk Assessment

After mitigation measures are defined, re-score each risk to determine the residual risk level. If any residual risks remain Critical, supervisory authority consultation may be required under GDPR Article 36.

### 4.9 Step 8: DPO Review and Sign-Off

The DPO shall:

1. Review the complete DPIA document
2. Verify the risk assessment methodology was correctly applied
3. Confirm mitigation measures are adequate
4. Provide written opinion on whether processing may proceed
5. Sign and date the DPIA

### 4.10 Step 9: CEO Approval

The CEO shall:

1. Review the DPIA and DPO opinion
2. Accept the residual risk level
3. Approve the processing to proceed (or require additional measures)
4. Sign and date the DPIA

### 4.11 Step 10: Implementation and Monitoring

After approval:

1. Implement all identified mitigation measures before processing begins
2. Document implementation evidence
3. Schedule periodic review (see Section 8)
4. Monitor for changes that would trigger a DPIA update

---

## 5. DPIA Report Template

### DPIA-[NNN]: [Processing Activity Name]

**DPIA Metadata:**

| Field                   | Value                                             |
| ----------------------- | ------------------------------------------------- |
| DPIA ID                 | DPIA-[NNN]                                        |
| Processing Activity     | [Name]                                            |
| Activity ID (from ROPA) | [CTRL/PROC-NNN]                                   |
| DPIA Author             | [Name]                                            |
| DPIA Date               | [Date]                                            |
| DPO Reviewer            | [Name]                                            |
| Status                  | Draft / Under Review / Approved / Requires Update |

**Section 1: Screening Result**
[Include completed screening checklist and rationale]

**Section 2: Data Mapping**
[Include data flow diagram and mapping table from Step 2]

**Section 3: Necessity and Proportionality**
[Include assessment from Step 3]

**Section 4: Risk Register**

| Risk ID | Risk Description | Category | Likelihood | Impact | Score | Rating | Mitigation | Residual Likelihood | Residual Impact | Residual Score | Residual Rating |
| ------- | ---------------- | -------- | ---------- | ------ | ----- | ------ | ---------- | ------------------- | --------------- | -------------- | --------------- |
| R1      |                  |          |            |        |       |        |            |                     |                 |                |                 |
| R2      |                  |          |            |        |       |        |            |                     |                 |                |                 |

**Section 5: DPO Opinion**
[DPO written opinion on whether processing may proceed]

**Section 6: Approval**

| Role | Name | Decision                     | Signature | Date |
| ---- | ---- | ---------------------------- | --------- | ---- |
| DPO  |      | Recommend / Do Not Recommend |           |      |
| CEO  |      | Approved / Not Approved      |           |      |

**Section 7: Review Schedule**
Next review date: [Date]
Review triggers: [List applicable triggers from Section 8]

---

## 6. Stakeholder Consultation

### 6.1 Internal Stakeholders

| Stakeholder    | Consultation Purpose                                     | When      |
| -------------- | -------------------------------------------------------- | --------- |
| CEO            | Strategic alignment, risk acceptance                     | All DPIAs |
| Technical Lead | Technical feasibility of mitigations, data flow accuracy | All DPIAs |
| DPO            | Privacy law compliance, risk assessment review           | All DPIAs |

### 6.2 External Stakeholders

| Stakeholder                          | Consultation Purpose                                      | When                                                           |
| ------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------- |
| Data subjects / representatives      | Views on the proposed processing                          | When processing significantly affects a group of data subjects |
| Customers (when acting as Processor) | Customer input on processing changes affecting their data | When DPIA relates to Processor activities                      |
| Supervisory authority                | Prior consultation under Art. 36                          | When residual risk remains Critical after mitigation           |
| External legal counsel               | Legal interpretation, regulatory guidance                 | Complex or novel processing scenarios                          |

### 6.3 Supervisory Authority Consultation (Article 36)

If, after mitigation, the residual risk to data subjects remains Critical (score 17-25), Halogate shall:

1. Consult the relevant supervisory authority before processing
2. Provide the authority with: the DPIA, the purposes and means of processing, measures to protect data subjects, DPO contact details
3. Wait for the authority's response (up to 8 weeks, extendable by 6 weeks)
4. Not proceed with processing until the authority responds or the consultation period expires

**Honest Note:** To date, Halogate has not needed to conduct Art. 36 consultation. Our processing activities are designed to minimize risk, and our mitigation measures (encryption, multi-tenant isolation, PII minimization) are robust.

---

## 7. Integration with Halogate Platform

### 7.1 Platform Risk Assessment Engine

Halogate's platform includes a risk assessment engine that can support the DPIA process:

- **Data Inventory:** Platform data discovery features map data flows and PII locations
- **Classification:** Automated data classification identifies sensitive data categories
- **Risk Scoring:** Platform risk assessment engine uses similar likelihood x impact methodology
- **Controls Mapping:** ISO 27701 controls library maps to DPIA mitigation measures
- **Audit Trail:** All DPIA activities can be logged in the platform's audit system

### 7.2 Using Platform for DPIAs

While formal DPIAs are documented as standalone reports, the platform's capabilities support the process:

- Data mapping (Step 2) can leverage the platform's data discovery features
- Risk scoring (Step 5) aligns with the platform's risk assessment methodology
- Mitigation tracking (Step 6) can use the platform's controls framework
- Review scheduling (Step 10) can use the platform's compliance calendar

---

## 8. Review Triggers and Schedule

### 8.1 Scheduled Reviews

| DPIA Type                   | Review Frequency |
| --------------------------- | ---------------- |
| High/Critical residual risk | Every 6 months   |
| Medium residual risk        | Annually         |
| Low residual risk           | Every 2 years    |

### 8.2 Event-Triggered Reviews

A DPIA must be reviewed (and potentially updated) when:

| Trigger                                          | Action                          |
| ------------------------------------------------ | ------------------------------- |
| Change in processing purpose or scope            | Full DPIA update                |
| New data categories added to the processing      | Risk assessment update          |
| New technology introduced (e.g., new AI model)   | Full DPIA review                |
| Data breach involving the processing activity    | Post-incident DPIA review       |
| Regulatory change affecting the processing       | Compliance assessment update    |
| Complaint from data subject about the processing | Targeted review                 |
| Sub-processor change affecting the processing    | Sub-processor impact assessment |
| Significant increase in data volume              | Proportionality review          |
| New country/jurisdiction for data subjects       | Transfer impact review          |

---

## 9. DPIA Register

All DPIAs are recorded in the DPIA Register:

| DPIA ID  | Activity  | Date Conducted | Risk Rating             | DPO Opinion     | CEO Approved | Status              | Next Review |
| -------- | --------- | -------------- | ----------------------- | --------------- | ------------ | ------------------- | ----------- |
| DPIA-001 | [Example] | [Date]         | [Low/Med/High/Critical] | [Recommend/DNR] | [Yes/No]     | [Active/Superseded] | [Date]      |

**Current Register Status:** No formal DPIAs have been completed to date. The following processing activities have been screened and determined not to require a DPIA (screening records on file):

- CTRL-001 through CTRL-007 (Controller activities - standard B2B processing)
- PROC-003 (Transactional notifications - minimal data)

**DPIAs Planned:**

- PROC-001 (Customer data processing) - To be completed as part of ISO 27701 certification preparation
- PROC-002 (AI-assisted compliance) - To be completed given AI/new technology trigger

---

## 10. Roles and Responsibilities

| Role               | Responsibility                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| **CEO**            | Approve DPIAs; accept residual risk; authorize processing to proceed                            |
| **DPO**            | Conduct DPIAs; review methodology application; provide written opinions; maintain DPIA register |
| **Technical Lead** | Provide data flow information; assess technical mitigations; implement approved controls        |

---

## 11. Related Documents

| Document                         | Reference |
| -------------------------------- | --------- |
| Legal Basis Register             | GOV-032   |
| Cross-Border Transfer Procedures | GOV-034   |
| Sub-Processor Management         | GOV-031   |
| Risk Management Policy           | POL-003   |

---

## 12. Document Control

| Version | Date           | Author  | Changes         |
| ------- | -------------- | ------- | --------------- |
| 1.0     | March 10, 2026 | CEO/DPO | Initial version |

---

## 13. Approval and Signature

This document has been reviewed and approved by:

**CEO / Founder:**

Name: Geoffrey Madu Jr.

Signature: Geoffrey Madu Jr.

Date: March 10, 2026

**Data Protection Officer:**

Name: Geoffrey Madu Jr.

Signature: Geoffrey Madu Jr.

Date: March 10, 2026

---

_This document is classified as **Internal** and defines the methodology for conducting DPIAs. Individual DPIA reports may carry higher classification levels based on their content._
