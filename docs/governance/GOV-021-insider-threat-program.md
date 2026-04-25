# Insider Threat Program

| Field                         | Detail                               |
| ----------------------------- | ------------------------------------ |
| **Document ID**               | GOV-021                              |
| **Version**                   | 1.0                                  |
| **Classification**            | Internal                             |
| **Effective Date**            | March 10, 2026                       |
| **Next Review Date**          | March 10, 2027                       |
| **Author**                    | CEO / Founder                        |
| **Approver**                  | CEO / Founder                        |
| **Owner**                     | CEO / Founder                        |
| **ISO 27001:2022 References** | EXT-6.12 (Insider threat management) |

---

## Table of Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Small Team Context and Philosophy](#3-small-team-context-and-philosophy)
4. [Insider Threat Categories](#4-insider-threat-categories)
5. [Technical Controls](#5-technical-controls)
6. [Behavioral Indicators of Concern](#6-behavioral-indicators-of-concern)
7. [Response Procedures](#7-response-procedures)
8. [Escalation Path](#8-escalation-path)
9. [Balancing Monitoring and Trust](#9-balancing-monitoring-and-trust)
10. [Scaling Plan](#10-scaling-plan)
11. [Program Review](#11-program-review)
12. [Related Documents](#12-related-documents)
13. [Document Approval](#13-document-approval)
14. [Version History](#14-version-history)

---

## 1. Purpose

This document establishes the Insider Threat Program for Halogate It defines the controls, indicators, response procedures, and governance structure for detecting, preventing, and responding to insider threats, whether malicious, negligent, or compromised.

An insider threat program is a necessary component of a mature information security posture. For a company handling sensitive enterprise compliance data for blockchain and Web3 customers, the consequences of an insider-driven data breach extend beyond Halogate itself, potentially affecting every customer's regulatory standing.

## 2. Scope

This program applies to:

- All employees of Halogate
- All contractors, consultants, and freelancers with access to Halogate systems
- Managed service providers and third-party personnel with privileged access
- Former personnel during the post-termination NDA period (limited scope)

## 3. Small Team Context and Philosophy

### 3.1 Honesty About Our Size

Halogate currently operates with a team of three (3) persons. This reality shapes our insider threat program in important ways:

- **Every team member has broad access.** In a three-person team, compartmentalization is limited. Each person touches critical systems, and the blast radius of any single insider incident is significant.
- **Trust is foundational.** We selected our team carefully, and mutual trust is a core operating principle. This program is not a signal of distrust; it is a recognition that formal controls protect everyone, including honest team members who might otherwise bear unwarranted suspicion in the absence of monitoring and documentation.
- **The biggest risk is not malice, it is mistakes.** At our size, the most likely insider threat is accidental: a misconfigured permission, an unintended data exposure, or a credential committed to a public repository. Our controls are weighted toward catching mistakes early.

### 3.2 Why Formal Controls Matter at Our Size

- **Customer trust:** Enterprise customers evaluating our platform expect formal insider threat controls, regardless of our team size.
- **Audit readiness:** ISO 27001 certification requires documented insider threat management.
- **Foundation for growth:** Controls established now become the baseline as we scale. It is far easier to maintain controls than to retrofit them onto a larger team.
- **Personal protection:** Formal monitoring and logging protects team members from false accusations by providing an evidence trail.

### 3.3 Operating Principles

1. **Transparency:** All team members are informed about the monitoring and logging that occurs. There are no hidden surveillance programs.
2. **Proportionality:** Monitoring is proportionate to risk. We do not deploy invasive surveillance tools on a three-person team.
3. **Evidence-based:** No action is taken on suspicion alone. Indicators trigger investigation, not accusation.
4. **Privacy-respecting:** Monitoring focuses on system and data access patterns, not personal communications or activities.

## 4. Insider Threat Categories

| Category                | Description                                                                                                                                        | Risk Level at Current Team Size      |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| **Malicious Insider**   | A person who intentionally misuses authorized access to harm the organization, steal data, or commit fraud                                         | Low probability, very high impact    |
| **Negligent Insider**   | A person who unintentionally causes a security incident through carelessness, error, or failure to follow procedures                               | Highest probability at current scale |
| **Compromised Insider** | A person whose credentials or devices have been compromised by an external attacker, who then uses the insider's access to attack the organization | Moderate probability, high impact    |
| **Departing Insider**   | A person who is leaving the organization (voluntarily or involuntarily) and may take data or access with them                                      | Managed through GOV-019 exit process |

## 5. Technical Controls

### 5.1 Audit Logging

| Control                        | Implementation Status | Description                                                                                                     |
| ------------------------------ | --------------------- | --------------------------------------------------------------------------------------------------------------- |
| Application audit log          | Implemented           | All user actions within the Halogate platform are logged with user ID, timestamp, action, and affected resource |
| Database query logging         | Implemented           | All database queries are logged with the executing user and query content                                       |
| AWS CloudTrail                 | Implemented           | All AWS API calls are logged, including IAM actions, S3 access, and infrastructure changes                      |
| Authentication logging         | Implemented           | All login attempts (success and failure), MFA events, and session management events are logged                  |
| Source code repository logging | Implemented           | All commits, pull requests, branch operations, and access events are logged                                     |
| Admin action logging           | Implemented           | All administrative actions (user creation, permission changes, configuration changes) are logged separately     |

### 5.2 Access Monitoring

| Control                           | Implementation Status | Description                                                                              |
| --------------------------------- | --------------------- | ---------------------------------------------------------------------------------------- |
| RBAC enforcement                  | Implemented           | Role-Based Access Control with 10 compliance roles, enforced at API and database layers  |
| Multi-tenant isolation monitoring | Implemented           | Cross-tenant access attempts are logged and alerted                                      |
| Privileged access monitoring      | Implemented           | All actions performed with administrative or elevated privileges are logged and reviewed |
| Session monitoring                | Implemented           | Active sessions are tracked; concurrent session limits are enforced                      |
| Failed access attempt tracking    | Implemented           | Repeated failed access attempts trigger alerts                                           |

### 5.3 Data Loss Prevention (DLP) Indicators

| Indicator                           | Detection Method                      | Alert Threshold                                                                             |
| ----------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------- |
| Bulk data export                    | Application and database log analysis | Export of more than 100 records in a single operation outside of normal reporting workflows |
| Unusual data download volume        | Network and application monitoring    | Download volume exceeding 2x the individual's 30-day average                                |
| Access to data outside normal scope | RBAC and application logging          | Any access attempt to resources outside the individual's assigned role permissions          |
| Data transfer to external services  | Network monitoring                    | Any transfer of data to unapproved external storage or communication services               |
| Source code exfiltration            | Repository monitoring                 | Cloning of repositories outside of normal development workflow patterns                     |

### 5.4 Behavioral Analytics (Current and Planned)

| Control                                   | Status                         | Description                                                                                    |
| ----------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------- |
| After-hours access alerting               | Implemented                    | Alerts for system access outside defined business hours (configurable per user's time zone)    |
| Geographic anomaly detection              | Implemented                    | Alerts for access from unexpected geographic locations                                         |
| Access pattern baseline                   | Planned (as team grows)        | Establishment of normal access patterns per individual, with alerts for significant deviations |
| User and Entity Behavior Analytics (UEBA) | Planned (when team exceeds 10) | Automated behavioral analytics platform for pattern detection at scale                         |

## 6. Behavioral Indicators of Concern

The following behavioral indicators, when observed in combination or in context, may warrant further review. No single indicator constitutes evidence of an insider threat.

### 6.1 Technical Indicators

| Indicator                        | Concern Level | Description                                                                                                       |
| -------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------- |
| Unusual data access patterns     | Medium        | Accessing customer data, systems, or records outside of normal job responsibilities                               |
| After-hours system access        | Low           | Sustained or unusual access outside normal working hours (relevant for remote work across time zones)             |
| Bulk data exports or downloads   | High          | Large-scale data extraction that exceeds normal workflow requirements                                             |
| Repeated failed access attempts  | Medium        | Multiple attempts to access systems or data the individual is not authorized to use                               |
| Unauthorized tool installation   | Medium        | Installing data exfiltration tools, unauthorized VPN clients, or encrypted communication tools on Company devices |
| Disabling security controls      | High          | Disabling endpoint protection, logging, or monitoring on Company devices                                          |
| Access after notice of departure | High          | Increased data access or downloads after submitting a resignation                                                 |

### 6.2 Behavioral Indicators (Non-Technical)

| Indicator                       | Concern Level | Description                                                                                                                         |
| ------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Expressed dissatisfaction       | Low           | Consistent expressions of dissatisfaction with compensation, recognition, or company direction (in context, not isolated comments)  |
| Financial pressure              | Low           | Known significant financial difficulties (observed, not surveilled)                                                                 |
| Reluctance to take leave        | Low           | Reluctance to allow others to review or take over work responsibilities                                                             |
| Unauthorized external contacts  | Medium        | Unexplained contact with competitors, unauthorized parties, or entities that could benefit from Halogate's confidential information |
| Resistance to security controls | Medium        | Consistent pushback against security policies, monitoring, or access restrictions                                                   |

**Important:** Behavioral indicators are used only in combination with technical indicators and are never the sole basis for an investigation. Individual behavioral observations are not recorded unless they are part of a documented investigation.

## 7. Response Procedures

### 7.1 Response Workflow

```
1. Indicator detected (automated alert or human observation)
       ↓
2. Initial triage: Is this a false positive, a mistake, or potentially concerning?
       ↓
3a. False positive → Document and close
3b. Likely mistake → Address through normal management channels (education, reminder)
3c. Potentially concerning → Proceed to investigation
       ↓
4. Investigation initiated (see GOV-017 Investigation Process)
   - Evidence preservation
   - Scope assessment
   - Confidential handling
       ↓
5. Findings and determination
       ↓
6a. Unsubstantiated → Document and close, review controls
6b. Confirmed negligence → Disciplinary process (GOV-017), corrective action
6c. Confirmed malicious activity → Immediate access suspension, disciplinary process,
    potential law enforcement referral
6d. Confirmed compromise → Incident response, credential rotation, forensic analysis
```

### 7.2 Immediate Containment

When an active insider threat is confirmed or strongly suspected:

| Action                                                       | Timeline                                    | Owner         |
| ------------------------------------------------------------ | ------------------------------------------- | ------------- |
| Suspend the individual's system access                       | Immediately                                 | CEO / Founder |
| Preserve evidence (logs, files, device forensic image)       | Within 1 hour                               | CEO / Founder |
| Rotate all credentials the individual had access to          | Within 4 hours                              | CEO / Founder |
| Assess the scope of data accessed or exfiltrated             | Within 24 hours                             | CEO / Founder |
| Notify affected customers (if customer data was compromised) | Per incident response plan                  | CEO / Founder |
| Engage legal counsel                                         | Immediately for suspected criminal activity | CEO / Founder |

## 8. Escalation Path

### 8.1 Current Escalation Structure (3-Person Team)

| Level       | Escalation To          | Trigger                                                                                                    |
| ----------- | ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Level 1** | CEO / Founder          | Any technical indicator alert or behavioral concern                                                        |
| **Level 2** | External Legal Counsel | Confirmed or suspected insider threat involving data breach, criminal activity, or regulatory implications |
| **Level 3** | Law Enforcement        | Confirmed criminal activity (theft, fraud, sabotage) following legal counsel advice                        |
| **Level 4** | Regulatory Authorities | Confirmed data breach requiring mandatory notification                                                     |

### 8.2 Conflict of Interest

If the CEO / Founder is the subject of an insider threat investigation:

- The investigation is conducted by an independent external party (legal counsel, advisory board member, or contracted forensic investigator)
- The remaining team members may escalate directly to external legal counsel or the advisory board
- A confidential reporting channel is available for this purpose

## 9. Balancing Monitoring and Trust

### 9.1 Our Commitment

Halogate is committed to maintaining a workplace culture built on trust, transparency, and mutual respect. This insider threat program is designed to:

- **Protect, not surveil.** Our monitoring focuses on system access patterns and data flows, not on personal activities or communications.
- **Detect mistakes, not punish people.** The majority of insider threat detections will be accidental errors, and the response is education and correction, not discipline.
- **Be transparent.** Every team member knows what is monitored, how it is monitored, and why. There are no hidden tools or secret surveillance.
- **Respect privacy.** We do not monitor personal communications, personal devices (beyond Company data protection), or off-duty activities.

### 9.2 What We Monitor

| We Monitor                              | We Do Not Monitor                                             |
| --------------------------------------- | ------------------------------------------------------------- |
| System login events and session data    | Personal email or messaging                                   |
| Data access and download patterns       | Personal web browsing (on personal devices)                   |
| Administrative and privileged actions   | Social media activity                                         |
| Source code repository activity         | Off-duty activities                                           |
| Multi-tenant boundary access attempts   | Personal communications                                       |
| Failed access and authentication events | Physical location (beyond IP geolocation for access security) |

### 9.3 Employee Rights

- Team members have the right to know what monitoring is in place and to ask questions about it
- Team members have the right to review logs of their own activity upon request
- Team members have the right to report concerns about excessive or inappropriate monitoring through the whistleblower channel
- No adverse action will be taken against a team member who raises concerns about the insider threat program in good faith

## 10. Scaling Plan

As Halogate grows, the insider threat program will evolve:

### 10.1 Phase 1: Current (1-5 Team Members)

- CEO / Founder manages all insider threat functions
- Manual log review supplemented by automated alerts
- Focus on technical controls (logging, RBAC, MFA) over behavioral analytics
- All team members briefed on the program during onboarding

### 10.2 Phase 2: Growth (6-15 Team Members)

- Designate a Security Lead to manage day-to-day insider threat operations
- Implement automated access pattern baselines per individual
- Introduce regular (monthly) automated access review reports
- Expand DLP indicators to cover additional data channels
- Formalize the investigation process with a two-person investigation team

### 10.3 Phase 3: Scale (16-50 Team Members)

- Deploy a User and Entity Behavior Analytics (UEBA) platform
- Establish a formal Insider Threat Working Group with cross-functional membership
- Implement tiered monitoring based on access privilege level
- Introduce regular insider threat awareness training as part of the security awareness program
- Engage third-party forensic investigation capability on retainer

### 10.4 Phase 4: Enterprise (50+ Team Members)

- Dedicated Insider Threat Program Manager
- Integration with HR, Legal, and Compliance for holistic insider threat management
- Advanced analytics and machine learning-based detection
- Regular insider threat tabletop exercises
- Anonymous reporting hotline with third-party management

## 11. Program Review

### 11.1 Review Schedule

| Review Activity                               | Frequency                                   | Owner         |
| --------------------------------------------- | ------------------------------------------- | ------------- |
| Review of insider threat alerts and incidents | Monthly                                     | CEO / Founder |
| Review of technical control effectiveness     | Quarterly                                   | CEO / Founder |
| Full program review and update                | Annually                                    | CEO / Founder |
| Post-incident program review                  | After any confirmed insider threat incident | CEO / Founder |

### 11.2 Metrics

| Metric                                                                          | Target                     |
| ------------------------------------------------------------------------------- | -------------------------- |
| Time to detect anomalous access pattern                                         | < 24 hours                 |
| Time to investigate and triage an alert                                         | < 48 hours                 |
| Percentage of alerts that are false positives                                   | Track and reduce over time |
| Percentage of team members who have completed insider threat awareness briefing | 100%                       |
| Time to revoke access upon confirmed threat                                     | < 1 hour                   |

---

## 12. Related Documents

| Document                                     | Reference |
| -------------------------------------------- | --------- |
| Background Screening Policy                  | GOV-014   |
| Employment Security Terms Template           | GOV-015   |
| Confidentiality & NDA Agreement              | GOV-016   |
| Disciplinary Process for Security Violations | GOV-017   |
| Security Onboarding Checklist & Process      | GOV-018   |
| Security Exit/Offboarding Process            | GOV-019   |
| Contractor Security Management Policy        | GOV-020   |

---

## 13. Document Approval

| Role         | Name          | Signature         | Date           |
| ------------ | ------------- | ----------------- | -------------- |
| **Author**   | CEO / Founder | Geoffrey Madu Jr. | March 10, 2026 |
| **Approver** | CEO / Founder | Geoffrey Madu Jr. | March 10, 2026 |

By signing above, the approver confirms that this Insider Threat Program has been reviewed and is approved for implementation across Halogate

---

## 14. Version History

| Version | Date           | Author        | Changes                  |
| ------- | -------------- | ------------- | ------------------------ |
| 1.0     | March 10, 2026 | CEO / Founder | Initial program creation |
