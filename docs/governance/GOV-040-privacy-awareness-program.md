# GOV-040: Privacy Awareness Program

| Field                        | Value               |
| ---------------------------- | ------------------- |
| **Document ID**              | GOV-040             |
| **Version**                  | 1.0                 |
| **Classification**           | Internal            |
| **Owner**                    | CEO / Founder (DPO) |
| **Approver**                 | CEO / Founder       |
| **Effective Date**           | February 6, 2026    |
| **Next Review Date**         | February 6, 2027    |
| **ISO 27701:2019 Reference** | 5.5.3 - Awareness   |

---

## 1. Purpose

This document establishes the Privacy Awareness Program for Halogate, separate from and complementary to the general Security Awareness Training Program (GOV-037). While GOV-037 covers information security broadly, this program focuses specifically on privacy obligations, data protection principles, and the organization's responsibilities as both a data controller and data processor in the blockchain compliance space.

## 2. Scope

This program applies to:

- All Halogate personnel (currently 3 team members)
- Contractors and temporary workers who may access PII
- Future hires from their first day of employment
- Reseller partners with access to customer PII through partner portal systems

## 3. Program Objectives

| Objective                                                                                | Measurable Outcome                                                 |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| All personnel understand Halogate's privacy policies                                     | 100% policy acknowledgment rate                                    |
| All personnel can identify PII in their daily work                                       | Correct PII identification in assessment scenarios (>80% accuracy) |
| All personnel know their obligations under GDPR and other applicable privacy regulations | Assessment pass rate >80% on privacy knowledge quiz                |
| All personnel can recognize and report potential privacy breaches                        | 100% of personnel can describe the breach reporting process        |
| All personnel understand blockchain-specific privacy challenges                          | Assessment pass rate >80% on blockchain privacy scenarios          |
| Privacy awareness is maintained as regulations evolve                                    | 100% completion of quarterly privacy updates                       |

## 4. Distinction from Security Awareness Program

| Aspect            | Security Awareness (GOV-037)                         | Privacy Awareness (GOV-040)                                          |
| ----------------- | ---------------------------------------------------- | -------------------------------------------------------------------- |
| Primary focus     | Protecting information assets from threats           | Protecting individuals' rights regarding their personal data         |
| Key standards     | ISO 27001, NIST CSF, SOC 2                           | ISO 27701, GDPR, ePrivacy Directive                                  |
| Core topics       | Phishing, malware, access control, incident response | Data subject rights, lawful processing, consent, breach notification |
| Perspective       | Organizational defense                               | Individual rights protection                                         |
| Threat model      | External attackers, insider threats                  | Unauthorized processing, purpose creep, excessive collection         |
| Compliance driver | Information security management                      | Privacy information management                                       |

## 5. Privacy Awareness Content Areas

### 5.1 GDPR Principles

| Principle                          | Key Learning Points                                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Lawfulness, Fairness, Transparency | All processing must have a legal basis; individuals must be informed about processing                      |
| Purpose Limitation                 | Data collected for specified purposes must not be processed for incompatible purposes                      |
| Data Minimization                  | Only collect and process data that is adequate, relevant, and necessary                                    |
| Accuracy                           | Personal data must be kept accurate and up to date; inaccurate data must be corrected or deleted           |
| Storage Limitation                 | Personal data must not be kept longer than necessary for its purpose; retention schedules must be followed |
| Integrity and Confidentiality      | Appropriate security measures must protect personal data; security and privacy work together               |
| Accountability                     | The organization must demonstrate compliance; documentation and evidence are essential                     |

### 5.2 Data Subject Rights

| Right                                                 | What Personnel Must Know                                                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Right of Access (Art. 15)                             | Individuals can request a copy of their personal data; 30-day response deadline; how to route DSARs through the platform |
| Right to Rectification (Art. 16)                      | Individuals can request correction of inaccurate data; process for updating records                                      |
| Right to Erasure (Art. 17)                            | "Right to be forgotten"; conditions when it applies and exceptions; crypto-shredding as Halogate's mechanism             |
| Right to Restriction (Art. 18)                        | Individuals can request processing be limited; how to apply restrictions in the platform                                 |
| Right to Data Portability (Art. 20)                   | Individuals can receive their data in a machine-readable format; how Halogate facilitates exports                        |
| Right to Object (Art. 21)                             | Individuals can object to processing based on legitimate interests; escalation to DPO                                    |
| Rights Related to Automated Decision-Making (Art. 22) | Right not to be subject to solely automated decisions with legal effects; relevance to AI-powered compliance features    |

### 5.3 Lawful Processing

| Legal Basis          | When Halogate Uses It                                                            |
| -------------------- | -------------------------------------------------------------------------------- |
| Consent              | Marketing communications, optional analytics, cookie consent                     |
| Contract Performance | Providing the compliance platform service to customers                           |
| Legal Obligation     | Regulatory reporting, tax records, employment records                            |
| Legitimate Interests | Security monitoring, fraud prevention, service improvement (with balancing test) |

### 5.4 Consent Management

- What constitutes valid consent (freely given, specific, informed, unambiguous)
- How Halogate's consent management module captures and records consent
- Withdrawal of consent process and its implications
- Special category data and explicit consent requirements
- Record-keeping requirements for consent evidence

### 5.5 Breach Reporting Obligations

| Obligation                | Detail Personnel Must Know                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Internal reporting        | Report any suspected privacy breach immediately to CEO/DPO; do not attempt to investigate or remediate alone |
| 72-hour notification      | Supervisory authority must be notified within 72 hours of becoming aware of a breach involving personal data |
| Data subject notification | Required when breach is likely to result in high risk to individuals' rights and freedoms                    |
| Documentation             | All breaches must be documented, whether or not notification is required                                     |
| Breach Sentinel           | How the automated breach detection system works and what alerts to watch for                                 |

### 5.6 Cross-Border Data Transfers

- What constitutes an international transfer
- Adequacy decisions and their significance
- Standard Contractual Clauses (SCCs) and when they apply
- Transfer Impact Assessments (TIAs)
- Relevance to blockchain data that may be replicated across geographic nodes

### 5.7 Data Minimization and Purpose Limitation in Practice

- Collecting only what is necessary for the specified purpose
- Not repurposing collected data without additional legal basis
- Regular review of data held and deletion of unnecessary data
- Application to logging and monitoring (avoiding excessive PII in logs)
- PII masking in audit trails and system logs

### 5.8 Privacy by Design and Default

- Considering privacy at the design stage of any new feature or process
- Default settings should be the most privacy-protective
- Privacy-enhancing technologies used by Halogate (encryption, pseudonymization, crypto-shredding)
- How to raise privacy concerns during development and feature planning

### 5.9 Blockchain-Specific Privacy Challenges

| Challenge                         | Halogate's Approach                                                                 | What Personnel Must Understand                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Immutability vs. Right to Erasure | Crypto-shredding (destroying encryption keys renders data irrecoverable)            | Why traditional deletion doesn't work on blockchain; how crypto-shredding satisfies GDPR |
| On-Chain PII                      | Avoid storing PII directly on-chain; use off-chain storage with on-chain references | What data can and cannot be placed on blockchain                                         |
| Pseudonymization on Blockchain    | Wallet addresses as pseudonymous identifiers; re-identification risks               | How blockchain analytics can link pseudonymous data to individuals                       |
| Cross-Border Replication          | Blockchain nodes may be geographically distributed                                  | Data residency challenges unique to distributed ledger technology                        |
| Smart Contract Data Processing    | Smart contracts process data automatically and immutably                            | Privacy considerations when processing data through smart contracts                      |

## 6. Delivery Methods

### 6.1 Onboarding Privacy Briefing

| Aspect     | Detail                                                                                          |
| ---------- | ----------------------------------------------------------------------------------------------- |
| Timing     | Day 1-2 of employment                                                                           |
| Duration   | 1 hour                                                                                          |
| Format     | One-on-one briefing with CEO/DPO (video call for remote team)                                   |
| Content    | Privacy policy walkthrough, GDPR essentials, data handling procedures, breach reporting process |
| Assessment | Verbal comprehension check; written acknowledgment of privacy policy                            |
| Record     | Signed privacy briefing acknowledgment form                                                     |

### 6.2 Quarterly Privacy Updates

| Aspect     | Detail                                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Timing     | First week of each quarter (January, April, July, October)                                                                      |
| Duration   | 30 minutes                                                                                                                      |
| Format     | Virtual team session led by CEO/DPO                                                                                             |
| Content    | Regulatory changes, privacy incident lessons (anonymized industry examples), policy updates, emerging blockchain privacy issues |
| Assessment | Brief quiz (5 questions, pass at 80%)                                                                                           |
| Record     | Attendance record and quiz scores                                                                                               |

### 6.3 Ad-Hoc Regulatory Change Notifications

| Trigger                                                             | Response                                                                                       |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| New privacy regulation affecting Halogate operations                | Written briefing distributed within 5 business days; mandatory acknowledgment                  |
| Significant court decision affecting data protection interpretation | Summary brief with practical implications for Halogate                                         |
| Supervisory authority guidance relevant to blockchain/SaaS          | Analysis document with action items if applicable                                              |
| Changes to Halogate privacy policies or procedures                  | Updated policy distributed with change summary; acknowledgment required within 5 business days |

### 6.4 Digital Privacy Awareness Materials

For a remote-first team, traditional posters and physical materials are replaced with digital equivalents:

| Material Type                                 | Format                         | Distribution                                                       |
| --------------------------------------------- | ------------------------------ | ------------------------------------------------------------------ |
| Privacy Quick-Reference Guide                 | PDF / Internal wiki page       | Shared drive, accessible to all personnel                          |
| "Think Before You Process" decision flowchart | Digital poster / infographic   | Pinned in team communication channel                               |
| Data Classification Quick Reference           | Desk reference card (digital)  | Internal wiki, linked from onboarding materials                    |
| DSAR Handling Cheat Sheet                     | Step-by-step digital guide     | Internal wiki, linked from DSAR module                             |
| Breach Reporting Steps                        | Digital poster / infographic   | Pinned in team communication channel                               |
| Monthly Privacy Tip                           | Short message (1-2 paragraphs) | Posted in team communication channel on first Monday of each month |

## 7. Enrollment and Completion Tracking

### 7.1 Enrollment

- All personnel are automatically enrolled in the privacy awareness program upon onboarding
- Enrollment is mandatory and non-optional
- Contractors and reseller partners are enrolled upon receiving access to systems containing PII

### 7.2 Completion Tracking

| Data Point                             | Tracked                                        |
| -------------------------------------- | ---------------------------------------------- |
| Onboarding privacy briefing completion | Date, attendees, acknowledgment signed         |
| Quarterly update attendance            | Date, attendees, quiz scores                   |
| Ad-hoc notification acknowledgment     | Date, notification ID, acknowledgment received |
| Annual privacy refresher completion    | Date, assessment score, pass/fail              |
| Privacy awareness materials accessed   | Access log (digital materials)                 |

### 7.3 Compliance Dashboard

Training completion status is visible in the Halogate compliance platform:

- Green: All required training current
- Yellow: Training due within 30 days
- Red: Training overdue
- Dashboard is reviewed monthly by CEO/DPO

## 8. Privacy Champions Program

### 8.1 Current State (3-Person Team)

With a 3-person team, the CEO/DPO serves as the sole privacy champion. All privacy questions, concerns, and escalations route directly to the CEO/DPO.

### 8.2 Scaling Plan (As Team Grows)

| Team Size    | Privacy Champion Structure                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------- |
| 3-5 people   | CEO/DPO as sole privacy champion                                                               |
| 6-10 people  | Designate 1 additional privacy champion from the team; receives enhanced privacy training      |
| 11-20 people | 1 privacy champion per functional area (Engineering, Operations, Customer Success)             |
| 20+ people   | Formal Privacy Champions Network with quarterly meetings, shared resources, and peer mentoring |

### 8.3 Privacy Champion Responsibilities (Future)

- Serve as first point of contact for privacy questions in their team
- Participate in privacy impact assessments for new features
- Promote privacy awareness within their team
- Escalate complex privacy issues to the DPO
- Contribute to quarterly privacy updates with team-specific insights

## 9. Effectiveness Measurement

### 9.1 Knowledge Assessments

| Assessment                          | Frequency                     | Method                                                    | Target Score                      |
| ----------------------------------- | ----------------------------- | --------------------------------------------------------- | --------------------------------- |
| Onboarding privacy knowledge quiz   | Upon completion of onboarding | 20 multiple-choice questions covering all content areas   | 80% minimum                       |
| Quarterly privacy update quiz       | Quarterly                     | 5 questions on recent updates and core concepts           | 80% minimum                       |
| Annual privacy refresher assessment | Annual                        | 30 questions comprehensive assessment                     | 80% minimum                       |
| Scenario-based assessment           | Annual                        | 3-5 realistic privacy scenarios requiring decision-making | Correct handling of all scenarios |

### 9.2 Behavioral Indicators

| Indicator                       | Measurement Method                                          | Target                                           |
| ------------------------------- | ----------------------------------------------------------- | ------------------------------------------------ |
| Breach reporting compliance     | Time between incident occurrence and report to DPO          | < 4 hours during business hours                  |
| DSAR handling accuracy          | Audit of DSAR responses for completeness and correctness    | 100% compliance with procedures                  |
| Privacy-by-design participation | Privacy considerations raised during feature development    | At least 1 privacy consideration per new feature |
| Data minimization compliance    | Review of data collection practices against stated purposes | No unnecessary data collection identified        |
| Consent management accuracy     | Audit of consent records for completeness                   | 100% of consents properly recorded               |

### 9.3 Program Effectiveness Review

| Review Element                   | Frequency   | Responsibility |
| -------------------------------- | ----------- | -------------- |
| Assessment score trends          | Quarterly   | CEO / DPO      |
| Behavioral indicator review      | Semi-annual | CEO / DPO      |
| Program content relevance review | Annual      | CEO / DPO      |
| Regulatory alignment check       | Semi-annual | CEO / DPO      |
| Personnel feedback collection    | Annual      | CEO / DPO      |

## 10. Related Documents

| Document ID | Title                                   |
| ----------- | --------------------------------------- |
| GOV-037     | Security Awareness Training Program     |
| GOV-038     | Role-Based Security Training Schedule   |
| GOV-039     | Privacy Competence Assessment Framework |
| GOV-041     | Privacy Communication Procedures        |
| GOV-009     | DPO Appointment Letter                  |
| GOV-010     | Privacy Objectives                      |

## 11. Approval and Signatures

### Document Approval

| Role               | Name                | Signature         | Date             |
| ------------------ | ------------------- | ----------------- | ---------------- |
| **Document Owner** | CEO / Founder (DPO) | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver**       | CEO / Founder       | Geoffrey Madu Jr. | February 6, 2026 |

### Acknowledgment

By signing below, the CEO/Founder approves this Privacy Awareness Program and commits to ensuring all personnel maintain current privacy awareness appropriate to their roles and the data they handle.

**CEO / Founder Signature:** Geoffrey Madu Jr.

**Date:** February 6, 2026

---

_This document supports ISO 27701:2019 certification readiness (target Q1 2027) by establishing a formal privacy awareness program per clause 5.5.3. The program is designed for a 3-person remote-first team and includes a scaling plan for organizational growth._

**Document Control:**
| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | February 6, 2026 | CEO / Founder | Initial version |
