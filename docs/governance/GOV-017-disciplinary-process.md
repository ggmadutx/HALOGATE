# Disciplinary Process for Security Violations

| Field                         | Detail                       |
| ----------------------------- | ---------------------------- |
| **Document ID**               | GOV-017                      |
| **Version**                   | 1.0                          |
| **Classification**            | Internal                     |
| **Effective Date**            | February 6, 2026             |
| **Next Review Date**          | February 6, 2027             |
| **Author**                    | CEO / Founder                |
| **Approver**                  | CEO / Founder                |
| **Owner**                     | CEO / Founder                |
| **ISO 27001:2022 References** | A.6.4 (Disciplinary process) |

---

## Table of Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Small Team Context](#3-small-team-context)
4. [Categories of Security Violations](#4-categories-of-security-violations)
5. [Progressive Discipline Steps](#5-progressive-discipline-steps)
6. [Investigation Process](#6-investigation-process)
7. [Appeals Process](#7-appeals-process)
8. [Documentation Requirements](#8-documentation-requirements)
9. [Legal Reporting Obligations](#9-legal-reporting-obligations)
10. [Related Documents](#10-related-documents)
11. [Document Approval](#11-document-approval)
12. [Version History](#12-version-history)

---

## 1. Purpose

This document establishes a fair, consistent, and documented disciplinary process for security policy violations at Halogate It ensures that all personnel understand the consequences of non-compliance with information security policies and that disciplinary actions are proportionate, well-documented, and legally defensible.

A formal disciplinary process is required under ISO 27001:2022 (A.6.4) to deter security policy violations and to demonstrate to auditors, customers, and regulators that Halogate takes security non-compliance seriously.

## 2. Scope

This process applies to:

- All employees of Halogate (full-time, part-time, temporary)
- All contractors, consultants, and freelancers engaged by Halogate (with disciplinary actions adapted to the contractual relationship)
- All personnel with access to Halogate information systems, data, or infrastructure

## 3. Small Team Context

Halogate currently operates with a team of three (3) persons. In this context:

- The CEO / Founder serves as both the investigator and the decision-maker for disciplinary actions. Where the CEO / Founder is the subject of the investigation, an independent external party (such as legal counsel or an advisory board member) will fulfill these roles
- The small team size means that every security violation has outsized impact. A single credential compromise or data exposure could affect all customers
- Despite the trust-based nature of a small team, formal documentation of violations and corrective actions is maintained to satisfy audit requirements and to establish precedent as the team grows
- This process will be updated to include an HR function and an independent investigation panel as the organization scales

## 4. Categories of Security Violations

### 4.1 Minor Violations

Minor violations are unintentional lapses or first-time non-compliance with security policies where no actual harm or data exposure occurred.

| Example                        | Description                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Late training completion       | Failure to complete mandatory security awareness training within the required timeframe                 |
| Unlocked workstation           | Leaving a workstation unlocked and unattended in a shared or public space                               |
| Weak password (corrected)      | Using a password that does not meet complexity requirements, corrected upon notification                |
| Late incident report           | Delayed reporting of a minor security observation (no actual incident occurred)                         |
| Policy acknowledgment overdue  | Failure to acknowledge updated security policies within the required timeframe                          |
| Minor acceptable use deviation | Use of Company systems for limited personal purposes outside policy guidelines, with no security impact |

### 4.2 Major Violations

Major violations involve deliberate or negligent actions that create significant security risk or result in limited harm.

| Example                            | Description                                                                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Credential sharing                 | Sharing passwords, API tokens, MFA codes, or access credentials with another person                                                     |
| Bypassing security controls        | Intentionally circumventing security controls, such as disabling endpoint protection, bypassing MFA, or using unauthorized VPN services |
| Unauthorized data access           | Accessing customer data, systems, or environments without a legitimate business need or authorization                                   |
| Unauthorized software installation | Installing unapproved software on Company-managed devices that introduces security risk                                                 |
| Data handling violations           | Storing customer data or classified information in unapproved locations (personal email, personal cloud storage, unencrypted media)     |
| Failed to report a known incident  | Awareness of a security incident or breach but failure to report it through proper channels                                             |
| Repeated minor violations          | Three or more minor violations within a twelve (12) month period                                                                        |

### 4.3 Critical Violations

Critical violations involve deliberate, malicious, or grossly negligent actions that result in or could result in significant harm to the Company, its customers, or its data.

| Example                        | Description                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Deliberate data breach         | Intentional unauthorized disclosure, exfiltration, or destruction of customer data or Company data            |
| Malicious activity             | Introduction of malware, backdoors, or other malicious code into Company systems                              |
| Multi-tenant isolation breach  | Deliberate circumvention of tenant isolation controls to access another customer's data                       |
| Regulatory violation           | Actions that directly cause a violation of applicable laws or regulations (GDPR, CCPA, financial regulations) |
| Theft of intellectual property | Unauthorized copying, transfer, or disclosure of source code, trade secrets, or proprietary methodologies     |
| Sabotage                       | Intentional damage to Company systems, infrastructure, data, or reputation                                    |
| Criminal activity              | Any criminal activity involving Company systems, data, or resources                                           |
| Retaliation                    | Retaliation against an individual who reported a security incident or violation in good faith                 |

## 5. Progressive Discipline Steps

### 5.1 Discipline Framework

| Step       | Action                | Applies To                                                                | Issued By                       |
| ---------- | --------------------- | ------------------------------------------------------------------------- | ------------------------------- |
| **Step 1** | Verbal Warning        | Minor violations (first occurrence)                                       | CEO / Founder or direct manager |
| **Step 2** | Written Warning       | Minor violations (repeated) or first Major violation                      | CEO / Founder                   |
| **Step 3** | Final Written Warning | Continued Major violations or failure to correct after Written Warning    | CEO / Founder                   |
| **Step 4** | Termination           | Failure to correct after Final Written Warning, or any Critical violation | CEO / Founder                   |

### 5.2 Step 1: Verbal Warning

- A private conversation documenting the violation, the expected behavior, and a timeframe for correction
- A written record of the verbal warning is placed in the personnel file
- The employee acknowledges the warning
- A follow-up review is scheduled within thirty (30) days

### 5.3 Step 2: Written Warning

- A formal written warning is issued describing the violation, the policy or control that was breached, the potential impact, and the corrective action required
- The employee must acknowledge receipt in writing
- A Performance Improvement Plan (PIP) may be required, with specific measurable goals and a review period of thirty (30) to sixty (60) days
- Failure to meet PIP requirements escalates to Step 3

### 5.4 Step 3: Final Written Warning

- A formal final written warning is issued, clearly stating that further violations will result in termination
- The employee must acknowledge receipt in writing
- An intensive monitoring period of thirty (30) days is initiated
- Access privileges may be reduced during the monitoring period
- The employee may be required to complete additional security training

### 5.5 Step 4: Termination

- Employment or engagement is terminated in accordance with the employment agreement, applicable law, and the Security Exit/Offboarding Process (GOV-019)
- All system access is revoked immediately upon notification of termination
- The termination decision and supporting documentation are retained in the personnel file

### 5.6 Immediate Termination for Critical Violations

- Critical violations as defined in Section 4.3 may result in immediate termination without progressing through Steps 1 through 3
- The decision to proceed with immediate termination is made by the CEO / Founder after a preliminary investigation confirms the nature and severity of the violation
- The individual's system access is suspended immediately upon identification of a suspected critical violation, pending investigation

### 5.7 Contractors and Third Parties

For contractors, consultants, and third-party personnel:

- Step 1 (Verbal Warning) and Step 2 (Written Warning) apply as with employees
- Step 3 and Step 4 are replaced by contract termination in accordance with the terms of the engagement agreement
- Critical violations result in immediate contract termination and access revocation
- The contractor's organization (if applicable) is notified of the violation and termination

## 6. Investigation Process

### 6.1 Investigation Steps

```
1. Suspected violation identified or reported
       ↓
2. Immediate containment (if needed): suspend access, isolate affected systems
       ↓
3. Preliminary assessment: determine category (minor, major, critical)
       ↓
4. Evidence preservation: collect logs, screenshots, communications, system records
       ↓
5. Investigation: review evidence, interview involved parties, establish facts
       ↓
6. Findings documented: investigation report with factual findings and evidence
       ↓
7. Decision: determine appropriate disciplinary action based on category and circumstances
       ↓
8. Notification: inform the individual of the findings and the disciplinary action
       ↓
9. Appeals period: individual has the right to appeal (see Section 7)
       ↓
10. Resolution: implement disciplinary action, update records, close investigation
```

### 6.2 Investigation Principles

- **Presumption of Innocence:** No disciplinary action is taken until the investigation is complete, except for access suspension as a precautionary measure
- **Proportionality:** Disciplinary action is proportionate to the severity of the violation and the individual's history
- **Fairness:** The individual has the right to be informed of the allegation, to present their perspective, and to be accompanied by a colleague or representative during investigation interviews
- **Confidentiality:** Investigation details are shared only on a need-to-know basis
- **Timeliness:** Investigations are completed within fifteen (15) business days unless complexity requires an extension, which must be documented and communicated to the individual

### 6.3 Conflicts of Interest

- If the CEO / Founder is the subject of the investigation, an independent external party (legal counsel, advisory board member, or external HR consultant) conducts the investigation and makes the disciplinary decision
- If any other team member has a conflict of interest with the investigation, they are recused from the process

## 7. Appeals Process

### 7.1 Right to Appeal

Any individual subject to disciplinary action has the right to appeal the decision.

### 7.2 Appeal Procedure

| Step | Action                                                                                                    | Timeline                                                             |
| ---- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1    | Submit written appeal stating grounds for appeal                                                          | Within ten (10) business days of receiving the disciplinary decision |
| 2    | Appeal reviewed by an independent party (advisory board member, legal counsel, or external HR consultant) | Within fifteen (15) business days of receiving the appeal            |
| 3    | Appeal decision communicated in writing                                                                   | Within five (5) business days of completing the review               |

### 7.3 Grounds for Appeal

Appeals may be filed on the following grounds:

- New evidence not available during the original investigation
- Procedural irregularity in the investigation process
- Disproportionate disciplinary action relative to the violation
- Factual errors in the investigation findings

### 7.4 Appeal Outcomes

The appeal reviewer may:

- Uphold the original disciplinary action
- Reduce the disciplinary action
- Overturn the disciplinary action entirely
- Order a new investigation

The appeal decision is final.

## 8. Documentation Requirements

### 8.1 Records to Maintain

| Record                                  | Retention Period                 |
| --------------------------------------- | -------------------------------- |
| Verbal warning records                  | Duration of employment + 1 year  |
| Written warning letters                 | Duration of employment + 3 years |
| Final written warning letters           | Duration of employment + 3 years |
| Investigation reports                   | Duration of employment + 5 years |
| Evidence collected during investigation | Duration of employment + 5 years |
| Appeal submissions and decisions        | Duration of employment + 5 years |
| Termination documentation               | 7 years after termination        |

### 8.2 Documentation Standards

All disciplinary documentation must include:

- Date and time of the violation (or date of discovery)
- Description of the violation, including the specific policy or control breached
- Category classification (minor, major, critical)
- Evidence supporting the finding
- The individual's response or statement
- The disciplinary action taken
- The corrective action required and timeline
- Signatures of the decision-maker and the individual (or notation that the individual declined to sign)

## 9. Legal Reporting Obligations

### 9.1 Criminal Activity

Where a security violation involves suspected criminal activity (theft, fraud, computer crime, sabotage), Halogate will:

- Consult with legal counsel before making any referral to law enforcement
- Cooperate with law enforcement investigations as required by law
- Preserve all relevant evidence for potential legal proceedings
- Not conduct internal actions that could compromise a criminal investigation

### 9.2 Regulatory Reporting

Where a security violation results in a personal data breach or regulatory violation, Halogate will:

- Comply with all mandatory breach notification requirements (e.g., GDPR 72-hour notification, state breach notification laws)
- Notify affected customers in accordance with contractual obligations and the incident response plan
- Report to relevant regulatory authorities as required by applicable law

### 9.3 Whistleblower Protection

- Individuals who report security violations or concerns in good faith are protected from retaliation
- Retaliation against a whistleblower is itself a critical violation subject to immediate disciplinary action
- Reports may be made anonymously through the designated reporting channel

## 10. Related Documents

| Document                                | Reference |
| --------------------------------------- | --------- |
| Background Screening Policy             | GOV-014   |
| Employment Security Terms Template      | GOV-015   |
| Confidentiality & NDA Agreement         | GOV-016   |
| Security Onboarding Checklist & Process | GOV-018   |
| Security Exit/Offboarding Process       | GOV-019   |
| Contractor Security Management Policy   | GOV-020   |
| Insider Threat Program                  | GOV-021   |

---

## 11. Document Approval

| Role         | Name          | Signature         | Date             |
| ------------ | ------------- | ----------------- | ---------------- |
| **Author**   | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver** | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |

By signing above, the approver confirms that this disciplinary process has been reviewed, is consistent with applicable employment law, and is approved for implementation across Halogate

---

## 12. Version History

| Version | Date             | Author        | Changes                  |
| ------- | ---------------- | ------------- | ------------------------ |
| 1.0     | February 6, 2026 | CEO / Founder | Initial process creation |
