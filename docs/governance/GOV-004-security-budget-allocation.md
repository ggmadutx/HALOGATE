# Security Budget Allocation

| Field                         | Detail                                                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-004                                                                                                                                                             |
| **Version**                   | 1.0                                                                                                                                                                 |
| **Classification**            | Internal — Confidential                                                                                                                                             |
| **Effective Date**            | February 6, 2026                                                                                                                                                    |
| **Next Review Date**          | February 6, 2027                                                                                                                                                    |
| **Fiscal Year**               | FY2026 (January 1, 2026 — December 31, 2026)                                                                                                                        |
| **Author**                    | CEO / Founder                                                                                                                                                       |
| **Approver**                  | CEO / Founder                                                                                                                                                       |
| **Owner**                     | Security Governance Committee                                                                                                                                       |
| **ISO 27001:2022 References** | Clause 5.1 (Leadership and commitment — resource provision), Clause 7.1 (Resources), A.5.1 (Policies for information security), A.5.4 (Management responsibilities) |
| **ISO 27701:2019 References** | Clause 5.3.1 (Leadership and commitment), Clause 5.5.1 (Resources)                                                                                                  |

---

## Table of Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Budget Allocation Principles](#3-budget-allocation-principles)
4. [FY2026 Security Budget Categories](#4-fy2026-security-budget-categories)
5. [Budget Summary](#5-budget-summary)
6. [Approval Authority for Security Expenditures](#6-approval-authority-for-security-expenditures)
7. [Emergency Spending Provisions](#7-emergency-spending-provisions)
8. [Budget Monitoring and Reporting](#8-budget-monitoring-and-reporting)
9. [Annual Review Process](#9-annual-review-process)
10. [Related Documents](#10-related-documents)
11. [Document Approval](#document-approval)
12. [Version History](#version-history)

---

## 1. Purpose

This document establishes the security budget allocation for Halogate for FY2026. It demonstrates management's commitment to providing adequate resources for information security and privacy management (ISO 27001 Clause 5.1, Clause 7.1) and provides a framework for the approval, tracking, and review of security-related expenditures.

As a three-person startup, Halogate's security budget reflects the reality of limited financial resources allocated with discipline toward the highest-impact security investments. We prioritize leveraging built-in platform security features (AWS native services, open-source tooling) and the security expertise within our team to maximize the effectiveness of every dollar spent.

## 2. Scope

This budget covers all expenditures directly related to the establishment, operation, maintenance, and improvement of Halogate's ISMS and PIMS, including:

- Cloud infrastructure security services
- Security tooling and software
- Security training and professional development
- Audit and certification activities
- Incident response preparedness
- Compliance and privacy program activities

This budget does not cover general IT infrastructure costs (compute, storage, networking) except where those costs are directly attributable to security controls.

## 3. Budget Allocation Principles

### 3.1 Industry Context

Industry benchmarks indicate that SaaS companies should allocate 10-15% of total IT spend to information security. For early-stage companies pursuing certification, this percentage is often higher during the establishment phase due to one-time certification costs.

### 3.2 Halogate's Approach

Halogate targets a security allocation of **12-15% of total IT spend** for FY2026, with the understanding that:

- A significant portion of our security capability is embedded in our cloud infrastructure (AWS) and is included in standard cloud costs rather than as separate line items
- Our platform is itself a compliance tool, and security is inherent to our product architecture
- The CEO's privacy and compliance expertise reduces the need for external consulting that other startups of our size would require
- FY2026 includes one-time certification preparation costs that will not recur annually

## 4. FY2026 Security Budget Categories

### 4.1 Cloud Security Services (AWS)

| Line Item           | Description                                                     | Estimated Annual Cost                    | Priority |
| ------------------- | --------------------------------------------------------------- | ---------------------------------------- | -------- |
| AWS KMS             | Customer BYOK key management, envelope encryption, key rotation | Variable based on key operations         | Critical |
| AWS WAF             | Web Application Firewall rules and request filtering            | Per AWS pricing                          | Critical |
| AWS GuardDuty       | Threat detection and continuous monitoring                      | Per AWS pricing                          | Critical |
| AWS Security Hub    | Centralized security findings aggregation                       | Per AWS pricing                          | High     |
| AWS Config          | Configuration compliance monitoring and change tracking         | Per AWS pricing                          | High     |
| AWS Macie           | PII discovery and data classification                           | Per AWS pricing                          | High     |
| AWS Inspector       | Automated vulnerability assessment                              | Per AWS pricing                          | High     |
| AWS CloudTrail      | API activity logging and audit trail                            | Per AWS pricing (management events free) | Critical |
| AWS Secrets Manager | Secure credential and secret storage                            | Per AWS pricing                          | Critical |

**Note:** AWS security service costs scale with usage and are billed as part of the overall AWS invoice. Individual service costs are tracked via AWS Cost Explorer with appropriate tagging.

### 4.2 Security Tooling

| Line Item                       | Description                                                        | Estimated Annual Cost                 | Priority |
| ------------------------------- | ------------------------------------------------------------------ | ------------------------------------- | -------- |
| ClamAV                          | Open-source antivirus/malware scanning for file uploads            | $0 (open-source)                      | Critical |
| Dependency scanning (npm audit) | Software composition analysis, vulnerability detection             | $0 (included with Node.js)            | Critical |
| SSL/TLS certificates            | Transport encryption for all endpoints                             | Included with infrastructure          | Critical |
| Code scanning / SAST            | Static application security testing (open-source or freemium tier) | $0 - $500/year                        | High     |
| Log aggregation and SIEM        | Centralized security event monitoring and alerting                 | $0 - $2,000/year (evaluated annually) | High     |
| Password manager (team)         | Secure credential sharing for team operations                      | $150 - $300/year                      | High     |
| Domain security (DNSSEC, DMARC) | Email authentication and domain protection                         | $0 - $100/year                        | Medium   |

### 4.3 Security Training and Professional Development

| Line Item                               | Description                                                  | Estimated Annual Cost | Priority |
| --------------------------------------- | ------------------------------------------------------------ | --------------------- | -------- |
| Security awareness training (all staff) | Annual security awareness training for all 3 team members    | $300 - $600/year      | Critical |
| Role-based security training            | Specialized training for technical and operational roles     | $500 - $1,500/year    | High     |
| Privacy professional development        | CIPP, CIPM, or equivalent privacy certifications for CEO/DPO | $1,000 - $3,000/year  | High     |
| Conference attendance                   | Security and compliance industry events (1-2 per year)       | $500 - $2,000/year    | Medium   |
| Phishing simulation                     | Periodic phishing awareness exercises                        | $0 - $500/year        | Medium   |

### 4.4 Audit and Certification

| Line Item                      | Description                                                                | Estimated Annual Cost | Priority |
| ------------------------------ | -------------------------------------------------------------------------- | --------------------- | -------- |
| SOC 2 Type 1 audit             | External audit engagement (Q3 2026 target)                                 | $15,000 - $30,000     | Critical |
| ISO 27001 certification audit  | Stage 1 and Stage 2 audits (Q4 2026 target)                                | $10,000 - $25,000     | Critical |
| ISO 27701 certification audit  | Audit against ISO 27701 extension (Q1 2027, cost may span FY2026/FY2027)   | $5,000 - $15,000      | Critical |
| Pre-audit readiness assessment | Gap assessment by external consultant prior to formal audits               | $3,000 - $8,000       | High     |
| Independent penetration test   | External penetration test (pre-certification requirement)                  | $5,000 - $15,000      | Critical |
| Internal audit program         | Internal audit execution (may be partially self-performed given team size) | $0 - $5,000           | High     |

**Note:** Certification costs are one-time establishment costs. Annual surveillance audits (post-certification) will be budgeted in FY2027 and beyond at reduced rates.

### 4.5 Incident Response Preparedness

| Line Item                        | Description                                                                                      | Estimated Annual Cost                        | Priority |
| -------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------- | -------- |
| Incident response retainer       | Pre-negotiated retainer with incident response firm for on-call forensic and response capability | $2,000 - $10,000/year                        | High     |
| Cyber insurance                  | Cyber liability insurance policy                                                                 | $2,000 - $5,000/year                         | High     |
| Legal counsel (security/privacy) | On-call access to legal counsel with data breach notification expertise                          | $1,000 - $5,000/year (retainer or as-needed) | Medium   |
| Tabletop exercise facilitation   | Annual incident response tabletop exercise                                                       | $0 - $2,000 (self-facilitated initially)     | Medium   |

### 4.6 Compliance and Privacy Program

| Line Item                            | Description                                                                | Estimated Annual Cost             | Priority |
| ------------------------------------ | -------------------------------------------------------------------------- | --------------------------------- | -------- |
| Privacy impact assessment tooling    | DPIA and PIA documentation and tracking                                    | $0 (built into Halogate platform) | Critical |
| Regulatory intelligence subscription | Monitoring service for regulatory changes affecting compliance obligations | $0 - $2,000/year                  | Medium   |
| Policy management                    | Document control and policy lifecycle management                           | $0 (built into Halogate platform) | Critical |

## 5. Budget Summary

### 5.1 FY2026 Estimated Ranges

| Category                                    | Low Estimate          | High Estimate         | Notes                                                           |
| ------------------------------------------- | --------------------- | --------------------- | --------------------------------------------------------------- |
| Cloud Security Services (AWS)               | Included in AWS spend | Included in AWS spend | Tracked via cost allocation tags                                |
| Security Tooling                            | $150                  | $3,400                | Leveraging open-source and freemium tools                       |
| Training & Professional Development         | $2,300                | $7,600                | Investment in team capability                                   |
| Audit & Certification                       | $38,000               | $98,000               | One-time certification establishment (largest FY2026 line item) |
| Incident Response Preparedness              | $5,000                | $22,000               | Risk transfer and preparedness                                  |
| Compliance & Privacy Program                | $0                    | $2,000                | Largely built into platform                                     |
| **Total (excluding embedded AWS security)** | **$45,450**           | **$133,000**          |                                                                 |

### 5.2 Budget Allocation as Percentage of IT Spend

Halogate targets security spending at 12-15% of total IT expenditure. The FY2026 allocation is weighted heavily toward certification costs, which are one-time investments. Post-certification annual security spend is expected to be 10-12% of IT spend, in line with industry benchmarks for mature SaaS companies.

### 5.3 Cost Optimization Strategies

Halogate employs the following strategies to maximize security return on investment:

1. **Built-in platform capabilities:** Our compliance platform itself provides policy management, risk assessment, audit logging, and privacy management at zero marginal cost
2. **AWS native security services:** Leveraging the extensive security service portfolio within our existing cloud provider relationship
3. **Open-source tooling:** ClamAV, npm audit, and other open-source security tools provide enterprise-grade capability at no licensing cost
4. **Internal expertise:** CEO's privacy and compliance expertise reduces external consulting dependency
5. **Combined audits:** Pursuing SOC 2 and ISO 27001 in close sequence to leverage overlapping evidence and reduce auditor time

## 6. Approval Authority for Security Expenditures

### 6.1 Standard Approval Thresholds

| Expenditure Amount | Approval Authority                                 | Documentation Required                                                                       |
| ------------------ | -------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Up to $500         | Any team member                                    | Expense report with security justification                                                   |
| $501 - $5,000      | Committee Chair (CEO)                              | Written request with business case                                                           |
| $5,001 - $25,000   | Committee Chair (CEO) with Committee review        | Formal procurement request, vendor evaluation, business case                                 |
| Above $25,000      | Committee Chair (CEO) with full Committee approval | Formal procurement process, competitive evaluation (when applicable), detailed business case |

### 6.2 Pre-Approved Expenditures

The following security expenditures are pre-approved within budgeted amounts and do not require per-transaction approval:

- AWS security service costs within the budgeted cloud spend
- Scheduled training enrollments within the training budget
- Subscription renewals for approved security tools
- Incident response retainer payments within the contracted amount

## 7. Emergency Spending Provisions

### 7.1 Emergency Security Spending Authority

In the event of an active security incident, imminent threat, or regulatory deadline, the following emergency spending authority applies:

| Situation                                                      | Authority                                         | Maximum Emergency Spend                   | Documentation Deadline                                         |
| -------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------- |
| Active security incident requiring external forensic support   | Committee Chair (CEO)                             | Up to 25% of total annual security budget | Within 5 business days of expenditure                          |
| Critical vulnerability requiring immediate vendor engagement   | Committee Chair (CEO)                             | Up to $10,000                             | Within 3 business days                                         |
| Regulatory compliance deadline with budget shortfall           | Committee Chair (CEO) with Committee notification | Up to 15% of total annual security budget | Within 10 business days                                        |
| Emergency tool or service procurement to address active threat | Any Committee member with CEO verbal approval     | Up to $2,500                              | Within 3 business days; CEO written ratification within 5 days |

### 7.2 Emergency Spending Process

1. **Identify urgency:** Determine that the expenditure cannot wait for the standard approval process
2. **Verbal approval:** Obtain verbal approval from the Committee Chair (CEO) if not already authorized
3. **Execute expenditure:** Proceed with procurement or engagement
4. **Document:** Complete formal documentation within the timeline specified above
5. **Report:** Include emergency expenditure in the next monthly security report
6. **Review:** Security Governance Committee reviews all emergency expenditures at the next scheduled meeting

## 8. Budget Monitoring and Reporting

### 8.1 Monthly Budget Review

- Actual expenditure vs. budget tracked monthly
- Variance analysis for any category exceeding 110% of monthly allocation
- Forecast adjustment for the remainder of the fiscal year
- Reported as part of the monthly Security Governance Committee meeting

### 8.2 Quarterly Budget Report

- Cumulative spend vs. annual budget by category
- Forecast to year-end
- Identification of underspend (potential reallocation) or overspend (budget adjustment needed)
- Included in the quarterly strategic report to the Committee

## 9. Annual Review Process

### 9.1 Budget Development Cycle

The annual security budget review follows this timeline:

| Activity                                             | Timeline                         |
| ---------------------------------------------------- | -------------------------------- |
| Current year performance review and lessons learned  | October                          |
| Threat landscape assessment and control gap analysis | October - November               |
| Next fiscal year budget proposal drafted             | November                         |
| Committee review and discussion                      | December                         |
| CEO approval of next fiscal year budget              | December                         |
| Budget effective                                     | January 1 of the new fiscal year |

### 9.2 Budget Adjustment Triggers

Mid-year budget adjustments may be initiated when:

- Actual expenditure exceeds budget by > 20% in any category
- A significant security incident requires unplanned investment
- Certification timeline changes affect audit-related expenditure timing
- New regulatory requirements create unplanned compliance costs
- Team growth necessitates additional security tooling or training
- A material change in threat landscape requires new security controls

## 10. Related Documents

| Document ID | Document Title                             |
| ----------- | ------------------------------------------ |
| GOV-001     | Security Governance Committee Charter      |
| GOV-002     | Risk Appetite Statement                    |
| GOV-003     | Security Metrics & KPI Framework           |
| GOV-005     | Management Responsibilities Acknowledgment |
| POL-001     | Information Security Policy                |
| POL-006     | Vendor Management Policy                   |

---

## Document Approval

### CEO / Founder Approval

I, the undersigned, as CEO and Founder of Halogate, hereby approve this Security Budget Allocation for FY2026. I commit to ensuring that adequate financial resources are provided to establish, implement, maintain, and continually improve the Information Security Management System and Privacy Information Management System.

| Field         | Detail                  |
| ------------- | ----------------------- |
| **Name**      | Geoffrey Madu Jr.       |
| **Title**     | CEO / Founder, Halogate |
| **Signature** | Geoffrey Madu Jr.       |
| **Date**      | February 6, 2026        |

---

## Version History

| Version | Date             | Author        | Changes                                   |
| ------- | ---------------- | ------------- | ----------------------------------------- |
| 1.0     | February 6, 2026 | CEO / Founder | Initial FY2026 security budget allocation |
