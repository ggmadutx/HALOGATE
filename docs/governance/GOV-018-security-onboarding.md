# Security Onboarding Checklist & Process

| Field                         | Detail                         |
| ----------------------------- | ------------------------------ |
| **Document ID**               | GOV-018                        |
| **Version**                   | 1.0                            |
| **Classification**            | Internal                       |
| **Effective Date**            | February 6, 2026               |
| **Next Review Date**          | February 6, 2027               |
| **Author**                    | CEO / Founder                  |
| **Approver**                  | CEO / Founder                  |
| **Owner**                     | CEO / Founder                  |
| **ISO 27001:2022 References** | EXT-6.13 (Security onboarding) |

---

## Table of Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Roles and Responsibilities](#3-roles-and-responsibilities)
4. [Pre-Start Phase](#4-pre-start-phase)
5. [Day 1 Checklist](#5-day-1-checklist)
6. [Week 1 Checklist](#6-week-1-checklist)
7. [Month 1 Checklist](#7-month-1-checklist)
8. [Manager Responsibilities](#8-manager-responsibilities)
9. [Onboarding Record](#9-onboarding-record)
10. [Related Documents](#10-related-documents)
11. [Document Approval](#11-document-approval)
12. [Version History](#12-version-history)

---

## 1. Purpose

This document defines the security onboarding process and checklist for all new personnel joining Halogate It ensures that every individual who accesses Halogate systems receives consistent security orientation, understands their responsibilities, and is provisioned with appropriate access from day one.

Security onboarding is a critical control for a company that handles sensitive enterprise compliance data for blockchain and Web3 customers. Every new team member must understand the multi-tenant isolation requirements, data protection obligations, and incident reporting procedures before accessing any system.

## 2. Scope

This process applies to:

- All new employees (full-time, part-time, temporary)
- All new contractors, consultants, and freelancers
- Third-party personnel who require access to Halogate systems
- Existing personnel transferring to a new role with different access requirements

For contractors and third parties, the Pre-Start and Day 1 phases are mandatory. Week 1 and Month 1 items apply based on the duration and scope of the engagement.

## 3. Roles and Responsibilities

| Role                         | Responsibility                                                                                                                                                    |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CEO / Founder**            | Overall accountability for the onboarding process; approves access requests; conducts security briefing (until a dedicated manager or HR function is established) |
| **Direct Manager / Sponsor** | Ensures all checklist items are completed on schedule; provides role-specific context; validates access is appropriate                                            |
| **New Joiner**               | Completes all required training, acknowledgments, and setup tasks; asks questions if any obligation is unclear                                                    |

As the team grows beyond three (3) persons, the Direct Manager role will be formalized and a dedicated IT/Security function will assume responsibility for technical provisioning.

---

## 4. Pre-Start Phase

**Timeline:** Complete all items before the new joiner's first day.

| #    | Item                                                                                                      | Owner                   | Status       |
| ---- | --------------------------------------------------------------------------------------------------------- | ----------------------- | ------------ |
| PS-1 | Background screening completed at appropriate level (per GOV-014)                                         | CEO / Founder           | [ ] Complete |
| PS-2 | Confidentiality & NDA Agreement (GOV-016) signed and filed                                                | CEO / Founder           | [ ] Complete |
| PS-3 | Employment Security Terms (GOV-015) signed and filed                                                      | CEO / Founder           | [ ] Complete |
| PS-4 | Employment agreement or engagement contract fully executed                                                | CEO / Founder           | [ ] Complete |
| PS-5 | Laptop / workstation ordered and configured with endpoint protection, disk encryption, and MDM enrollment | CEO / Founder           | [ ] Complete |
| PS-6 | Hardware security token (YubiKey) ordered                                                                 | CEO / Founder           | [ ] Complete |
| PS-7 | Role-based access requirements determined (principle of least privilege)                                  | CEO / Founder / Manager | [ ] Complete |
| PS-8 | Onboarding schedule prepared and shared with new joiner                                                   | CEO / Founder / Manager | [ ] Complete |

**Gate:** The new joiner may not begin work or access any Halogate system until items PS-1 through PS-4 are confirmed complete.

---

## 5. Day 1 Checklist

**Timeline:** Complete all items on the new joiner's first working day.

| #     | Item                                                                                                                                                          | Owner               | Status           |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ---------------- |
| D1-1  | Corporate email account created                                                                                                                               | CEO / Founder       | [ ] Complete     |
| D1-2  | Multi-Factor Authentication (MFA) set up on all accounts (authenticator app + hardware token)                                                                 | New Joiner (guided) | [ ] Complete     |
| D1-3  | Password manager account provisioned; master password set                                                                                                     | New Joiner (guided) | [ ] Complete     |
| D1-4  | VPN access configured and tested                                                                                                                              | CEO / Founder       | [ ] Complete     |
| D1-5  | Communication platform access granted (Slack/Teams)                                                                                                           | CEO / Founder       | [ ] Complete     |
| D1-6  | Security Policy Review: new joiner reads and acknowledges the following policies:                                                                             | New Joiner          |                  |
|       | - Information Security Policy                                                                                                                                 |                     | [ ] Acknowledged |
|       | - Acceptable Use Policy                                                                                                                                       |                     | [ ] Acknowledged |
|       | - Data Classification Policy                                                                                                                                  |                     | [ ] Acknowledged |
|       | - Incident Response Plan (overview)                                                                                                                           |                     | [ ] Acknowledged |
| D1-7  | Acceptable Use Agreement signed                                                                                                                               | New Joiner          | [ ] Complete     |
| D1-8  | Security briefing conducted: overview of Halogate's security posture, multi-tenant architecture, data handling obligations, and incident reporting procedures | CEO / Founder       | [ ] Complete     |
| D1-9  | Emergency contact information collected and filed                                                                                                             | New Joiner          | [ ] Complete     |
| D1-10 | Access to internal documentation repository granted (read-only initially)                                                                                     | CEO / Founder       | [ ] Complete     |

---

## 6. Week 1 Checklist

**Timeline:** Complete all items within the first five (5) working days.

| #    | Item                                                                                                                           | Owner         | Status                       |
| ---- | ------------------------------------------------------------------------------------------------------------------------------ | ------------- | ---------------------------- |
| W1-1 | Security awareness training completed (general security fundamentals module)                                                   | New Joiner    | [ ] Complete                 |
| W1-2 | Data protection training completed (GDPR, CCPA, data handling obligations)                                                     | New Joiner    | [ ] Complete                 |
| W1-3 | Role-specific training completed (based on role category):                                                                     | New Joiner    |                              |
|      | - Engineering: secure development practices, code review process, production access procedures                                 |               | [ ] Complete (if applicable) |
|      | - Compliance: customer data handling, audit evidence management, regulatory obligations                                        |               | [ ] Complete (if applicable) |
|      | - Administrative: customer communication security, document handling                                                           |               | [ ] Complete (if applicable) |
| W1-4 | Access provisioned per role-based access control matrix (least privilege)                                                      | CEO / Founder | [ ] Complete                 |
| W1-5 | Multi-tenant isolation briefing: specific training on tenant separation controls, cross-tenant data prevention, and RBAC roles | CEO / Founder | [ ] Complete                 |
| W1-6 | Access to required tools and platforms provisioned:                                                                            | CEO / Founder |                              |
|      | - Source code repository (if applicable)                                                                                       |               | [ ] Complete                 |
|      | - Project management tools                                                                                                     |               | [ ] Complete                 |
|      | - Monitoring / logging dashboards (if applicable)                                                                              |               | [ ] Complete                 |
|      | - Customer-facing platforms (if applicable)                                                                                    |               | [ ] Complete                 |
| W1-7 | Emergency contact registration confirmed in internal directory                                                                 | CEO / Founder | [ ] Complete                 |
| W1-8 | Introduction to incident reporting channel and escalation path                                                                 | CEO / Founder | [ ] Complete                 |

---

## 7. Month 1 Checklist

**Timeline:** Complete all items within the first thirty (30) calendar days.

| #    | Item                                                                                                                                                                        | Owner                   | Status           |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------- |
| M1-1 | Phishing awareness training completed (simulated phishing exercise or training module)                                                                                      | New Joiner              | [ ] Complete     |
| M1-2 | Verify understanding of incident reporting: new joiner can describe the process for reporting a security incident, including who to contact and what information to provide | CEO / Founder / Manager | [ ] Verified     |
| M1-3 | Access review: confirm all provisioned access is appropriate for the role and no excessive permissions exist                                                                | CEO / Founder           | [ ] Complete     |
| M1-4 | Clean desk / clean screen practices verified (for remote workers: secure workspace practices verified)                                                                      | CEO / Founder / Manager | [ ] Complete     |
| M1-5 | New joiner confirms they have read and understand:                                                                                                                          | New Joiner              |                  |
|      | - Disciplinary Process for Security Violations (GOV-017)                                                                                                                    |                         | [ ] Acknowledged |
|      | - Insider Threat Program overview (GOV-021)                                                                                                                                 |                         | [ ] Acknowledged |
|      | - Contractor Security Policy (if applicable) (GOV-020)                                                                                                                      |                         | [ ] Acknowledged |
| M1-6 | One-on-one security check-in: address any questions, concerns, or observations the new joiner has about security practices                                                  | CEO / Founder / Manager | [ ] Complete     |
| M1-7 | Onboarding security checklist signed off by new joiner and manager                                                                                                          | Both                    | [ ] Complete     |

---

## 8. Manager Responsibilities

The manager (currently the CEO / Founder for all personnel) is responsible for:

### 8.1 Before Start Date

- Ensuring all Pre-Start items are completed before the new joiner's first day
- Coordinating with any external screening providers for timely completion
- Preparing role-specific access requirements documentation
- Blocking the start date if critical Pre-Start items (PS-1 through PS-4) are not complete

### 8.2 During Onboarding

- Personally conducting or coordinating the Day 1 security briefing
- Ensuring the new joiner has time allocated for all training and policy reviews
- Answering security-related questions promptly
- Monitoring progress against the checklist and following up on overdue items

### 8.3 After Onboarding

- Signing off on the completed onboarding checklist
- Filing the completed checklist in the personnel security file
- Scheduling periodic check-ins to reinforce security awareness
- Initiating the Month 1 access review to verify least privilege

### 8.4 Escalation

- If a new joiner is unable or unwilling to complete mandatory onboarding items, the manager must escalate to the CEO / Founder immediately
- System access may be restricted or suspended until mandatory items are completed

---

## 9. Onboarding Record

### Completion Sign-Off

| Field                   | Detail                                             |
| ----------------------- | -------------------------------------------------- |
| **New Joiner Name**     | ****************\_****************                 |
| **Role / Title**        | ****************\_****************                 |
| **Start Date**          | ****************\_****************                 |
| **Pre-Start Completed** | Date: ****\_\_**** Verified by: ********\_******** |
| **Day 1 Completed**     | Date: ****\_\_**** Verified by: ********\_******** |
| **Week 1 Completed**    | Date: ****\_\_**** Verified by: ********\_******** |
| **Month 1 Completed**   | Date: ****\_\_**** Verified by: ********\_******** |

### Signatures

**New Joiner:**

| Field         | Detail                             |
| ------------- | ---------------------------------- |
| **Name**      | ****************\_**************** |
| **Signature** | ****************\_**************** |
| **Date**      | ****************\_**************** |

I confirm that I have completed all required onboarding activities, read and understood all referenced policies, and accept my security responsibilities as outlined in this checklist and the Employment Security Terms (GOV-015).

**Manager / CEO:**

| Field         | Detail                             |
| ------------- | ---------------------------------- |
| **Name**      | ****************\_**************** |
| **Title**     | ****************\_**************** |
| **Signature** | ****************\_**************** |
| **Date**      | ****************\_**************** |

I confirm that all onboarding checklist items have been completed, that access has been provisioned in accordance with the principle of least privilege, and that the new joiner has demonstrated understanding of their security obligations.

---

## 10. Related Documents

| Document                                     | Reference |
| -------------------------------------------- | --------- |
| Background Screening Policy                  | GOV-014   |
| Employment Security Terms Template           | GOV-015   |
| Confidentiality & NDA Agreement              | GOV-016   |
| Disciplinary Process for Security Violations | GOV-017   |
| Security Exit/Offboarding Process            | GOV-019   |
| Contractor Security Management Policy        | GOV-020   |
| Insider Threat Program                       | GOV-021   |

---

## 11. Document Approval

| Role         | Name          | Signature         | Date             |
| ------------ | ------------- | ----------------- | ---------------- |
| **Author**   | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver** | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |

By signing above, the approver confirms that this onboarding checklist and process has been reviewed and is approved for use with all new Halogate personnel.

---

## 12. Version History

| Version | Date             | Author        | Changes                                |
| ------- | ---------------- | ------------- | -------------------------------------- |
| 1.0     | February 6, 2026 | CEO / Founder | Initial checklist and process creation |
