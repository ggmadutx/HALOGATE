# Information Security Governance Committee Charter

| Field                         | Detail                                                                                                                                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Document ID**               | GOV-001                                                                                                                                                                                                                                          |
| **Version**                   | 1.0                                                                                                                                                                                                                                              |
| **Classification**            | Internal                                                                                                                                                                                                                                         |
| **Effective Date**            | March 10, 2026                                                                                                                                                                                                                                   |
| **Next Review Date**          | March 10, 2027                                                                                                                                                                                                                                   |
| **Author**                    | CEO / Founder                                                                                                                                                                                                                                    |
| **Approver**                  | CEO / Founder                                                                                                                                                                                                                                    |
| **Owner**                     | Security Governance Committee                                                                                                                                                                                                                    |
| **ISO 27001:2022 References** | Clause 5.1 (Leadership and commitment), Clause 5.2 (Policy), Clause 5.3 (Organizational roles, responsibilities and authorities), Clause 9.3 (Management review), A.5.1 (Policies for information security), A.5.4 (Management responsibilities) |
| **ISO 27701:2019 References** | Clause 5.3.1 (Leadership and commitment), Clause 5.3.3 (Organizational roles), Clause 5.7.3 (Management review)                                                                                                                                  |

---

## Table of Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Membership](#3-membership)
4. [Meeting Cadence](#4-meeting-cadence)
5. [Decision-Making Authority](#5-decision-making-authority)
6. [Responsibilities](#6-responsibilities)
7. [Reporting and Communication](#7-reporting-and-communication)
8. [Success Metrics](#8-success-metrics)
9. [Charter Review](#9-charter-review)
10. [Related Documents](#10-related-documents)
11. [Document Approval](#document-approval)
12. [Version History](#version-history)

---

## 1. Purpose

This charter establishes the Security Governance Committee ("the Committee") for Halogate The Committee serves as the highest internal authority for information security and privacy governance, providing strategic direction, oversight, and accountability for the Information Security Management System (ISMS) and Privacy Information Management System (PIMS).

The Committee ensures that information security and privacy objectives are aligned with Halogate's business strategy, regulatory obligations, and the trust expectations of our customers in the Web3 and blockchain compliance space.

## 2. Scope

The Committee's authority and oversight extends to:

- All information assets owned, managed, or processed by Halogate
- The Halogate privacy compliance platform and its supporting infrastructure
- All cloud-hosted environments (AWS), including production, staging, and development
- All third-party services and integrations used in the delivery of Halogate's platform
- All personnel (employees, contractors, and temporary staff) with access to Halogate systems
- All regulatory compliance obligations across the 68+ frameworks supported by the platform

## 3. Membership

### 3.1 Composition

Given Halogate's current team size of three (3) persons, the Committee comprises all team members. This structure ensures full organizational visibility and shared accountability for security governance.

| Role          | Committee Title                   | Responsibilities                                                                               |
| ------------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| CEO / Founder | Committee Chair, ISMS Owner, DPO  | Sets strategic direction, final approval authority, chairs meetings, risk acceptance authority |
| Team Member 2 | Committee Member, Technical Lead  | Technical security oversight, architecture review, vulnerability management reporting          |
| Team Member 3 | Committee Member, Operations Lead | Operational security monitoring, incident response coordination, compliance tracking           |

### 3.2 Quorum

A quorum requires the presence of the Committee Chair (CEO) plus at least one (1) additional Committee member. Decisions affecting risk acceptance at the "High" or "Critical" level require the Chair's direct participation.

### 3.3 Scaling Provision

As Halogate grows, this charter will be amended to reflect additional members. The target composition for a scaled Committee (10+ employees) includes:

- CEO (Chair)
- Chief Technology Officer or equivalent
- Head of Compliance / DPO
- Head of Engineering
- External advisor (optional, non-voting)

Until such scaling occurs, all three team members serve as full voting members.

## 4. Meeting Cadence

### 4.1 Initial Phase (First 12 Months from Effective Date)

- **Frequency:** Monthly
- **Duration:** 60 minutes minimum
- **Format:** In-person or video conference
- **Scheduling:** First Wednesday of each calendar month

Monthly cadence during the establishment phase ensures the ISMS and PIMS receive adequate attention during formative policy development, initial risk assessments, and certification preparation (SOC 2 Type 1 targeted Q3 2026, ISO 27001 targeted Q4 2026, ISO 27701 targeted Q1 2027).

### 4.2 Established Phase (After 12 Months)

- **Frequency:** Quarterly
- **Duration:** 90 minutes minimum
- **Format:** In-person or video conference
- **Scheduling:** First Wednesday of the first month of each quarter (January, April, July, October)

### 4.3 Ad-Hoc Meetings

The Committee Chair may convene ad-hoc meetings at any time in response to:

- Security incidents classified as "High" or "Critical" severity
- Significant changes to the threat landscape affecting Halogate or its customers
- Major regulatory changes impacting the platform's compliance posture
- Customer security events requiring executive-level coordination
- Pre-audit preparation activities
- Material changes to Halogate's risk profile

### 4.4 Meeting Administration

- **Agenda:** Distributed at least 48 hours prior to scheduled meetings
- **Minutes:** Recorded by a designated Committee member (rotating responsibility)
- **Minutes Distribution:** Within 5 business days of the meeting
- **Minutes Retention:** Minimum 3 years, stored in the governance document repository

## 5. Decision-Making Authority

### 5.1 Authority Scope

The Committee has authority to:

1. **Approve and amend** all information security and privacy policies
2. **Accept residual risks** within defined thresholds (see GOV-002 Risk Appetite Statement)
3. **Allocate resources** for security initiatives within approved budgets (see GOV-004 Security Budget Allocation)
4. **Commission** internal and external security assessments, audits, and penetration tests
5. **Direct corrective actions** in response to security incidents, audit findings, or compliance gaps
6. **Approve exceptions** to security policies with documented justification, compensating controls, and expiration dates
7. **Prioritize** security investments and risk treatment plans
8. **Review and approve** the organization's risk treatment plan and Statement of Applicability (SoA)

### 5.2 Decision-Making Process

- **Consensus preferred:** The Committee operates on a consensus basis for routine decisions
- **Majority vote:** Where consensus cannot be achieved, decisions require a simple majority of voting members present
- **Chair override:** The Committee Chair (CEO) retains final decision authority where a majority vote produces a tie or in time-critical situations requiring immediate action
- **Documented dissent:** Any Committee member may request that their dissenting opinion be recorded in the meeting minutes

### 5.3 Escalation Path

| Situation                                    | Escalation Action                                                                                           |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Unresolved risk disagreement                 | Chair makes final determination; dissent documented                                                         |
| Risk above organizational appetite           | Chair determines whether to accept with documented justification or escalate to external advisors/board     |
| Active security incident (Critical)          | Chair invokes Incident Response Plan; Committee convenes within 4 hours                                     |
| Regulatory inquiry or enforcement action     | Chair engages external legal counsel; Committee convenes within 24 hours                                    |
| Budget request exceeding approved allocation | Chair approves emergency spend up to 25% overage; greater amounts require documented business justification |

## 6. Responsibilities

### 6.1 Policy Governance

- Review and approve all ISMS and PIMS policies at least annually
- Ensure policies remain aligned with ISO 27001:2022 and ISO 27701:2019 requirements
- Monitor policy compliance and effectiveness
- Approve policy exceptions and track their expiration

### 6.2 Risk Oversight

- Review the organizational risk register quarterly
- Evaluate risk treatment plan progress
- Approve risk acceptance decisions within defined thresholds
- Monitor emerging threats relevant to Halogate's operational environment (cloud infrastructure, blockchain/Web3, SaaS delivery)
- Review third-party and supply chain risk assessments

### 6.3 Incident Review

- Review all security incidents classified as "Medium" severity or above
- Approve post-incident review reports and corrective actions
- Track remediation of incident-related findings to closure
- Evaluate incident trends for systemic issues
- Review and approve updates to the Incident Response Plan

### 6.4 Compliance Monitoring

- Monitor progress toward certification milestones:
  - SOC 2 Type 1 (target: Q3 2026)
  - ISO 27001:2022 certification (target: Q4 2026)
  - ISO 27701:2019 certification (target: Q1 2027)
- Review internal audit results and management review outputs
- Track closure of audit findings and non-conformities
- Monitor regulatory developments affecting Halogate's compliance obligations
- Review the Statement of Applicability (SoA) for accuracy and completeness

### 6.5 Security Metrics Review

- Review security KPIs and operational metrics (see GOV-003 Security Metrics & KPI Framework)
- Evaluate metric trends against established thresholds
- Direct corrective actions when metrics fall outside acceptable ranges
- Report security posture to stakeholders as required

### 6.6 Resource and Budget Oversight

- Review security budget allocation and expenditure (see GOV-004 Security Budget Allocation)
- Approve security-related procurement decisions
- Ensure adequate resources are allocated to maintain the ISMS and PIMS
- Evaluate return on security investment

## 7. Reporting and Communication

### 7.1 Internal Reporting (Downward Communication)

The Committee produces the following reports and ensures all team members are informed of security governance activities:

| Report                      | Frequency   | Audience                                     |
| --------------------------- | ----------- | -------------------------------------------- |
| Meeting minutes             | Per meeting | All Committee members, governance repository |
| Security posture summary    | Monthly     | All team members                             |
| Risk register status        | Quarterly   | Committee, audit evidence repository         |
| Policy review status        | Annually    | Committee, audit evidence repository         |
| ISMS/PIMS management review | Annually    | Committee, certification body (as required)  |

Downward communication mechanisms include:

- Distribution of meeting minutes to all team members within 5 business days
- Immediate notification of policy changes, new security requirements, or changes to security procedures
- Monthly security posture briefing summarizing current threat landscape, open risks, and control status
- Ad-hoc alerts for emerging threats, zero-day vulnerabilities, or incidents affecting operations

### 7.2 Upward Communication (Board, Investors, and Stakeholders)

The Committee Chair (CEO) is responsible for communicating security governance matters to external stakeholders:

| Audience                      | Content                                                                                   | Frequency                                 |
| ----------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------- |
| Board of Advisors / Investors | Security posture summary, certification progress, material risk changes, incident summary | Quarterly (aligned with investor updates) |
| Customers (via Trust Center)  | Certification status, security architecture overview, compliance posture                  | Updated as changes occur                  |
| Regulatory authorities        | Breach notifications, compliance filings, DPA inquiries                                   | As required by applicable law             |
| Insurance providers           | Security posture updates, incident history, control attestations                          | Annually or as requested                  |

Upward reporting escalation triggers:

- Any security incident rated "High" or "Critical" — reported to investors within 72 hours
- Material changes to risk profile — reported at next scheduled investor communication
- Certification milestone achieved or missed — reported within 5 business days
- Regulatory inquiry or enforcement action — reported immediately

### 7.3 External Communication Authorization

The Committee authorizes external security communications including:

- Customer security questionnaire responses
- Trust Center updates
- Certification status communications
- Regulatory notifications (as required by applicable law)
- Breach notifications (in accordance with the Incident Response Plan and applicable regulations)

All external communications regarding Halogate's security posture require Committee Chair (CEO) approval before release.

## 8. Success Metrics

The Committee's effectiveness is measured by the following indicators:

| Metric                                             | Target                            | Measurement Frequency |
| -------------------------------------------------- | --------------------------------- | --------------------- |
| Scheduled meetings held vs. planned                | 100%                              | Quarterly             |
| Policies reviewed within scheduled cycle           | 100%                              | Annually              |
| Risk register reviewed and updated                 | Current within 30 days            | Quarterly             |
| Audit findings closed within target timeframes     | ≥ 90%                             | Quarterly             |
| Security incidents reviewed within 5 business days | 100%                              | Per incident          |
| Certification milestones met on schedule           | Per roadmap                       | Per milestone         |
| Security KPI thresholds maintained                 | ≥ 85% of KPIs in acceptable range | Monthly               |

## 9. Charter Review

### 9.1 Scheduled Review

This charter shall be reviewed at least annually by the Committee, or more frequently if warranted by:

- Significant organizational changes (e.g., team growth beyond 5 persons, new leadership)
- Changes to the ISMS or PIMS scope
- Regulatory or certification requirements
- Lessons learned from security incidents or audits

### 9.2 Amendment Process

Amendments to this charter require:

1. Proposal by any Committee member
2. Discussion at a scheduled or ad-hoc Committee meeting
3. Approval by the Committee Chair (CEO)
4. Updated version published to the governance document repository
5. Communication of changes to all team members

## 10. Related Documents

| Document ID | Document Title                             |
| ----------- | ------------------------------------------ |
| GOV-002     | Risk Appetite Statement                    |
| GOV-003     | Security Metrics & KPI Framework           |
| GOV-004     | Security Budget Allocation                 |
| GOV-005     | Management Responsibilities Acknowledgment |
| POL-001     | Information Security Policy                |
| POL-006     | Vendor Management Policy                   |

---

## Document Approval

### CEO / Founder Approval

I, the undersigned, as CEO and Founder of Halogate, hereby approve this Security Governance Committee Charter. By this approval, I affirm my commitment to providing the leadership, resources, and organizational support necessary for effective information security and privacy governance.

| Field         | Detail                  |
| ------------- | ----------------------- |
| **Name**      | Geoffrey Madu Jr.       |
| **Title**     | CEO / Founder, Halogate |
| **Signature** | Geoffrey Madu Jr.       |
| **Date**      | March 10, 2026          |

---

## Version History

| Version | Date           | Author        | Changes                       |
| ------- | -------------- | ------------- | ----------------------------- |
| 1.0     | March 10, 2026 | CEO / Founder | Initial charter establishment |
