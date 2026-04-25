# Privacy Objectives & Planning

| Field                         | Detail                                                                    |
| ----------------------------- | ------------------------------------------------------------------------- |
| **Document ID**               | GOV-011                                                                   |
| **Version**                   | 1.0                                                                       |
| **Classification**            | Internal                                                                  |
| **Effective Date**            | February 6, 2026                                                          |
| **Next Review Date**          | August 6, 2026                                                            |
| **Author**                    | CEO / Founder (DPO)                                                       |
| **Reviewer**                  | Security Governance Committee                                             |
| **Approver**                  | CEO / Founder                                                             |
| **Owner**                     | CEO / Founder (DPO)                                                       |
| **ISO 27701:2019 References** | Clause 5.4.2 (Privacy objectives and planning to achieve them)            |
| **ISO 27001:2022 References** | Clause 6.2 (Information security objectives and planning to achieve them) |

---

## 1. Purpose

This document establishes measurable privacy objectives for Halogate in accordance with ISO 27701:2019 Clause 5.4.2. Each objective is defined in SMART format (Specific, Measurable, Achievable, Relevant, Time-bound) and includes an action plan, resource requirements, responsible parties, target dates, and measurement methodology.

These objectives are aligned with the organizational privacy policy (GOV-010), the CEO Privacy Commitment Statement (GOV-008), and Halogate's business strategy of becoming the trusted privacy compliance platform for blockchain and Web3 companies.

---

## 2. Privacy Objectives Overview

| Obj. ID | Objective                         | Target                                             | Measurement Period |
| ------- | --------------------------------- | -------------------------------------------------- | ------------------ |
| PO-01   | DSAR response timeliness          | 100% completed within 25 calendar days             | Ongoing            |
| PO-02   | Breach notification timeliness    | 100% within 72 hours of awareness                  | Ongoing            |
| PO-03   | Consent withdrawal processing     | 100% processed within 48 hours                     | Ongoing            |
| PO-04   | Privacy training completion       | 100% of personnel trained annually                 | Annual cycle       |
| PO-05   | PIA/DPIA completion               | 100% of high-risk processing assessed              | Ongoing            |
| PO-06   | Privacy incident reduction        | Zero preventable privacy incidents                 | Annual target      |
| PO-07   | Sub-processor compliance          | 100% with valid DPAs                               | By Q2 2026         |
| PO-08   | Data retention compliance         | 100% of PII categories with enforced retention     | By Q4 2026         |
| PO-09   | ISO 27701 certification readiness | Certification achieved                             | Q1 2027            |
| PO-10   | PIMS management review completion | 2 semi-annual reviews + monthly informal check-ins | Annual cycle       |

---

## 3. Detailed Objectives and Action Plans

### 3.1 PO-01: DSAR Response Timeliness

| Attribute      | Detail                                                                                                                                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**  | Respond to 100% of Data Subject Access Requests within 25 calendar days                                                                                                                                               |
| **Specific**   | All DSARs received (Controller or Processor role) are acknowledged within 3 business days and substantively responded to within 25 calendar days, providing a 5-day buffer against the 30-day GDPR statutory deadline |
| **Measurable** | Percentage of DSARs completed within 25 days; average response time in calendar days                                                                                                                                  |
| **Achievable** | The Halogate platform includes DSAR automation capabilities that streamline identity verification, data compilation, and response generation                                                                          |
| **Relevant**   | DSAR timeliness is a regulatory obligation and a key indicator of PIMS effectiveness                                                                                                                                  |
| **Time-bound** | Ongoing; measured monthly; reported at semi-annual management reviews                                                                                                                                                 |

**Action Plan:**

| Action                                                   | Responsible     | Target Date | Resources                           |
| -------------------------------------------------------- | --------------- | ----------- | ----------------------------------- |
| Configure DSAR automation module for internal use        | Technical Lead  | March 2026  | Platform DSAR module; 2 days effort |
| Establish DSAR intake channels (email, platform portal)  | Operations Lead | March 2026  | Email configuration; 1 day effort   |
| Create DSAR response templates                           | DPO             | March 2026  | Legal templates; 1 day effort       |
| Implement DSAR tracking dashboard with 25-day SLA alerts | Technical Lead  | April 2026  | Platform metrics; 2 days effort     |
| Conduct quarterly DSAR process review                    | DPO             | Quarterly   | 2 hours per review                  |

**Measurement:** DSAR completion rate = (DSARs completed within 25 days / Total DSARs received) x 100. Target: 100%. Data source: Halogate platform DSAR module.

**Monitoring:** DPO reviews DSAR status weekly. Automated alerts trigger at 15-day and 20-day marks for any open DSAR.

---

### 3.2 PO-02: Breach Notification Timeliness

| Attribute      | Detail                                                                                                                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**  | Ensure 100% of notifiable breaches are reported to supervisory authorities within 72 hours of awareness                                                                                              |
| **Specific**   | All personal data breaches assessed as notifiable under GDPR Article 33 are reported to the relevant supervisory authority within 72 hours; customers are notified without undue delay per DPA terms |
| **Measurable** | Percentage of notifiable breaches reported within 72 hours; average notification time                                                                                                                |
| **Achievable** | Breach response procedures are documented; team of 3 enables rapid decision-making with no bureaucratic delays                                                                                       |
| **Relevant**   | 72-hour notification is a mandatory GDPR requirement and a core PIMS performance indicator                                                                                                           |
| **Time-bound** | Ongoing; measured per incident                                                                                                                                                                       |

**Action Plan:**

| Action                                                        | Responsible    | Target Date | Resources                          |
| ------------------------------------------------------------- | -------------- | ----------- | ---------------------------------- |
| Finalize breach response playbook with notification templates | DPO            | March 2026  | 2 days effort; legal templates     |
| Configure breach detection alerting in platform monitoring    | Technical Lead | April 2026  | Platform monitoring; 2 days effort |
| Conduct breach notification tabletop exercise                 | DPO            | May 2026    | 3 hours; all team members          |
| Establish supervisory authority contact register              | DPO            | March 2026  | 1 day effort                       |
| Conduct annual breach response exercise                       | DPO            | Annually    | 3 hours per exercise               |

**Measurement:** Notification timeliness = (Breaches notified within 72 hours / Total notifiable breaches) x 100. Target: 100%. Data source: Breach register.

---

### 3.3 PO-03: Consent Withdrawal Processing

| Attribute      | Detail                                                                                                                                                                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**  | Process 100% of consent withdrawal requests within 48 hours of receipt                                                                                                                                                                                   |
| **Specific**   | When a data subject withdraws consent (either for Halogate's own processing or through the platform for a customer), the withdrawal is effectuated within 48 hours, including cessation of consent-based processing and confirmation to the data subject |
| **Measurable** | Percentage of consent withdrawals processed within 48 hours; average processing time                                                                                                                                                                     |
| **Achievable** | The consent management module supports automated withdrawal processing; small team enables rapid response                                                                                                                                                |
| **Relevant**   | GDPR Article 7(3) requires that withdrawal of consent be as easy as giving it; timely processing demonstrates respect for data subject autonomy                                                                                                          |
| **Time-bound** | Ongoing; measured per withdrawal request                                                                                                                                                                                                                 |

**Action Plan:**

| Action                                            | Responsible    | Target Date | Resources                              |
| ------------------------------------------------- | -------------- | ----------- | -------------------------------------- |
| Configure automated consent withdrawal processing | Technical Lead | April 2026  | Platform consent module; 2 days effort |
| Create withdrawal confirmation templates          | DPO            | April 2026  | 0.5 days effort                        |
| Implement 48-hour SLA monitoring for withdrawals  | Technical Lead | May 2026    | Platform alerts; 1 day effort          |
| Test withdrawal process end-to-end                | All            | May 2026    | 2 hours testing                        |

**Measurement:** Withdrawal processing rate = (Withdrawals processed within 48 hours / Total withdrawals received) x 100. Target: 100%. Data source: Consent management module.

---

### 3.4 PO-04: Privacy Training Completion

| Attribute      | Detail                                                                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**  | Achieve 100% completion of annual privacy training for all Halogate personnel                                                                                               |
| **Specific**   | All team members (currently 3) complete privacy awareness training upon joining and annually thereafter; role-specific training completed within 30 days of role assignment |
| **Measurable** | Training completion rate as percentage; days to completion                                                                                                                  |
| **Achievable** | With a team of 3, direct training delivery and tracking is straightforward                                                                                                  |
| **Relevant**   | Training is required by ISO 27701 Clause 5.5.2 and GDPR Article 39(1)(b)                                                                                                    |
| **Time-bound** | Annual cycle; initial training by March 2026                                                                                                                                |

**Action Plan:**

| Action                                                              | Responsible     | Target Date                  | Resources                                       |
| ------------------------------------------------------------------- | --------------- | ---------------------------- | ----------------------------------------------- |
| Develop privacy awareness training content                          | DPO             | March 2026                   | 2 days effort; leverage CEO's privacy expertise |
| Deliver initial privacy training to all team members                | DPO             | March 2026                   | 2 hours training session                        |
| Develop role-specific training modules (DPO, Technical, Operations) | DPO             | April 2026                   | 3 days effort                                   |
| Establish training calendar and tracking system                     | Operations Lead | March 2026                   | 1 day effort                                    |
| Conduct annual refresher training                                   | DPO             | February 2027 (and annually) | 2 hours per session                             |

**Measurement:** Training completion rate = (Personnel who completed training / Total personnel) x 100. Target: 100%. Data source: Training records.

---

### 3.5 PO-05: PIA/DPIA Completion

| Attribute      | Detail                                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Objective**  | Complete Privacy Impact Assessments / Data Protection Impact Assessments for 100% of high-risk processing activities                                                                       |
| **Specific**   | Every processing activity that meets GDPR Article 35 criteria for mandatory DPIA is assessed; DPIAs are completed before processing begins; results are documented and reviewed by the DPO |
| **Measurable** | Percentage of high-risk activities with completed DPIA; number of DPIAs conducted                                                                                                          |
| **Achievable** | The CEO/DPO has the expertise to conduct DPIAs; platform features support systematic assessment                                                                                            |
| **Relevant**   | DPIAs are mandatory under GDPR for high-risk processing and required by ISO 27701                                                                                                          |
| **Time-bound** | All existing high-risk processing assessed by June 2026; ongoing for new processing                                                                                                        |

**Action Plan:**

| Action                                                                                             | Responsible          | Target Date   | Resources            |
| -------------------------------------------------------------------------------------------------- | -------------------- | ------------- | -------------------- |
| Develop DPIA methodology and template                                                              | DPO                  | March 2026    | 2 days effort        |
| Identify all high-risk processing activities                                                       | DPO                  | April 2026    | 1 day assessment     |
| Conduct DPIAs for existing high-risk processing (crypto-shredding, PII detection, DSAR automation) | DPO                  | June 2026     | 5 days effort        |
| Integrate DPIA checkpoint into development workflow                                                | DPO + Technical Lead | April 2026    | 1 day process design |
| Review DPIA register semi-annually                                                                 | DPO                  | Semi-annually | 2 hours per review   |

**Measurement:** DPIA coverage = (High-risk activities with completed DPIA / Total high-risk activities) x 100. Target: 100%. Data source: DPIA register.

---

### 3.6 PO-06: Privacy Incident Reduction

| Attribute      | Detail                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Objective**  | Achieve zero preventable privacy incidents per year                                                                                  |
| **Specific**   | No privacy incidents caused by inadequate controls, policy non-compliance, or preventable human error                                |
| **Measurable** | Number of privacy incidents per year; root cause classification (preventable vs. unforeseeable)                                      |
| **Achievable** | Small team enables close oversight; strong technical controls (encryption, RBAC, multi-tenant isolation) reduce incident probability |
| **Relevant**   | Privacy incident prevention is a fundamental objective of the PIMS                                                                   |
| **Time-bound** | Annual target; measured continuously                                                                                                 |

**Action Plan:**

| Action                                               | Responsible    | Target Date  | Resources          |
| ---------------------------------------------------- | -------------- | ------------ | ------------------ |
| Implement privacy incident classification framework  | DPO            | March 2026   | 1 day effort       |
| Review and strengthen access controls quarterly      | Technical Lead | Quarterly    | 2 hours per review |
| Conduct privacy-focused security monitoring review   | Technical Lead | Monthly      | 1 hour per review  |
| Perform root cause analysis on all privacy incidents | DPO            | Per incident | Variable           |
| Implement corrective actions from incident reviews   | All            | Per incident | Variable           |

**Measurement:** Preventable privacy incident count. Target: 0. Data source: Incident register.

---

### 3.7 PO-07: Sub-Processor Compliance

| Attribute      | Detail                                                                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**  | Ensure 100% of sub-processors have valid Data Processing Agreements and meet security requirements                                                             |
| **Specific**   | All third parties that process PII on Halogate's behalf have executed DPAs with equivalent privacy obligations; security certifications are validated annually |
| **Measurable** | Percentage of sub-processors with valid DPAs; percentage with current security certifications                                                                  |
| **Achievable** | Current sub-processor list is limited (primarily AWS and supporting services); manageable at current scale                                                     |
| **Relevant**   | Sub-processor management is required by GDPR Article 28 and ISO 27701 Annex B controls                                                                         |
| **Time-bound** | 100% compliance by Q2 2026                                                                                                                                     |

**Action Plan:**

| Action                                                  | Responsible     | Target Date | Resources               |
| ------------------------------------------------------- | --------------- | ----------- | ----------------------- |
| Compile comprehensive sub-processor register            | Operations Lead | March 2026  | 1 day effort            |
| Verify DPA status for each sub-processor                | DPO             | April 2026  | 2 days effort           |
| Execute DPAs with any sub-processors lacking agreements | DPO             | May 2026    | Legal counsel if needed |
| Collect and validate security certifications            | Operations Lead | May 2026    | 1 day effort            |
| Establish annual sub-processor review cycle             | DPO             | June 2026   | 1 day effort            |

**Measurement:** Sub-processor compliance rate = (Sub-processors with valid DPA and current certifications / Total sub-processors) x 100. Target: 100%. Data source: Sub-processor register.

---

### 3.8 PO-08: Data Retention Compliance

| Attribute      | Detail                                                                                                                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**  | Define and enforce retention periods for 100% of PII categories, with automated deletion where feasible                                                                                              |
| **Specific**   | Every PII category documented in GOV-007 has a defined retention period; automated retention enforcement is implemented for platform-managed data; crypto-shredding is available for secure deletion |
| **Measurable** | Percentage of PII categories with defined retention periods; percentage with automated enforcement                                                                                                   |
| **Achievable** | The platform's crypto-shredding and data management capabilities support automated retention enforcement                                                                                             |
| **Relevant**   | Storage limitation is a core GDPR principle and ISO 27701 requirement                                                                                                                                |
| **Time-bound** | 100% defined by Q3 2026; automated enforcement by Q4 2026                                                                                                                                            |

**Action Plan:**

| Action                                                       | Responsible    | Target Date    | Resources                             |
| ------------------------------------------------------------ | -------------- | -------------- | ------------------------------------- |
| Define retention periods for all Controller PII categories   | DPO            | April 2026     | Legal analysis; 2 days effort         |
| Document Processor retention requirements from customer DPAs | DPO            | May 2026       | DPA review; 2 days effort             |
| Implement automated retention monitoring                     | Technical Lead | July 2026      | Platform development; 5 days effort   |
| Configure crypto-shredding for expired PII                   | Technical Lead | September 2026 | Platform configuration; 3 days effort |
| Conduct retention compliance audit                           | DPO            | Q4 2026        | 2 days effort                         |

**Measurement:** Retention definition coverage = (PII categories with defined retention / Total PII categories) x 100. Enforcement coverage = (PII categories with automated enforcement / PII categories with defined retention) x 100. Target: 100% defined, 80%+ automated. Data source: Retention schedule and platform audit logs.

---

### 3.9 PO-09: ISO 27701 Certification Readiness

| Attribute      | Detail                                                                                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**  | Achieve ISO 27701:2019 certification by Q1 2027                                                                                                                 |
| **Specific**   | Complete all ISO 27701 implementation requirements, pass internal audit, and successfully complete Stage 1 and Stage 2 certification audits                     |
| **Measurable** | Number of ISO 27701 controls implemented; internal audit findings closed; certification achieved (yes/no)                                                       |
| **Achievable** | Self-assessment shows 34 controls implemented, 29 partially implemented, 19 not started; with focused effort, full implementation is achievable within timeline |
| **Relevant**   | ISO 27701 certification is a strategic business objective and customer requirement                                                                              |
| **Time-bound** | Certification by Q1 2027                                                                                                                                        |

**Action Plan:**

| Action                                          | Responsible                            | Target Date    | Resources                            |
| ----------------------------------------------- | -------------------------------------- | -------------- | ------------------------------------ |
| Close gaps on 29 partially implemented controls | DPO + Technical Lead                   | June 2026      | Estimated 20 days combined effort    |
| Implement 19 not-started controls               | DPO + Technical Lead + Operations Lead | September 2026 | Estimated 30 days combined effort    |
| Conduct internal PIMS audit                     | DPO (or external auditor)              | October 2026   | 5 days; possible external audit cost |
| Remediate internal audit findings               | All                                    | November 2026  | Variable based on findings           |
| Stage 1 certification audit                     | External certification body            | December 2026  | Certification body fees              |
| Stage 2 certification audit                     | External certification body            | January 2027   | Certification body fees              |

**Measurement:** Control implementation rate = (Controls fully implemented / Total applicable controls) x 100. Internal audit findings closure rate. Certification achieved (yes/no). Data source: ISO 27701 self-assessment database and audit reports.

---

### 3.10 PO-10: PIMS Management Review Completion

| Attribute      | Detail                                                                                                                                                    |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Objective**  | Complete 2 semi-annual PIMS management reviews and monthly informal privacy check-ins per year                                                            |
| **Specific**   | Semi-annual management reviews conducted per GOV-012 procedure; monthly informal check-ins assess progress against objectives and address emerging issues |
| **Measurable** | Number of reviews completed; percentage of agenda items addressed; action items tracked to closure                                                        |
| **Achievable** | With 3 team members, scheduling and conducting reviews is straightforward; small team size allows more frequent informal reviews                          |
| **Relevant**   | Management review is required by ISO 27701 Clause 5.7.3                                                                                                   |
| **Time-bound** | Semi-annual reviews in January and July; monthly check-ins                                                                                                |

**Action Plan:**

| Action                                                        | Responsible     | Target Date                            | Resources                    |
| ------------------------------------------------------------- | --------------- | -------------------------------------- | ---------------------------- |
| Schedule semi-annual management reviews and monthly check-ins | Operations Lead | February 2026                          | Calendar entries; 15 minutes |
| Prepare management review input report                        | DPO             | 2 weeks before each semi-annual review | 4 hours per report           |
| Conduct semi-annual management review meetings                | CEO (Chair)     | Per schedule                           | 2-3 hours per review         |
| Conduct monthly informal check-ins                            | CEO             | Monthly                                | 30-60 minutes per check-in   |
| Document meeting minutes and action items                     | Operations Lead | Within 5 business days of meeting      | 1-2 hours per meeting        |
| Track action items to closure                                 | Operations Lead | Ongoing                                | 30 minutes per week          |

**Measurement:** Review completion rate = (Reviews completed / Reviews scheduled) x 100. Target: 100%. Action item closure rate. Data source: Meeting minutes and action tracker.

---

## 4. Resource Summary

### 4.1 Personnel Time (Estimated Annual)

| Role            | Estimated Privacy Objective Hours | % of Working Time |
| --------------- | --------------------------------- | ----------------- |
| CEO / DPO       | 400 hours                         | ~20%              |
| Technical Lead  | 250 hours                         | ~12%              |
| Operations Lead | 150 hours                         | ~7%               |

### 4.2 Financial Resources

| Category                         | Estimated Annual Cost                                   |
| -------------------------------- | ------------------------------------------------------- |
| External privacy counsel         | As needed (budgeted in GOV-004)                         |
| ISO 27701 certification audit    | Per certification body quote                            |
| Privacy training materials       | Minimal (internally developed leveraging CEO expertise) |
| IAPP membership and CPE          | Per IAPP rates                                          |
| Tabletop exercise facilitation   | Internal (no external cost)                             |
| External DPO independence review | Per consultant quote                                    |

---

## 5. Monitoring and Measurement Methods

### 5.1 Monitoring Framework

| Objective                      | Monitoring Frequency | Measurement Method                | Data Source            | Reporting          |
| ------------------------------ | -------------------- | --------------------------------- | ---------------------- | ------------------ |
| PO-01 DSAR timeliness          | Weekly               | Automated dashboard tracking      | DSAR module            | Semi-annual review |
| PO-02 Breach notification      | Per incident         | Incident timeline review          | Breach register        | Semi-annual review |
| PO-03 Consent withdrawal       | Per request          | Automated SLA tracking            | Consent module         | Semi-annual review |
| PO-04 Training completion      | Monthly              | Completion rate check             | Training records       | Semi-annual review |
| PO-05 DPIA completion          | Per new processing   | DPIA register review              | DPIA register          | Semi-annual review |
| PO-06 Incident reduction       | Continuous           | Incident count and classification | Incident register      | Semi-annual review |
| PO-07 Sub-processor compliance | Quarterly            | Register and DPA review           | Sub-processor register | Semi-annual review |
| PO-08 Retention compliance     | Quarterly            | Coverage rate calculation         | Retention schedule     | Semi-annual review |
| PO-09 Certification readiness  | Monthly              | Control implementation count      | Assessment database    | Semi-annual review |
| PO-10 Management reviews       | Per schedule         | Completion tracking               | Meeting minutes        | Semi-annual review |

### 5.2 Escalation Triggers

| Condition                                            | Escalation Action                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Any DSAR at 20+ days without resolution              | Immediate DPO attention; daily status updates                             |
| Breach discovered with <24 hours to 72-hour deadline | All-hands response; external counsel consulted                            |
| Training completion below 100% at annual cycle end   | DPO direct follow-up within 5 business days                               |
| New high-risk processing initiated without DPIA      | Processing suspended until DPIA completed                                 |
| Any preventable privacy incident                     | Root cause analysis within 48 hours; corrective action plan within 1 week |

---

## 6. Annual Review Process

These privacy objectives shall be reviewed:

1. **Semi-annually** during the PIMS management review (GOV-012)
2. **Monthly** during informal check-in meetings to assess progress
3. **Upon significant change** to processing activities, organizational structure, or regulatory requirements
4. **Following a privacy incident** that reveals a gap in objectives

The review shall assess:

- Achievement against each objective's target
- Continuing relevance of each objective
- Need for new objectives based on organizational changes or regulatory developments
- Adequacy of resources allocated to achieve objectives
- Effectiveness of measurement methodologies

---

## 7. CEO Approval

I, as CEO and Founder of Halogate, hereby approve these privacy objectives and commit the necessary resources to their achievement.

**Signature:** Geoffrey Madu Jr.

**Name:** CEO / Founder, Halogate

**Title:** Chief Executive Officer and Data Protection Officer

**Date:** February 6, 2026

---

## 8. Document Control

| Version | Date             | Author              | Changes                             | Approved By   |
| ------- | ---------------- | ------------------- | ----------------------------------- | ------------- |
| 1.0     | February 6, 2026 | CEO / Founder (DPO) | Initial privacy objectives document | CEO / Founder |

---

_This document is controlled. The latest version is maintained in the Halogate document management system. Printed copies are uncontrolled._
