# Internal Audit Execution SOP

**Document ID:** AUDIT-SOP-009
**Version:** 1.0
**Last Updated:** February 22, 2026
**Owner:** CEO / Founder (DPO)
**Approver:** CEO / Founder
**Effective Date:** February 22, 2026
**Next Review Date:** August 22, 2026
**Classification:** Internal
**ISO 27001:2022 References:** Clause 9.2 (Internal audit)
**ISO 27701:2019 References:** Clause 5.7.2 (Internal audit)
**ISO 19011:2018 References:** Clauses 5, 6 (Managing an audit programme, Performing an audit)

---

## 1. Purpose

This Standard Operating Procedure establishes the step-by-step process for planning, executing, reporting, and following up on internal audits of the Information Security Management System (ISMS) and Privacy Information Management System (PIMS) at Halogate It operationalizes the Internal Audit Program Charter (GOV-044) and ensures consistent, repeatable, and effective audit execution.

---

## 2. Scope

This SOP applies to all internal audit activities conducted under the Internal Audit Program Charter (GOV-044), including:

- Full ISMS/PIMS annual audits
- Semi-annual surveillance audits
- Focused/thematic audits
- Follow-up audits for corrective action verification
- Pre-certification readiness assessments

---

## 3. Audit Lifecycle Overview

The internal audit follows a five-phase lifecycle:

| Phase                    | Activities                                                                | Duration (Full Audit)              | Duration (Focused Audit)          |
| ------------------------ | ------------------------------------------------------------------------- | ---------------------------------- | --------------------------------- |
| **Phase 1: Planning**    | Define objectives, scope, criteria; select audit team; create audit plan  | 1-2 weeks before audit             | 3-5 days before audit             |
| **Phase 2: Preparation** | Document review; prepare checklists; notify auditees; schedule interviews | 1 week before audit                | 2-3 days before audit             |
| **Phase 3: Fieldwork**   | Opening meeting; evidence collection; interviews; testing; working papers | 3-5 days                           | 0.5-1 day                         |
| **Phase 4: Reporting**   | Draft report; classify findings; closing meeting; finalize report         | 5-10 business days after fieldwork | 3-5 business days after fieldwork |
| **Phase 5: Follow-up**   | CAPA verification; effectiveness review; finding closure                  | Per corrective action timelines    | Per corrective action timelines   |

---

## 4. Phase 1: Planning

### 4.1 Define Audit Objectives

| Step | Action                                                                                          | Responsible                     | Output                      |
| ---- | ----------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------- |
| 1    | Review the annual audit plan (GOV-044) to identify the current audit scope                      | Audit Program Manager (CEO/DPO) | Confirmed audit scope       |
| 2    | Define specific audit objectives aligned with the audit program objectives                      | Audit Team Lead                 | Documented audit objectives |
| 3    | Identify applicable audit criteria (ISO clauses, policies, procedures, regulatory requirements) | Audit Team Lead                 | Audit criteria list         |
| 4    | Determine audit type (full, surveillance, focused, follow-up)                                   | Audit Program Manager           | Confirmed audit type        |

### 4.2 Define Audit Scope

For each audit, document the following:

| Scope Element            | Description                                                                 |
| ------------------------ | --------------------------------------------------------------------------- |
| **Organizational scope** | Departments, functions, and roles included                                  |
| **Physical scope**       | Locations, systems, and infrastructure covered                              |
| **Standard scope**       | ISO 27001 clauses (4-10), Annex A controls, ISO 27701 extensions applicable |
| **Process scope**        | Business processes and supporting procedures included                       |
| **Period scope**         | Time period under review                                                    |
| **Exclusions**           | Any areas excluded with documented justification                            |

### 4.3 Select Audit Team

| Step | Action                                                                                 | Responsible           |
| ---- | -------------------------------------------------------------------------------------- | --------------------- |
| 1    | Identify required auditor competencies based on audit scope                            | Audit Program Manager |
| 2    | Assign audit team members ensuring independence (auditors do not audit their own work) | Audit Program Manager |
| 3    | For areas where internal independence cannot be achieved, engage external auditor      | Audit Program Manager |
| 4    | Confirm auditor availability and resolve scheduling conflicts                          | Audit Program Manager |
| 5    | Designate audit team lead                                                              | Audit Program Manager |

**Independence Matrix (3-Person Team):**

| Audit Area                             | CEO/DPO Role | CTO Role | Engineer Role   |
| -------------------------------------- | ------------ | -------- | --------------- |
| Governance & privacy policies          | Auditee      | Auditor  | Support         |
| Technical controls & platform security | Auditor      | Auditee  | Support/Auditee |
| Operational procedures                 | Auditor      | Auditor  | Auditee         |
| Management review effectiveness        | Auditee      | Auditor  | Support         |
| Risk management                        | Auditee      | Auditor  | Support         |
| Infrastructure & deployment            | Auditor      | Auditee  | Auditee         |

### 4.4 Create Audit Plan

The audit plan shall document:

| Element                | Content                                                        |
| ---------------------- | -------------------------------------------------------------- |
| **Audit ID**           | Unique identifier (format: `AUD-YYYY-NNN`, e.g., AUD-2026-001) |
| **Audit type**         | Full / Surveillance / Focused / Follow-up                      |
| **Objectives**         | Specific objectives for this audit                             |
| **Scope**              | As defined in 4.2                                              |
| **Criteria**           | ISO clauses, policies, procedures, regulations                 |
| **Audit team**         | Named auditors and roles                                       |
| **Schedule**           | Date(s), time(s), and duration for each audit activity         |
| **Auditees**           | Named individuals and their areas of responsibility            |
| **Methodology**        | Evidence collection methods to be used                         |
| **Resources**          | Tools, systems access, and documentation needed                |
| **Communication plan** | How and when to communicate during the audit                   |
| **Confidentiality**    | Statement on handling of audit information                     |

---

## 5. Phase 2: Preparation

### 5.1 Document Review

| Step | Action                                                              | Responsible     | Timeline                |
| ---- | ------------------------------------------------------------------- | --------------- | ----------------------- |
| 1    | Review all policies and procedures within the audit scope           | Audit Team Lead | 1 week before fieldwork |
| 2    | Review previous audit reports and findings for the scope area       | Audit Team Lead | 1 week before fieldwork |
| 3    | Review the current risk register for risks relevant to the scope    | Audit Team Lead | 1 week before fieldwork |
| 4    | Review non-conformity register for open items in the scope area     | Audit Team Lead | 1 week before fieldwork |
| 5    | Review management review minutes for relevant decisions and actions | Audit Team Lead | 1 week before fieldwork |
| 6    | Review Halogate platform compliance scores and control drift alerts | Audit Team Lead | 1 week before fieldwork |
| 7    | Review incident reports and near-misses in the scope area           | Audit Team Lead | 1 week before fieldwork |
| 8    | Review corrective actions from previous audits for closure status   | Audit Team Lead | 1 week before fieldwork |

### 5.2 Prepare Audit Checklist

Prepare an audit checklist organized by ISO clause and control, including:

| Checklist Element                | Description                                                                             |
| -------------------------------- | --------------------------------------------------------------------------------------- |
| **ISO clause/control reference** | Specific clause or Annex A control number                                               |
| **Requirement description**      | What the standard requires                                                              |
| **Audit question(s)**            | Questions to ask auditees or evidence to request                                        |
| **Expected evidence**            | Types of evidence that would demonstrate conformity                                     |
| **Previous findings**            | Any prior findings related to this requirement                                          |
| **Risk rating**                  | Risk level assigned to this area in the risk register                                   |
| **Sampling approach**            | How evidence will be sampled (see Section 6.4)                                          |
| **Result**                       | To be completed during fieldwork (Conforming / Minor NC / Major NC / Observation / OFI) |
| **Evidence reference**           | To be completed during fieldwork (reference to evidence collected)                      |
| **Notes**                        | To be completed during fieldwork                                                        |

A template checklist is provided in Appendix A.

### 5.3 Notify Auditees

| Step | Action                                                                           | Responsible     | Timeline                                                                |
| ---- | -------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------- |
| 1    | Send formal audit notification to all auditees                                   | Audit Team Lead | Minimum 2 weeks before fieldwork (full audit) or 1 week (focused audit) |
| 2    | Include: audit plan, scope, schedule, expected evidence, and auditor assignments | Audit Team Lead | With notification                                                       |
| 3    | Request auditees prepare relevant documentation and evidence                     | Audit Team Lead | With notification                                                       |
| 4    | Confirm receipt and address any scheduling concerns                              | Audit Team Lead | Within 3 business days of notification                                  |

### 5.4 Schedule Interviews

| Step | Action                                                           | Responsible     |
| ---- | ---------------------------------------------------------------- | --------------- |
| 1    | Identify individuals to interview based on audit scope and roles | Audit Team Lead |
| 2    | Schedule interviews allowing 30-60 minutes per session           | Audit Team Lead |
| 3    | Prepare interview guides with key questions for each interviewee | Audit Team      |
| 4    | Confirm interview schedule with all participants                 | Audit Team Lead |

---

## 6. Phase 3: Fieldwork

### 6.1 Opening Meeting

Conduct an opening meeting at the start of fieldwork with the following agenda:

| Agenda Item                                                   | Duration | Presenter       |
| ------------------------------------------------------------- | -------- | --------------- |
| 1. Welcome and introductions                                  | 5 min    | Audit Team Lead |
| 2. Confirm audit objectives, scope, and criteria              | 5 min    | Audit Team Lead |
| 3. Confirm audit schedule and logistics                       | 5 min    | Audit Team Lead |
| 4. Explain audit methodology and evidence collection approach | 5 min    | Audit Team Lead |
| 5. Explain non-conformity classification criteria             | 5 min    | Audit Team Lead |
| 6. Confirm communication channels during the audit            | 5 min    | Audit Team Lead |
| 7. Confirm confidentiality requirements                       | 2 min    | Audit Team Lead |
| 8. Address auditee questions and concerns                     | 10 min   | All             |
| 9. Confirm closing meeting date and time                      | 3 min    | Audit Team Lead |

### 6.2 Evidence Collection Methods

| Method                   | Description                                                                      | When to Use                                             |
| ------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **Document review**      | Examination of policies, procedures, records, logs, and reports                  | All audits; primary evidence source                     |
| **Interviews**           | Structured conversations with personnel responsible for processes                | All audits; to assess understanding and implementation  |
| **Observation**          | Direct observation of processes, systems, and working practices                  | When practical demonstration is needed                  |
| **Technical testing**    | Hands-on testing of technical controls (access controls, encryption, logging)    | Technical control audits; verify control effectiveness  |
| **Platform data review** | Review of Halogate platform compliance scores, audit trails, and monitoring data | All audits; continuous monitoring evidence              |
| **Sampling**             | Selection of representative items from a population for detailed review          | When reviewing large volumes of records or transactions |

### 6.3 Evidence Standards

Audit evidence must be:

| Standard        | Description                                                                          |
| --------------- | ------------------------------------------------------------------------------------ |
| **Sufficient**  | Enough evidence to support the audit finding; quantity appropriate to the risk level |
| **Appropriate** | Relevant to the audit criteria and reliable (from trustworthy sources)               |
| **Objective**   | Based on verifiable facts, not opinions or assumptions                               |
| **Documented**  | Recorded in working papers with clear references to source documents                 |
| **Traceable**   | Can be traced back to the original source for verification                           |

**Evidence Hierarchy (Strongest to Weakest):**

| Rank | Evidence Type             | Example                                                                 |
| ---- | ------------------------- | ----------------------------------------------------------------------- |
| 1    | System-generated records  | Audit logs, platform compliance scores, automated alerts                |
| 2    | Original documents        | Signed policies, approved change requests, contracts                    |
| 3    | Third-party confirmations | External audit reports, certification certificates, vendor attestations |
| 4    | Re-performance            | Auditor independently tests a control and observes the result           |
| 5    | Corroborated statements   | Interview responses confirmed by documentation or other interviews      |
| 6    | Uncorroborated statements | Single interview response without supporting evidence                   |

### 6.4 Sampling Methodology

For a small organization like Halogate (3-person team), sampling is adapted as follows:

| Population Size | Sampling Approach                              | Sample Size                                   |
| --------------- | ---------------------------------------------- | --------------------------------------------- |
| **1-5 items**   | 100% examination                               | All items                                     |
| **6-15 items**  | Judgmental sampling focused on high-risk items | 50-80% of items                               |
| **16-50 items** | Risk-based sampling                            | Minimum 10 items or 25%, whichever is greater |
| **51+ items**   | Statistical or systematic sampling             | Per ISO 19011 guidance, minimum 15-25 items   |

**Risk-Based Sampling Adjustments:**

| Risk Factor                          | Adjustment                                                  |
| ------------------------------------ | ----------------------------------------------------------- |
| High-risk process or control         | Increase sample size by 50%                                 |
| Previous non-conformity in this area | Include all items from the NC period                        |
| New or changed process               | Increase sample size; include items before and after change |
| Automated control                    | Smaller sample acceptable; verify automation logic          |

### 6.5 Working Papers

All audit evidence and analysis shall be documented in working papers containing:

| Element                     | Description                                                              |
| --------------------------- | ------------------------------------------------------------------------ |
| **Audit ID**                | Reference to the audit plan                                              |
| **Working paper reference** | Unique identifier (format: `WP-AUD-YYYY-NNN-PP`, where PP = page number) |
| **Date**                    | Date the evidence was collected                                          |
| **Auditor**                 | Name of the auditor who collected the evidence                           |
| **ISO clause/control**      | Reference to the requirement being assessed                              |
| **Evidence description**    | Description of what was examined, observed, or tested                    |
| **Evidence source**         | Where the evidence came from (system, document, interview, etc.)         |
| **Analysis**                | Auditor's assessment of the evidence against the criteria                |
| **Conclusion**              | Conforming / Non-conforming / Observation                                |
| **Cross-references**        | Links to related working papers or findings                              |

### 6.6 Non-Conformity Classification

During fieldwork, potential non-conformities are identified and classified:

| Classification                        | Criteria                                                                                                                                                                               | Examples                                                                                                       |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Major Non-Conformity**              | Total absence or complete failure of a required control; systematic non-implementation of a standard requirement; direct, imminent risk to information security or data subject rights | No access control policy exists; encryption is not implemented where required; no incident response process    |
| **Minor Non-Conformity**              | Partial implementation of a required control; isolated instance of non-compliance; weakness that does not directly create an imminent security or privacy risk                         | Policy exists but is outdated; single access review was missed; training record incomplete for one person      |
| **Observation**                       | Area where improvement would strengthen the management system; potential risk if not addressed over time; deviation from best practice without violating a requirement                 | Documentation could be more detailed; process could be more efficient; monitoring frequency could be increased |
| **Opportunity for Improvement (OFI)** | Suggestion to enhance maturity, efficiency, or effectiveness; not a gap against requirements but a value-adding recommendation                                                         | Automate a manual process; adopt an industry best practice; enhance a metric                                   |

### 6.7 Communication During Fieldwork

| Communication Type                   | Timing                                           | From            | To                              |
| ------------------------------------ | ------------------------------------------------ | --------------- | ------------------------------- |
| **Daily progress update**            | End of each fieldwork day (for multi-day audits) | Audit Team Lead | Auditees, Audit Program Manager |
| **Preliminary finding notification** | Upon identification of potential major NC        | Audit Team Lead | Auditee, Audit Program Manager  |
| **Evidence request**                 | As needed during fieldwork                       | Audit Team      | Auditees                        |
| **Clarification request**            | As needed during fieldwork                       | Audit Team      | Auditees                        |
| **Schedule change**                  | As needed                                        | Audit Team Lead | All participants                |

---

## 7. Phase 4: Reporting

### 7.1 Audit Report Structure

The internal audit report shall follow this structure:

| Section                               | Content                                                                                                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1. Executive Summary**              | High-level overview of audit results; overall conclusion on ISMS/PIMS conformity and effectiveness; number of findings by classification                                       |
| **2. Audit Details**                  | Audit ID, type, dates, team, scope, criteria, and methodology                                                                                                                  |
| **3. Scope and Methodology**          | Detailed description of what was audited, how evidence was collected, and sampling approach used                                                                               |
| **4. Findings Summary**               | Table summarizing all findings with classification, ISO reference, and owner                                                                                                   |
| **5. Non-Conformities**               | Detailed description of each NC including: evidence, ISO clause reference, classification, impact, root cause analysis requirement, and recommended corrective action timeline |
| **6. Observations**                   | Detailed description of each observation with recommendation                                                                                                                   |
| **7. Opportunities for Improvement**  | List of OFIs for management consideration                                                                                                                                      |
| **8. Positive Findings**              | Areas of notable good practice and strong conformity                                                                                                                           |
| **9. Corrective Action Requirements** | Summary of required corrective actions with owners and deadlines                                                                                                               |
| **10. Conclusion**                    | Overall assessment of ISMS/PIMS conformity and effectiveness; readiness assessment for certification (if applicable)                                                           |
| **Appendix A**                        | Audit plan                                                                                                                                                                     |
| **Appendix B**                        | Attendance records                                                                                                                                                             |
| **Appendix C**                        | Evidence index                                                                                                                                                                 |
| **Appendix D**                        | Corrective action request forms (one per NC)                                                                                                                                   |

### 7.2 Findings Grading Matrix

| Severity                          | Likelihood of Recurrence | Classification                     |
| --------------------------------- | ------------------------ | ---------------------------------- |
| High impact + Likely to recur     | Systemic root cause      | **Major NC**                       |
| High impact + Unlikely to recur   | Isolated incident        | **Minor NC** (elevated monitoring) |
| Low impact + Likely to recur      | Process weakness         | **Minor NC**                       |
| Low impact + Unlikely to recur    | One-time lapse           | **Observation**                    |
| No impact + Improvement potential | Enhancement opportunity  | **OFI**                            |

### 7.3 Root Cause Analysis Requirements

All non-conformities require root cause analysis (RCA):

| NC Classification | RCA Requirement                   | Methodology                                                  | Timeline                                  |
| ----------------- | --------------------------------- | ------------------------------------------------------------ | ----------------------------------------- |
| **Major NC**      | Mandatory formal RCA              | 5 Whys, Fishbone diagram, or equivalent; documented analysis | Within 10 business days of finding report |
| **Minor NC**      | Mandatory RCA (may be simplified) | 5 Whys or equivalent; documented analysis                    | Within 15 business days of finding report |
| **Observation**   | RCA recommended but not mandatory | Brief analysis of contributing factors                       | At next management review                 |

### 7.4 Corrective Action Timelines

| Finding Classification | Corrective Action Plan Due      | Implementation Deadline      | Verification Audit                                          |
| ---------------------- | ------------------------------- | ---------------------------- | ----------------------------------------------------------- |
| **Major NC**           | 10 business days                | 30 calendar days             | Within 15 days of implementation                            |
| **Minor NC**           | 15 business days                | 90 calendar days             | At next scheduled audit or within 30 days of implementation |
| **Observation**        | Next management review          | Next review cycle (6 months) | At next scheduled audit                                     |
| **OFI**                | Considered at management review | As approved by management    | At next annual audit                                        |

### 7.5 Closing Meeting

Conduct a closing meeting at the end of fieldwork with the following agenda:

| Agenda Item                                                     | Duration | Presenter       |
| --------------------------------------------------------------- | -------- | --------------- |
| 1. Thank auditees for cooperation                               | 2 min    | Audit Team Lead |
| 2. Restate audit objectives and scope                           | 3 min    | Audit Team Lead |
| 3. Present audit methodology used                               | 3 min    | Audit Team Lead |
| 4. Present preliminary findings (NCs, observations, OFIs)       | 15 min   | Audit Team Lead |
| 5. Discuss each finding; confirm factual accuracy with auditees | 15 min   | All             |
| 6. Explain corrective action requirements and timelines         | 5 min    | Audit Team Lead |
| 7. Explain report timeline and distribution                     | 3 min    | Audit Team Lead |
| 8. Highlight positive findings and areas of good practice       | 5 min    | Audit Team Lead |
| 9. Address auditee questions and comments                       | 10 min   | All             |
| 10. Confirm follow-up audit scheduling process                  | 2 min    | Audit Team Lead |

---

## 8. Phase 5: Follow-up

### 8.1 Corrective Action Process (CAPA)

| Step | Action                                                           | Responsible                     | Timeline                             |
| ---- | ---------------------------------------------------------------- | ------------------------------- | ------------------------------------ |
| 1    | Receive non-conformity report and corrective action request form | Finding Owner                   | Upon report issuance                 |
| 2    | Conduct root cause analysis per RCA requirements (Section 7.3)   | Finding Owner                   | Per RCA timeline                     |
| 3    | Develop corrective action plan addressing root cause             | Finding Owner                   | Per corrective action plan due date  |
| 4    | Submit corrective action plan for review                         | Finding Owner                   | Per corrective action plan due date  |
| 5    | Review and approve corrective action plan                        | Audit Program Manager (CEO/DPO) | Within 5 business days of submission |
| 6    | Implement corrective action                                      | Finding Owner                   | Per implementation deadline          |
| 7    | Document evidence of implementation                              | Finding Owner                   | Upon completion                      |
| 8    | Submit evidence of implementation for verification               | Finding Owner                   | Within 5 business days of completion |
| 9    | Conduct verification audit to confirm implementation             | Audit Team Lead                 | Per verification audit timeline      |
| 10   | Assess effectiveness of corrective action                        | Audit Team Lead                 | 30-90 days after implementation      |
| 11   | Close or re-open finding based on effectiveness assessment       | Audit Program Manager           | Upon effectiveness review            |

### 8.2 Effectiveness Review

| Criterion                       | Assessment Method                                         | Acceptable Result                                                |
| ------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------- |
| **Implementation completeness** | Evidence review and re-testing                            | All planned actions completed and documented                     |
| **Root cause addressed**        | Verify the root cause is eliminated, not just the symptom | Root cause no longer present or risk reduced to acceptable level |
| **Recurrence prevention**       | Monitor for recurrence over 30-90 day period              | No recurrence of the same or similar non-conformity              |
| **No adverse effects**          | Assess whether the corrective action introduced new risks | No new risks or non-conformities created                         |
| **Documentation updated**       | Verify policies, procedures, and records are updated      | All affected documentation current                               |

### 8.3 Finding Closure Criteria

A finding may be closed when ALL of the following conditions are met:

1. Root cause analysis is completed and documented
2. Corrective action plan has been approved
3. Corrective action has been implemented with documented evidence
4. Verification audit confirms implementation is complete and appropriate
5. Effectiveness review confirms the non-conformity has not recurred (minimum 30 days for major NC)
6. All related documentation has been updated
7. Audit Program Manager (CEO/DPO) approves closure

---

## 9. Integration with Halogate Platform

### 9.1 Using the Internal Audit Management Module

The Halogate platform provides an integrated audit management module that supports the audit lifecycle:

| Platform Feature                 | Audit Phase | How to Use                                                                            |
| -------------------------------- | ----------- | ------------------------------------------------------------------------------------- |
| **Compliance Scoring Dashboard** | Planning    | Review current compliance scores by framework to identify areas requiring audit focus |
| **Control Library**              | Preparation | Use the 2,016-control library to generate audit checklists mapped to ISO clauses      |
| **Evidence Chain**               | Fieldwork   | Link audit evidence to specific controls; maintain cryptographic evidence integrity   |
| **Audit Trail**                  | Fieldwork   | Review system-generated audit logs as primary evidence for technical controls         |
| **Control Drift Monitor**        | Fieldwork   | Check drift alerts to identify controls that may have deviated from documented state  |
| **Risk Assessment Engine**       | Planning    | Use automated risk scoring to prioritize audit sampling                               |
| **Compliance Reports**           | Reporting   | Generate compliance reports as supporting data for audit findings                     |
| **CAPA Tracker**                 | Follow-up   | Track corrective actions, deadlines, and evidence of implementation                   |

### 9.2 Evidence Chain Integrity

When collecting evidence through the Halogate platform:

1. Evidence records are automatically timestamped and cryptographically linked
2. Auditors shall reference evidence chain IDs in working papers
3. Platform-generated evidence has higher reliability than manual records
4. Control drift alerts serve as continuous monitoring evidence between audits
5. Compliance score history provides trend data for management review reporting

---

## 10. Escalation Procedures for Critical Findings

### 10.1 Escalation Criteria

| Condition                                               | Escalation Level | Action Required                                                                         |
| ------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------- |
| **Imminent threat to data subject rights**              | Immediate        | Pause audit activity; notify CEO/DPO immediately; invoke incident response if warranted |
| **Active security breach discovered**                   | Immediate        | Invoke Incident Response Plan (GOV-026); audit continues after incident resolution      |
| **Regulatory non-compliance with legal exposure**       | Within 4 hours   | Notify CEO/DPO; assess regulatory notification requirements; engage legal counsel       |
| **Systematic control failure affecting multiple areas** | Within 24 hours  | Notify CEO/DPO; expand audit scope if needed; assess impact across ISMS/PIMS            |
| **Evidence of intentional policy violation**            | Within 24 hours  | Notify CEO/DPO; preserve evidence; invoke disciplinary process if warranted             |
| **Auditee non-cooperation**                             | Within 24 hours  | Notify Audit Program Manager; document non-cooperation; CEO intervention                |

### 10.2 Escalation Process

| Step | Action                                                                                     | Responsible     |
| ---- | ------------------------------------------------------------------------------------------ | --------------- |
| 1    | Document the critical finding with all available evidence                                  | Auditor         |
| 2    | Notify the Audit Team Lead immediately                                                     | Auditor         |
| 3    | Audit Team Lead assesses the escalation criteria and determines escalation level           | Audit Team Lead |
| 4    | Notify the CEO/DPO per the escalation timeline                                             | Audit Team Lead |
| 5    | CEO/DPO determines appropriate response (incident response, legal counsel, expanded audit) | CEO/DPO         |
| 6    | Document escalation and response in the audit working papers                               | Audit Team Lead |
| 7    | Continue or suspend audit activities as directed by CEO/DPO                                | Audit Team      |

---

## 11. Roles and Responsibilities

| Role                                | Phase 1: Planning           | Phase 2: Preparation                   | Phase 3: Fieldwork                            | Phase 4: Reporting                   | Phase 5: Follow-up                       |
| ----------------------------------- | --------------------------- | -------------------------------------- | --------------------------------------------- | ------------------------------------ | ---------------------------------------- |
| **Audit Program Manager (CEO/DPO)** | Approves plan; assigns team | Reviews preparation                    | Oversees execution                            | Approves report                      | Approves CAPA; approves closure          |
| **Audit Team Lead**                 | Develops plan               | Prepares checklists; notifies auditees | Leads fieldwork; documents findings           | Drafts report; leads closing meeting | Conducts verification audit              |
| **Auditor(s)**                      | Supports planning           | Reviews documents                      | Collects evidence; conducts interviews        | Contributes to findings              | Supports verification                    |
| **Auditee(s)**                      | Reviews scope               | Prepares evidence                      | Provides evidence; participates in interviews | Reviews findings for accuracy        | Implements corrective actions            |
| **External Auditor (when engaged)** | Confirms scope and approach | Reviews documentation                  | Conducts independent fieldwork                | Provides independent findings        | Verifies corrective actions (if engaged) |

---

## 12. Records Retention

All records generated under this SOP are retained for 7 years in accordance with GOV-044. Records include:

| Record                          | Format          | Storage                                |
| ------------------------------- | --------------- | -------------------------------------- |
| Audit plans                     | PDF/Markdown    | Document management system             |
| Audit checklists (completed)    | PDF/Spreadsheet | Document management system             |
| Working papers                  | PDF/Spreadsheet | Document management system (encrypted) |
| Interview notes                 | PDF             | Document management system (encrypted) |
| Audit reports                   | PDF/Markdown    | Document management system             |
| Non-conformity reports          | PDF             | Non-conformity register                |
| Corrective action request forms | PDF             | CAPA register                          |
| Effectiveness review records    | PDF             | CAPA register                          |
| Opening/closing meeting minutes | PDF             | Document management system             |
| Evidence index                  | Spreadsheet     | Document management system             |

---

## 13. CEO Approval

I, as CEO and Founder of Halogate, hereby approve this Internal Audit Execution SOP and commit to ensuring that all internal audits are conducted in accordance with this procedure.

**Signature:** Geoffrey Madu Jr.

**Name:** CEO / Founder, Halogate

**Title:** Chief Executive Officer and Data Protection Officer

**Date:** February 22, 2026

---

## 14. Document Control

| Version | Date              | Author            | Changes                              | Approved By       |
| ------- | ----------------- | ----------------- | ------------------------------------ | ----------------- |
| 1.0     | February 22, 2026 | Geoffrey Madu Jr. | Initial Internal Audit Execution SOP | Geoffrey Madu Jr. |

---

## Appendix A: Audit Checklist Template

```
HALOGATE, INC. - INTERNAL AUDIT CHECKLIST
==========================================

Audit ID: [AUD-YYYY-NNN]
Audit Type: [Full / Surveillance / Focused / Follow-up]
Auditor: [Name]
Date: [Date]
Scope: [Description]

ISO CLAUSE / CONTROL ASSESSMENT
--------------------------------

| # | ISO Clause/Control | Requirement | Audit Question | Expected Evidence | Result | Evidence Ref | Notes |
|---|---|---|---|---|---|---|---|
| 1 | 4.1 Understanding the organization and its context | Determine external and internal issues relevant to ISMS/PIMS purpose | How does Halogate identify and monitor internal/external issues affecting the ISMS/PIMS? | Context analysis document, management review minutes | [C/NC/OBS/OFI] | [Ref] | [Notes] |
| 2 | 4.2 Understanding the needs and expectations of interested parties | Determine interested parties and their requirements | Who are the interested parties and what are their ISMS/PIMS requirements? | Interested parties register, requirements analysis | [C/NC/OBS/OFI] | [Ref] | [Notes] |
| 3 | 4.3 Determining the scope of the ISMS | Define ISMS scope considering context and interested parties | Is the ISMS scope documented and appropriate? | ISMS/PIMS scope document (GOV-007) | [C/NC/OBS/OFI] | [Ref] | [Notes] |
| ... | ... | ... | ... | ... | ... | ... | ... |

ANNEX A CONTROLS ASSESSMENT
----------------------------

| # | Control | Control Description | Implementation Status | Evidence | Result | Evidence Ref | Notes |
|---|---|---|---|---|---|---|---|
| A.5.1 | Policies for information security | Management direction for information security | [Implemented/Partial/Not Implemented] | [Evidence] | [C/NC/OBS/OFI] | [Ref] | [Notes] |
| A.5.2 | Information security roles and responsibilities | Defined and allocated | [Implemented/Partial/Not Implemented] | [Evidence] | [C/NC/OBS/OFI] | [Ref] | [Notes] |
| ... | ... | ... | ... | ... | ... | ... | ... |

SUMMARY
-------
Total items assessed: [N]
Conforming: [N]
Major NC: [N]
Minor NC: [N]
Observations: [N]
OFIs: [N]

Auditor Signature: _________________________
Date: _________________________
```

---

## Appendix B: Finding Report Template

```
HALOGATE, INC. - AUDIT FINDING REPORT
======================================

Finding ID: [NCR-AUD-YYYY-NNN-FF]
Audit ID: [AUD-YYYY-NNN]
Date Identified: [Date]
Auditor: [Name]

FINDING DETAILS
---------------

Classification: [ ] Major NC  [ ] Minor NC  [ ] Observation  [ ] OFI

ISO Clause/Control Reference: [e.g., A.8.5 Secure authentication]

Requirement: [State the requirement from the standard, policy, or procedure]

Finding Description:
[Detailed description of the non-conformity, observation, or OFI. Include
specific evidence references and factual statements.]

Evidence:
[List evidence examined that supports the finding]
1. [Evidence item 1 with reference]
2. [Evidence item 2 with reference]
3. [Evidence item 3 with reference]

Impact Assessment:
[Describe the actual or potential impact on information security, privacy,
data subjects, or business operations]

AUDITEE ACKNOWLEDGMENT
----------------------
I acknowledge the accuracy of this finding.

Name: _________________________
Signature: _________________________
Date: _________________________

CORRECTIVE ACTION REQUIREMENTS
-------------------------------
Root cause analysis due by: [Date]
Corrective action plan due by: [Date]
Implementation deadline: [Date]
Verification audit: [Date]

Finding reported by: _________________________
Date: _________________________
```

---

## Appendix C: Corrective Action Request Form

```
HALOGATE, INC. - CORRECTIVE ACTION REQUEST (CAR)
=================================================

CAR ID: [CAR-AUD-YYYY-NNN-FF]
Related Finding ID: [NCR-AUD-YYYY-NNN-FF]
Audit ID: [AUD-YYYY-NNN]
Date Issued: [Date]
Finding Owner: [Name]

SECTION 1: FINDING SUMMARY (Completed by Auditor)
--------------------------------------------------
Classification: [Major NC / Minor NC]
ISO Clause/Control: [Reference]
Finding Description: [Brief summary from Finding Report]
Corrective Action Plan Due: [Date]
Implementation Deadline: [Date]

SECTION 2: ROOT CAUSE ANALYSIS (Completed by Finding Owner)
------------------------------------------------------------
Methodology Used: [ ] 5 Whys  [ ] Fishbone Diagram  [ ] Other: ___________

Root Cause Analysis:
[Document the root cause analysis process and conclusion]

Why 1: _________________________
Why 2: _________________________
Why 3: _________________________
Why 4: _________________________
Why 5: _________________________

Root Cause Statement:
[Clear statement of the identified root cause]

Completed by: _________________________
Date: _________________________

SECTION 3: CORRECTIVE ACTION PLAN (Completed by Finding Owner)
--------------------------------------------------------------

| # | Action | Responsible | Target Date | Resources Required |
|---|---|---|---|---|
| 1 | [Action description] | [Name] | [Date] | [Resources] |
| 2 | [Action description] | [Name] | [Date] | [Resources] |
| 3 | [Action description] | [Name] | [Date] | [Resources] |

How will this prevent recurrence?
[Explain how the corrective actions address the root cause]

Submitted by: _________________________
Date: _________________________

SECTION 4: PLAN APPROVAL (Completed by Audit Program Manager)
--------------------------------------------------------------
[ ] Approved  [ ] Approved with modifications  [ ] Returned for revision

Comments:
[Any modifications or comments]

Approved by: _________________________
Date: _________________________

SECTION 5: IMPLEMENTATION EVIDENCE (Completed by Finding Owner)
---------------------------------------------------------------
Implementation Date: [Date]

Evidence of Implementation:
1. [Evidence item 1 with reference]
2. [Evidence item 2 with reference]
3. [Evidence item 3 with reference]

Submitted by: _________________________
Date: _________________________

SECTION 6: VERIFICATION (Completed by Auditor)
-----------------------------------------------
Verification Date: [Date]
Verification Method: [Evidence review / Re-test / Interview / Observation]

Implementation Verified: [ ] Yes  [ ] No  [ ] Partial

Comments:
[Auditor assessment of implementation completeness]

Verified by: _________________________
Date: _________________________

SECTION 7: EFFECTIVENESS REVIEW (Completed by Auditor)
------------------------------------------------------
Effectiveness Review Date: [Date]
Review Period: [Start Date] to [End Date]

Effectiveness Criteria Met:
[ ] Non-conformity has not recurred
[ ] Root cause has been eliminated
[ ] No adverse effects from corrective action
[ ] Documentation updated

Effective: [ ] Yes  [ ] No

If not effective, describe:
[Explanation and required further action]

Reviewed by: _________________________
Date: _________________________

SECTION 8: CLOSURE (Completed by Audit Program Manager)
--------------------------------------------------------
[ ] Finding CLOSED  [ ] Finding REOPENED (new CAR required)

Closure Date: [Date]
Closed by: _________________________

Comments:
[Final comments on finding resolution]
```

---

## Related Documents

| Document                              | Reference | Relationship                                            |
| ------------------------------------- | --------- | ------------------------------------------------------- |
| **Internal Audit Program Charter**    | GOV-044   | Establishes the audit program authority and framework   |
| **PIMS Management Review Procedure**  | GOV-012   | Receives audit results as mandatory input               |
| **Continual Improvement Program**     | GOV-013   | Receives non-conformities and improvement opportunities |
| **Policy Compliance Review Schedule** | GOV-028   | Complementary compliance verification process           |
| **Post-Incident Review Process**      | GOV-026   | Incident-driven audit triggers                          |

---

_This document is controlled. The latest version is maintained in the Halogate document management system. Printed copies are uncontrolled._
