# Security Exit / Offboarding Process

| Field                         | Detail                                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-019                                                                                             |
| **Version**                   | 1.0                                                                                                 |
| **Classification**            | Internal                                                                                            |
| **Effective Date**            | February 6, 2026                                                                                    |
| **Next Review Date**          | February 6, 2027                                                                                    |
| **Author**                    | CEO / Founder                                                                                       |
| **Approver**                  | CEO / Founder                                                                                       |
| **Owner**                     | CEO / Founder                                                                                       |
| **ISO 27001:2022 References** | A.6.5 (Responsibilities after termination or change of employment), EXT-6.14 (Security offboarding) |

---

## Table of Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Triggers](#3-triggers)
4. [Immediate Actions (Within 4 Hours)](#4-immediate-actions-within-4-hours)
5. [Day of Departure](#5-day-of-departure)
6. [Within 1 Week of Departure](#6-within-1-week-of-departure)
7. [Asset Return Checklist](#7-asset-return-checklist)
8. [Knowledge Transfer Requirements](#8-knowledge-transfer-requirements)
9. [Exit Interview Security Questions](#9-exit-interview-security-questions)
10. [Post-Termination Obligations](#10-post-termination-obligations)
11. [Special Circumstances](#11-special-circumstances)
12. [Offboarding Record](#12-offboarding-record)
13. [Related Documents](#13-related-documents)
14. [Document Approval](#14-document-approval)
15. [Version History](#15-version-history)

---

## 1. Purpose

This document defines the security exit and offboarding process for all personnel departing Halogate It ensures that access to systems and data is revoked promptly, Company assets are returned, confidential information is protected, and post-termination obligations are clearly communicated.

For a company handling sensitive enterprise compliance data across a multi-tenant platform, a thorough offboarding process is essential. A single overlooked active account or unreturned device represents an unacceptable security risk.

## 2. Scope

This process applies to:

- All departing employees (resignation, termination, end of contract, retirement)
- All departing contractors, consultants, and freelancers
- Third-party personnel whose access to Halogate systems is being revoked
- Internal role changes that result in a reduction of access privileges (partial offboarding)

## 3. Triggers

This process is initiated when any of the following events occur:

| Trigger                          | Initiated By            | Timeline for Process Start                      |
| -------------------------------- | ----------------------- | ----------------------------------------------- |
| Voluntary resignation            | Departing individual    | Upon receipt of resignation notice              |
| Involuntary termination          | CEO / Founder           | Immediately upon termination decision           |
| Contract end (planned)           | CEO / Founder / Manager | Five (5) business days before contract end date |
| Contract termination (unplanned) | CEO / Founder           | Immediately upon termination decision           |
| Role change (access reduction)   | CEO / Founder / Manager | Upon confirmation of role change                |
| Death of an employee             | CEO / Founder           | Immediately upon notification                   |

**For involuntary terminations and critical security violations:** The Immediate Actions (Section 4) must be executed concurrently with or before the termination notification.

---

## 4. Immediate Actions (Within 4 Hours)

**Timeline:** These actions must be completed within four (4) hours of the offboarding trigger.

**Owner:** CEO / Founder (or designated IT administrator as the team grows)

| #     | Action                                                                                                           | Status       |
| ----- | ---------------------------------------------------------------------------------------------------------------- | ------------ |
| IA-1  | Disable all user accounts (email, SSO, identity provider)                                                        | [ ] Complete |
| IA-2  | Revoke VPN and remote access credentials                                                                         | [ ] Complete |
| IA-3  | Revoke AWS console and CLI access (IAM user disabled, access keys deactivated)                                   | [ ] Complete |
| IA-4  | Revoke access to production systems and databases                                                                | [ ] Complete |
| IA-5  | Rotate or change any shared credentials, API keys, or service accounts the departing individual had knowledge of | [ ] Complete |
| IA-6  | Revoke access to source code repositories (GitHub/GitLab)                                                        | [ ] Complete |
| IA-7  | Revoke access to CI/CD pipelines and deployment systems                                                          | [ ] Complete |
| IA-8  | Disable access to monitoring, logging, and alerting dashboards                                                   | [ ] Complete |
| IA-9  | Revoke access to customer-facing portals and admin panels                                                        | [ ] Complete |
| IA-10 | Suspend MFA tokens and revoke hardware security token associations                                               | [ ] Complete |
| IA-11 | Initiate remote wipe of Company-managed devices (if the individual is not on-site to return them)                | [ ] Complete |

**For involuntary terminations:** Items IA-1 through IA-11 should be executed before or concurrently with the termination meeting. The individual should not have system access during or after the meeting.

---

## 5. Day of Departure

**Timeline:** Complete all items on the individual's last working day.

| #     | Action                                                                                      | Owner         | Status       |
| ----- | ------------------------------------------------------------------------------------------- | ------------- | ------------ |
| DD-1  | Collect all Company equipment (see Asset Return Checklist, Section 7)                       | CEO / Founder | [ ] Complete |
| DD-2  | Remove from all internal communication channels (Slack, Teams, email distribution lists)    | CEO / Founder | [ ] Complete |
| DD-3  | Remove from all SaaS application accounts (project management, documentation, design tools) | CEO / Founder | [ ] Complete |
| DD-4  | Revoke access to cloud storage (Google Drive, Dropbox, S3 buckets, object storage)          | CEO / Founder | [ ] Complete |
| DD-5  | Remove from calendar invitations and recurring meetings                                     | CEO / Founder | [ ] Complete |
| DD-6  | Conduct exit interview with security questions (Section 9)                                  | CEO / Founder | [ ] Complete |
| DD-7  | Provide written reminder of post-termination obligations (Section 10)                       | CEO / Founder | [ ] Complete |
| DD-8  | Collect signed acknowledgment of post-termination obligations                               | CEO / Founder | [ ] Complete |
| DD-9  | Remove from physical access systems (if applicable)                                         | CEO / Founder | [ ] Complete |
| DD-10 | Update internal directory and organizational chart                                          | CEO / Founder | [ ] Complete |

---

## 6. Within 1 Week of Departure

**Timeline:** Complete all items within five (5) business days of the individual's last working day.

| #     | Action                                                                                                    | Owner                   | Status       |
| ----- | --------------------------------------------------------------------------------------------------------- | ----------------------- | ------------ |
| PD-1  | Verify all system access has been revoked (complete access audit)                                         | CEO / Founder           | [ ] Complete |
| PD-2  | Verify all shared credentials known to the individual have been rotated                                   | CEO / Founder           | [ ] Complete |
| PD-3  | Archive the individual's user data (email, files, logs) per data retention policy                         | CEO / Founder           | [ ] Complete |
| PD-4  | Update the information asset register to reflect reassigned ownership                                     | CEO / Founder           | [ ] Complete |
| PD-5  | Review and reassign any open tasks, tickets, or responsibilities                                          | CEO / Founder / Manager | [ ] Complete |
| PD-6  | Send NDA and confidentiality obligations reminder letter                                                  | CEO / Founder           | [ ] Complete |
| PD-7  | Notify relevant customers or partners of personnel change (if the individual had direct customer contact) | CEO / Founder           | [ ] Complete |
| PD-8  | Update vendor and third-party contact lists                                                               | CEO / Founder           | [ ] Complete |
| PD-9  | Remove the individual from any authorized signatory lists                                                 | CEO / Founder           | [ ] Complete |
| PD-10 | File completed offboarding checklist in personnel security file                                           | CEO / Founder           | [ ] Complete |

---

## 7. Asset Return Checklist

| #     | Asset                                       | Serial # / ID | Returned        | Condition    | Notes |
| ----- | ------------------------------------------- | ------------- | --------------- | ------------ | ----- |
| AR-1  | Laptop / workstation                        | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-2  | Mobile device (if Company-issued)           | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-3  | Hardware security token (YubiKey)           | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-4  | Access badge / keycard                      | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-5  | Physical keys                               | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-6  | External storage devices (USB, hard drives) | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-7  | Printed documents and files                 | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-8  | Chargers, adapters, and peripherals         | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-9  | Company credit card                         | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |
| AR-10 | Other: ********\_********                   | ****\_\_****  | [ ] Yes [ ] N/A | ****\_\_**** |       |

**For remote workers:** A prepaid return shipping label will be provided. Assets must be returned within five (5) business days of the last working day.

**Unreturned assets:** If assets are not returned within the specified timeframe, the Company reserves the right to deduct the replacement cost from any final payments (to the extent permitted by law) and to pursue recovery through legal means.

---

## 8. Knowledge Transfer Requirements

### 8.1 Planned Departures (Resignation, Contract End)

For planned departures with a notice period:

| #    | Requirement                                                                                        | Owner                | Status       |
| ---- | -------------------------------------------------------------------------------------------------- | -------------------- | ------------ |
| KT-1 | Document all ongoing projects, including status, dependencies, and next steps                      | Departing individual | [ ] Complete |
| KT-2 | Transfer ownership of code repositories, branches, and pull requests                               | Departing individual | [ ] Complete |
| KT-3 | Document system configurations, credentials, and access procedures that are not already documented | Departing individual | [ ] Complete |
| KT-4 | Brief successor or designated team member on all responsibilities                                  | Departing individual | [ ] Complete |
| KT-5 | Transfer customer relationships and open communications                                            | Departing individual | [ ] Complete |
| KT-6 | Update internal documentation and runbooks                                                         | Departing individual | [ ] Complete |

### 8.2 Unplanned Departures (Termination, Immediate)

For unplanned departures:

- The CEO / Founder or designated team member will review the departing individual's work, systems, and documentation
- Any undocumented system knowledge will be reconstructed from code, configuration, and logs
- An access audit will verify that no single point of failure exists due to the departure

---

## 9. Exit Interview Security Questions

The following questions should be asked during the exit interview (conducted by the CEO / Founder or designated manager):

1. Do you have any Company data stored on personal devices, personal email accounts, or personal cloud storage? If yes, please confirm deletion
2. Are you aware of any security vulnerabilities, incidents, or concerns that have not been previously reported?
3. Do you have any shared credentials, API keys, or access tokens that may not be tracked in the Company's credential management system?
4. Are there any systems or accounts you accessed that may not be included in the standard offboarding checklist?
5. Do you have any copies of source code, documentation, or customer data in any format (digital or physical) outside of Company-managed systems?
6. Do you understand your continuing obligations under the NDA and confidentiality agreements you signed?
7. Do you have any questions about your post-termination security obligations?

Responses are documented and filed in the personnel security file.

---

## 10. Post-Termination Obligations

The departing individual receives a written reminder of the following continuing obligations:

### 10.1 Confidentiality

- All confidentiality obligations under the NDA (GOV-016) and Employment Security Terms (GOV-015) survive termination
- General confidential information is protected for three (3) years post-termination
- Trade secrets are protected in perpetuity

### 10.2 Data Handling

- The individual must delete all Company data from personal devices within 24 hours of departure
- The individual must not retain, copy, or use any Company data, customer data, or source code after departure
- The individual must certify in writing that all Company data has been deleted from personal systems

### 10.3 Non-Solicitation (if applicable)

As specified in the employment agreement or applicable non-solicitation/non-compete clauses.

### 10.4 Intellectual Property

- All intellectual property created during employment remains the property of Halogate
- The individual must not use or disclose any proprietary methodologies, algorithms, or trade secrets developed during employment

---

## 11. Special Circumstances

### 11.1 Involuntary Termination for Cause (Security Violation)

- All Immediate Actions (Section 4) are executed before or concurrently with the termination meeting
- The individual is not permitted to access any systems during or after the termination meeting
- All devices are collected during the termination meeting if possible
- Legal counsel is consulted if the termination relates to suspected criminal activity
- Evidence preservation procedures from the Disciplinary Process (GOV-017) are followed

### 11.2 Role Change (Partial Offboarding)

- Access that is no longer required for the new role is revoked
- New access required for the new role is provisioned per the Security Onboarding Checklist (GOV-018)
- The access review is documented as a partial offboarding/onboarding record

### 11.3 Death of an Employee

- All system access is disabled immediately upon notification
- Assets are collected through coordination with next of kin or legal representative
- Confidentiality obligations are communicated to the estate as appropriate
- The process is handled with sensitivity and in compliance with applicable law

---

## 12. Offboarding Record

### Completion Sign-Off

| Field                              | Detail                                                                                 |
| ---------------------------------- | -------------------------------------------------------------------------------------- |
| **Departing Individual Name**      | ****************\_****************                                                     |
| **Role / Title**                   | ****************\_****************                                                     |
| **Departure Type**                 | [ ] Resignation [ ] Termination [ ] Contract End [ ] Role Change [ ] Other: **\_\_\_** |
| **Last Working Day**               | ****************\_****************                                                     |
| **Immediate Actions Completed**    | Date: ****\_\_**** Verified by: ********\_********                                     |
| **Day of Departure Completed**     | Date: ****\_\_**** Verified by: ********\_********                                     |
| **Post-Departure Items Completed** | Date: ****\_\_**** Verified by: ********\_********                                     |
| **All Assets Returned**            | [ ] Yes [ ] No (see notes)                                                             |
| **Access Audit Completed**         | Date: ****\_\_**** Verified by: ********\_********                                     |

### Signatures

**Departing Individual** (if available and willing to sign):

| Field         | Detail                             |
| ------------- | ---------------------------------- |
| **Name**      | ****************\_**************** |
| **Signature** | ****************\_**************** |
| **Date**      | ****************\_**************** |

I confirm that I have returned all Company assets, deleted all Company data from personal devices, and understand my continuing post-termination obligations.

**CEO / Founder:**

| Field         | Detail                             |
| ------------- | ---------------------------------- |
| **Name**      | ****************\_**************** |
| **Title**     | CEO / Founder                      |
| **Signature** | ****************\_**************** |
| **Date**      | ****************\_**************** |

I confirm that all offboarding checklist items have been completed, all system access has been revoked, and the departing individual has been reminded of their post-termination obligations.

---

## 13. Related Documents

| Document                                     | Reference |
| -------------------------------------------- | --------- |
| Background Screening Policy                  | GOV-014   |
| Employment Security Terms Template           | GOV-015   |
| Confidentiality & NDA Agreement              | GOV-016   |
| Disciplinary Process for Security Violations | GOV-017   |
| Security Onboarding Checklist & Process      | GOV-018   |
| Contractor Security Management Policy        | GOV-020   |
| Insider Threat Program                       | GOV-021   |

---

## 14. Document Approval

| Role         | Name          | Signature         | Date             |
| ------------ | ------------- | ----------------- | ---------------- |
| **Author**   | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver** | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |

By signing above, the approver confirms that this exit/offboarding process has been reviewed and is approved for implementation across Halogate

---

## 15. Version History

| Version | Date             | Author        | Changes                  |
| ------- | ---------------- | ------------- | ------------------------ |
| 1.0     | February 6, 2026 | CEO / Founder | Initial process creation |
