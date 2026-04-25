# Internal Audit Program Charter

| Field                         | Detail                                     |
| ----------------------------- | ------------------------------------------ |
| **Document ID**               | GOV-044                                    |
| **Version**                   | 1.0                                        |
| **Classification**            | Internal                                   |
| **Effective Date**            | February 22, 2026                          |
| **Next Review Date**          | August 22, 2026                            |
| **Author**                    | CEO / Founder (DPO)                        |
| **Reviewer**                  | Security Governance Committee              |
| **Approver**                  | CEO / Founder                              |
| **Owner**                     | CEO / Founder (DPO)                        |
| **ISO 27001:2022 References** | Clause 9.2 (Internal audit)                |
| **ISO 27701:2019 References** | Clause 5.7.2 (Internal audit)              |
| **ISO 19011:2018 References** | Guidelines for auditing management systems |

---

## 1. Purpose

This charter establishes the internal audit program for the Information Security Management System (ISMS) and Privacy Information Management System (PIMS) at Halogate It defines the authority, objectives, scope, and operational framework for conducting internal audits in accordance with ISO 27001:2022 Clause 9.2 and ISO 27701:2019 Clause 5.7.2.

The internal audit program provides independent and objective assurance that Halogate's ISMS and PIMS:

1. Conform to the organization's own requirements for the management systems
2. Conform to the requirements of ISO 27001:2022 and ISO 27701:2019
3. Are effectively implemented and maintained
4. Support the continual improvement objectives defined in GOV-013

---

## 2. Authority

The internal audit program is authorized by the CEO / Founder of Halogate The audit program manager (CEO / DPO) has the authority to:

- Plan, establish, implement, and maintain the audit program
- Define audit objectives, scope, and criteria for each audit
- Select auditors and assign audit teams
- Access all documents, records, systems, and personnel relevant to the ISMS and PIMS
- Report audit findings directly to management review (GOV-012)
- Request corrective actions and verify their implementation
- Engage external auditors when independence requirements cannot be met internally

All Halogate personnel are required to cooperate fully with internal audits, provide access to requested information, and respond to audit findings within the timelines specified in this charter.

---

## 3. Scope

### 3.1 Systems in Scope

The internal audit program covers:

| System                  | Description                                                                     | Standards                              |
| ----------------------- | ------------------------------------------------------------------------------- | -------------------------------------- |
| **ISMS**                | Information Security Management System including all Annex A controls           | ISO 27001:2022                         |
| **PIMS**                | Privacy Information Management System as an extension of the ISMS               | ISO 27701:2019                         |
| **Integrated Controls** | All technical, organizational, and operational controls supporting both systems | ISO 27001 Annex A, ISO 27701 Annex A/B |

### 3.2 Areas Covered

- Governance policies and procedures (GOV series documents)
- People security policies (PPL series documents)
- Operational standard operating procedures (SOP series documents)
- Technical infrastructure and platform security controls
- Privacy controls including DSAR processing, consent management, and breach notification
- Risk management processes and risk treatment plans
- Sub-processor management and third-party compliance
- Business continuity and ICT continuity plans
- Halogate platform compliance features (compliance scoring, control drift monitoring, audit trail)
- Blockchain-specific privacy controls (crypto-shredding, wallet privacy, multi-tenant isolation)

### 3.3 Exclusions

No areas of the ISMS or PIMS are permanently excluded from the audit program. Temporary exclusions may be approved by the CEO/DPO with documented justification and must be addressed in the subsequent audit cycle.

---

## 4. Audit Program Objectives

The internal audit program shall achieve the following objectives:

| Objective                         | Measurement                                                          | Target                                      |
| --------------------------------- | -------------------------------------------------------------------- | ------------------------------------------- |
| **Conformity assurance**          | Percentage of ISO 27001/27701 clauses and controls audited per cycle | 100% within each annual cycle               |
| **Effectiveness evaluation**      | Number of control effectiveness assessments completed                | All implemented controls assessed annually  |
| **Non-conformity identification** | Non-conformities identified and addressed before external audit      | Zero unresolved major NCs at external audit |
| **Improvement identification**    | Improvement opportunities identified per audit cycle                 | Minimum 5 actionable improvements per year  |
| **Certification readiness**       | Audit readiness score maintained above threshold                     | >90% readiness score                        |
| **Risk-based coverage**           | High-risk areas audited with increased frequency                     | All high-risk areas audited semi-annually   |

---

## 5. Audit Frequency and Types

### 5.1 Audit Cycle

| Audit Type                   | Frequency                      | Duration  | Scope                                                                        |
| ---------------------------- | ------------------------------ | --------- | ---------------------------------------------------------------------------- |
| **Full ISMS/PIMS Audit**     | Annual                         | 3-5 days  | All ISO 27001 clauses (4-10), all Annex A controls, all ISO 27701 extensions |
| **Semi-Annual Surveillance** | Every 6 months                 | 1-2 days  | High-risk areas, previous findings follow-up, selected controls              |
| **Focused/Thematic Audit**   | As needed (minimum 2 per year) | 0.5-1 day | Specific control domain, process, or concern area                            |
| **Follow-up Audit**          | Per corrective action timeline | 0.5 day   | Verification of corrective action implementation and effectiveness           |

### 5.2 Audit Types Defined

**Full ISMS/PIMS Audit**

- Comprehensive audit covering all management system clauses and applicable controls
- Scheduled annually, typically in Q3 (July-August) to align with the January management review cycle
- Covers both the ISMS (ISO 27001:2022) and PIMS (ISO 27701:2019)
- Produces a complete audit report for management review input (GOV-012)

**Semi-Annual Surveillance Audit**

- Targeted review of high-risk areas and follow-up on previous findings
- Scheduled approximately 6 months after the full audit (January-February)
- Uses risk-based sampling to focus on areas of greatest concern
- Verifies sustained compliance and addresses emerging risks

**Focused/Thematic Audit**

- Addresses specific areas of concern, regulatory changes, or incident-driven reviews
- Examples: crypto-shredding process effectiveness, DSAR response timeliness, access control review, blockchain privacy controls
- May be triggered by incidents, regulatory changes, customer requirements, or management request
- Minimum two thematic audits per year to ensure continuous audit coverage

**Follow-up Audit**

- Verifies that corrective actions for identified non-conformities have been implemented
- Assesses the effectiveness of corrective actions in preventing recurrence
- Scheduled according to corrective action timelines (30 days for major NC, 90 days for minor NC)
- Required before closing any major non-conformity

### 5.3 Annual Audit Calendar

| Quarter          | Audit Activity                                                        | Focus Areas                                                          |
| ---------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **Q1 (Jan-Mar)** | Semi-annual surveillance audit; Follow-up audits from full audit      | High-risk areas, previous NC verification, access controls           |
| **Q2 (Apr-Jun)** | Focused/thematic audit #1; Audit planning for annual audit            | Selected control domain (e.g., cryptographic controls, DSAR process) |
| **Q3 (Jul-Aug)** | Full ISMS/PIMS annual audit                                           | All clauses and controls                                             |
| **Q4 (Oct-Dec)** | Focused/thematic audit #2; Follow-up audits; Next year audit planning | Selected control domain (e.g., incident management, BCP testing)     |

---

## 6. Auditor Competence and Independence

### 6.1 Competence Requirements

All internal auditors (including external auditors engaged for independence) shall demonstrate:

| Competence Area                 | Requirement                                                                                          | Evidence                                       |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **Audit methodology**           | Knowledge of ISO 19011:2018 audit principles and techniques                                          | Training certificate or equivalent experience  |
| **Management system standards** | Understanding of ISO 27001:2022 and ISO 27701:2019 requirements                                      | Training certificate or demonstrated knowledge |
| **Information security**        | Working knowledge of information security controls and practices                                     | Professional experience or certification       |
| **Privacy and data protection** | Understanding of privacy principles, GDPR, and relevant regulations                                  | Professional experience or certification       |
| **Blockchain/Web3 context**     | Familiarity with blockchain privacy challenges (wallet pseudonymity, on-chain data, smart contracts) | Industry experience or briefing                |

### 6.2 Independence Requirements

ISO 19011:2018 requires that auditors do not audit their own work. For a three-person team, this presents a structural challenge that Halogate addresses through the following arrangements:

**Internal Cross-Audit Model**

| Auditor                 | May Audit                                                                                     | Must Not Audit                                                                  |
| ----------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **CEO / Founder (DPO)** | Technical controls, platform security, infrastructure, code security, CTO-owned processes     | Governance policies, privacy program design, risk appetite, DPO-owned processes |
| **CTO**                 | Governance controls, privacy policies, DPO-managed processes, management review effectiveness | Technical architecture, platform code, CTO-owned technical controls             |
| **Engineer**            | Operational procedures, documentation compliance, training records                            | Engineering-owned code, deployment processes                                    |

**External Auditor Engagement**

To supplement internal cross-auditing and provide full independence, Halogate shall engage an external auditor under the following circumstances:

| Circumstance                                             | Requirement                                                                                  |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Annual full ISMS/PIMS audit**                          | Strongly recommended to engage an external qualified auditor for the full annual audit cycle |
| **Areas where internal independence cannot be achieved** | Required when all team members have involvement in the area being audited                    |
| **Pre-certification readiness assessment**               | Required before initial ISO 27001/27701 certification audit                                  |
| **Major non-conformity investigation**                   | Recommended when the NC involves senior management processes                                 |

### 6.3 Auditor Conduct

All auditors shall:

1. Maintain objectivity and impartiality throughout the audit
2. Base findings solely on objective evidence
3. Maintain confidentiality of audit information
4. Exercise professional judgment and due care
5. Report findings accurately without bias or influence
6. Declare any conflicts of interest before commencing an audit

---

## 7. Audit Planning

### 7.1 Annual Audit Plan

The CEO/DPO shall develop an annual audit plan by December of each year for the following year. The plan shall include:

| Element                       | Description                                                     |
| ----------------------------- | --------------------------------------------------------------- |
| **Audit objectives**          | Specific objectives for each planned audit                      |
| **Scope and criteria**        | Clauses, controls, and processes to be audited                  |
| **Schedule**                  | Planned dates for each audit activity                           |
| **Audit team**                | Assigned auditor(s) for each audit, including external auditors |
| **Resources**                 | Time, budget, tools, and access requirements                    |
| **Risk-based prioritization** | Justification for audit focus areas based on risk assessment    |
| **Dependencies**              | Pre-requisites and coordination requirements                    |

### 7.2 Risk-Based Prioritization

Audit planning shall prioritize areas based on:

| Factor                           | Weight | Description                                                                             |
| -------------------------------- | ------ | --------------------------------------------------------------------------------------- |
| **Risk level**                   | High   | Areas identified as high-risk in the privacy/security risk register                     |
| **Previous findings**            | High   | Areas with prior non-conformities or unresolved observations                            |
| **Regulatory sensitivity**       | High   | Controls directly supporting regulatory compliance (GDPR, CCPA, blockchain regulations) |
| **Change frequency**             | Medium | Areas that have undergone significant changes since the last audit                      |
| **Incident history**             | Medium | Areas associated with past security or privacy incidents                                |
| **Time since last audit**        | Medium | Areas not audited recently                                                              |
| **Customer/stakeholder concern** | Low    | Areas raised by customers, partners, or interested parties                              |
| **Complexity**                   | Low    | Technically complex areas with higher inherent risk of control failure                  |

### 7.3 Audit Plan Approval

The annual audit plan shall be:

1. Prepared by the CEO/DPO (audit program manager)
2. Reviewed by the CTO for technical feasibility and scheduling
3. Approved by the CEO / Founder
4. Communicated to all team members
5. Reviewed and updated quarterly based on emerging risks or organizational changes

---

## 8. Audit Execution

Audit execution shall follow the Internal Audit Execution SOP (AUDIT-SOP-009), which provides detailed step-by-step procedures for each phase of the audit lifecycle:

| Phase           | Key Activities                                                                   | Reference               |
| --------------- | -------------------------------------------------------------------------------- | ----------------------- |
| **Planning**    | Define objectives, scope, criteria; assign audit team; create audit plan         | AUDIT-SOP-009 Section 4 |
| **Preparation** | Document review; prepare checklists; notify auditees; schedule interviews        | AUDIT-SOP-009 Section 5 |
| **Fieldwork**   | Opening meeting; evidence collection; interviews; testing; working papers        | AUDIT-SOP-009 Section 6 |
| **Reporting**   | Draft findings; classify non-conformities; prepare audit report; closing meeting | AUDIT-SOP-009 Section 7 |
| **Follow-up**   | CAPA verification; effectiveness review; finding closure                         | AUDIT-SOP-009 Section 8 |

---

## 9. Non-Conformity Classification

### 9.1 Classification Criteria

| Classification                  | Definition                                                                                                                                                 | Corrective Action Timeline           |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| **Major Non-Conformity**        | Absence or total failure of a required control; systematic failure to implement a clause requirement; direct risk to data subjects or information security | 30 calendar days                     |
| **Minor Non-Conformity**        | Partial implementation of a control; isolated instance of non-compliance; weakness that does not directly compromise security or privacy                   | 90 calendar days                     |
| **Observation**                 | Area for improvement that does not constitute non-conformity; potential future risk if not addressed; best practice gap                                    | Next review cycle (6 months)         |
| **Opportunity for Improvement** | Suggestion to enhance efficiency, effectiveness, or maturity beyond current requirements                                                                   | Considered at next management review |

### 9.2 Corrective Action Requirements

All non-conformities (major and minor) require:

1. Root cause analysis (methodology defined in GOV-013)
2. Corrective action plan with owner, timeline, and expected outcome
3. Implementation of corrective action within the specified timeline
4. Verification of implementation through follow-up audit
5. Effectiveness review to confirm the non-conformity does not recur
6. Documented evidence of all steps in the CAPA process

---

## 10. Reporting Structure

### 10.1 Audit Report Distribution

| Report Type                 | Recipients                           | Timing                                      |
| --------------------------- | ------------------------------------ | ------------------------------------------- |
| **Full audit report**       | CEO / Founder, CTO, all team members | Within 10 business days of audit completion |
| **Executive summary**       | CEO / Founder                        | Within 5 business days of audit completion  |
| **Non-conformity reports**  | Finding owner, CEO / DPO             | Within 3 business days of identification    |
| **Follow-up audit results** | CEO / DPO, original finding owner    | Within 5 business days of follow-up audit   |

### 10.2 Management Review Integration

Audit results are a mandatory input to the semi-annual management review (GOV-012). The audit report for management review shall include:

| Input                           | Description                                                                |
| ------------------------------- | -------------------------------------------------------------------------- |
| **Audit program status**        | Summary of audits conducted, planned vs. actual, and program effectiveness |
| **Non-conformities summary**    | Number and classification of findings, trend analysis                      |
| **Corrective action status**    | Status of open corrective actions, overdue items, closure rate             |
| **Observations and OFIs**       | Summary of observations and improvement opportunities                      |
| **Audit program effectiveness** | Assessment of whether the audit program is achieving its objectives        |
| **Resource adequacy**           | Assessment of auditor competence, time allocation, and tool effectiveness  |
| **Recommendations**             | Auditor recommendations for management consideration                       |

### 10.3 Escalation

| Condition                                                                       | Escalation Action                                                                    |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Critical finding** (imminent threat to data subjects or information security) | Immediate notification to CEO / Founder; emergency corrective action within 24 hours |
| **Major NC not resolved within 30 days**                                        | Escalation to management review; resource reallocation considered                    |
| **Pattern of recurring NCs**                                                    | Systemic root cause analysis; potential process redesign                             |
| **Auditor independence concern**                                                | Engagement of external auditor for affected area                                     |

---

## 11. Integration with Halogate Platform

### 11.1 Automated Compliance Checking

Halogate's privacy compliance platform provides automated capabilities that support and enhance the internal audit program:

| Platform Feature              | Audit Integration                                                                                                                            |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Mandatory Rules Checker**   | Automated pre-deployment checks validate that privacy-by-design rules are enforced; audit verifies the rules checker is active and effective |
| **Pre-Flight Audit Checker**  | Pre-release compliance validation ensures controls remain in place through development cycles; audit reviews checker results and exceptions  |
| **Compliance Scoring Engine** | Quantitative compliance measurement across 68+ frameworks provides continuous baseline data; auditors use scores as audit planning input     |
| **Control Drift Monitor**     | Autonomous agents detect when implemented controls deviate from documented state; audit reviews drift alerts and response timeliness         |
| **Risk Assessment Engine**    | Automated risk scoring identifies areas where risk levels have changed; audit plan updated based on risk engine output                       |
| **Audit Trail**               | Comprehensive logging of all platform operations provides evidence for audit fieldwork                                                       |
| **Evidence Chain**            | Cryptographically linked evidence records support audit evidence integrity                                                                   |

### 11.2 Leveraging Platform Data for Audits

The audit program shall leverage platform data as follows:

1. **Audit Planning:** Use compliance scores and risk assessment data to prioritize audit focus areas
2. **Evidence Collection:** Use audit trail and evidence chain data as primary evidence during fieldwork
3. **Continuous Monitoring:** Use control drift alerts and compliance score changes as triggers for focused audits
4. **Reporting:** Include platform compliance metrics in audit reports as quantitative evidence
5. **Follow-up:** Use platform monitoring to verify sustained corrective action effectiveness

---

## 12. Records Management

### 12.1 Audit Records

The following records shall be maintained as evidence of the internal audit program:

| Record                                        | Retention Period                 | Storage                                | Owner           |
| --------------------------------------------- | -------------------------------- | -------------------------------------- | --------------- |
| **Annual audit plan**                         | 7 years                          | Document management system             | CEO / DPO       |
| **Audit reports (full and summary)**          | 7 years                          | Document management system             | Audit team lead |
| **Working papers and evidence**               | 7 years                          | Document management system (encrypted) | Audit team lead |
| **Non-conformity reports**                    | 7 years                          | Non-conformity register                | CEO / DPO       |
| **Corrective action records**                 | 7 years                          | CAPA register                          | Action owner    |
| **Audit checklists (completed)**              | 7 years                          | Document management system             | Audit team lead |
| **Auditor competence records**                | Duration of engagement + 3 years | HR records                             | CEO / DPO       |
| **Audit program review records**              | 7 years                          | Document management system             | CEO / DPO       |
| **Management review inputs (audit sections)** | Per GOV-012 retention            | Document management system             | CEO / DPO       |

### 12.2 Records Integrity

- All audit records shall be protected against unauthorized modification
- Electronic records shall be backed up in accordance with the data backup policy
- Access to audit records shall be restricted to authorized personnel
- Audit evidence stored on the Halogate platform benefits from the platform's cryptographic evidence chain

---

## 13. Audit Program Monitoring and Review

### 13.1 Program Performance Indicators

The effectiveness of the audit program itself shall be monitored through:

| Indicator                           | Target                                                           | Measurement Frequency |
| ----------------------------------- | ---------------------------------------------------------------- | --------------------- |
| **Audit plan completion rate**      | 100% of planned audits conducted                                 | Annual                |
| **Audit schedule adherence**        | >90% of audits conducted within planned timeframe                | Per audit             |
| **NC closure rate (on time)**       | >90% of NCs closed within specified timelines                    | Quarterly             |
| **Recurring NC rate**               | <10% of NCs are recurrences of previously closed findings        | Annual                |
| **Audit program coverage**          | 100% of ISMS/PIMS scope covered per annual cycle                 | Annual                |
| **Corrective action effectiveness** | >85% of corrective actions verified as effective on first review | Annual                |
| **External audit alignment**        | Zero surprises at external certification audit                   | Per external audit    |

### 13.2 Program Review

The audit program shall be reviewed:

| Review Activity                         | Frequency                 | Responsible     | Output                                           |
| --------------------------------------- | ------------------------- | --------------- | ------------------------------------------------ |
| **Quarterly progress review**           | Quarterly                 | CEO / DPO       | Updated audit schedule, resource adjustments     |
| **Semi-annual management review input** | Semi-annually             | CEO / DPO       | Audit program effectiveness report (per GOV-012) |
| **Annual program review**               | Annually (December)       | CEO / DPO + CTO | Updated annual audit plan for the following year |
| **Post-external-audit review**          | After each external audit | CEO / DPO       | Lessons learned, program adjustments             |

---

## 14. Roles and Responsibilities

| Role                                            | Internal Audit Responsibilities                                                                                                                                                                                                                              |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **CEO / Founder (DPO) - Audit Program Manager** | Manages the overall audit program; develops annual audit plan; selects and assigns auditors; reviews all audit reports; presents audit results to management review; approves corrective action plans; engages external auditors; ensures auditor competence |
| **CEO / Founder (DPO) - Auditor Role**          | Audits technical controls, platform security, infrastructure, and CTO-owned processes; collects and evaluates evidence; documents findings                                                                                                                   |
| **CTO - Auditor Role**                          | Audits governance controls, privacy policies, DPO-managed processes, and management review effectiveness; provides technical expertise during audits                                                                                                         |
| **Engineer - Audit Support**                    | Provides evidence and access during audits; participates as auditee; supports evidence collection for technical controls; assists with corrective action implementation                                                                                      |
| **External Auditor**                            | Provides independent assurance for areas where internal independence cannot be achieved; conducts annual full audit when engaged; provides expert assessment of ISMS/PIMS maturity                                                                           |

Given the current team of three (3) persons, the CEO/DPO serves as the audit program manager while also functioning as an auditor for technical areas. As the team grows, the audit program manager role should be separated from the auditee population to strengthen independence.

---

## 15. Cross-References

| Document                              | Reference     | Relationship                                                                              |
| ------------------------------------- | ------------- | ----------------------------------------------------------------------------------------- |
| **PIMS Management Review Procedure**  | GOV-012       | Audit results are mandatory input to management review                                    |
| **Continual Improvement Program**     | GOV-013       | Audit findings feed the continual improvement register; non-conformity management process |
| **Policy Compliance Review Schedule** | GOV-028       | Audit program verifies policy compliance review effectiveness                             |
| **Internal Audit Execution SOP**      | AUDIT-SOP-009 | Detailed operational procedures for conducting audits                                     |
| **Privacy Objectives**                | GOV-011       | Audit verifies progress against privacy objectives                                        |
| **PIMS Scope and Establishment**      | GOV-007       | Defines the PIMS scope that bounds audit coverage                                         |
| **Risk Register**                     | Various       | Risk assessment outputs drive audit prioritization                                        |

---

## 16. CEO Approval

I, as CEO and Founder of Halogate, hereby approve this Internal Audit Program Charter and commit to:

1. Providing the authority and resources necessary for an effective internal audit program
2. Ensuring auditor independence is maintained through cross-auditing and external auditor engagement
3. Reviewing audit results at each semi-annual management review
4. Acting promptly on audit findings, particularly major non-conformities
5. Supporting a culture where audit findings are treated as improvement opportunities rather than blame assignments

**Signature:** Geoffrey Madu Jr.

**Name:** CEO / Founder, Halogate

**Title:** Chief Executive Officer and Data Protection Officer

**Date:** February 22, 2026

---

## 17. Document Control

| Version | Date              | Author              | Changes                                | Approved By   |
| ------- | ----------------- | ------------------- | -------------------------------------- | ------------- |
| 1.0     | February 22, 2026 | CEO / Founder (DPO) | Initial Internal Audit Program Charter | CEO / Founder |

---

_This document is controlled. The latest version is maintained in the Halogate document management system. Printed copies are uncontrolled._
