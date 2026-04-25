# Security Metrics & KPI Framework

| Field                         | Detail                                                                                                                                                                                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-003                                                                                                                                                                                                                                                  |
| **Version**                   | 1.0                                                                                                                                                                                                                                                      |
| **Classification**            | Internal                                                                                                                                                                                                                                                 |
| **Effective Date**            | February 6, 2026                                                                                                                                                                                                                                         |
| **Next Review Date**          | February 6, 2027                                                                                                                                                                                                                                         |
| **Author**                    | CEO / Founder                                                                                                                                                                                                                                            |
| **Approver**                  | CEO / Founder                                                                                                                                                                                                                                            |
| **Owner**                     | Security Governance Committee                                                                                                                                                                                                                            |
| **ISO 27001:2022 References** | Clause 6.2 (Information security objectives and planning to achieve them), Clause 9.1 (Monitoring, measurement, analysis and evaluation), Clause 9.3 (Management review), Clause 10.1 (Continual improvement), A.5.1 (Policies for information security) |
| **ISO 27701:2019 References** | Clause 5.4.2 (Privacy objectives), Clause 5.6.1 (Monitoring, measurement, analysis and evaluation), Clause 5.7.3 (Management review)                                                                                                                     |

---

## Table of Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Dashboard KPIs](#3-dashboard-kpis)
4. [Operational Metrics](#4-operational-metrics)
5. [Strategic Metrics](#5-strategic-metrics)
6. [Privacy and Data Protection Metrics](#6-privacy-and-data-protection-metrics)
7. [Blockchain-Specific Metrics](#7-blockchain-specific-metrics)
8. [Platform Metrics](#8-platform-metrics)
9. [Reporting Cadence](#9-reporting-cadence)
10. [Thresholds and Escalation Triggers](#10-thresholds-and-escalation-triggers)
11. [Data Collection and Integrity](#11-data-collection-and-integrity)
12. [Continual Improvement](#12-continual-improvement)
13. [Related Documents](#13-related-documents)
14. [Document Acknowledgment](#document-acknowledgment)
15. [Version History](#version-history)

---

## 1. Purpose

This framework defines the security and privacy metrics that Halogate monitors to evaluate the effectiveness of its Information Security Management System (ISMS) and Privacy Information Management System (PIMS). It establishes Key Performance Indicators (KPIs), operational metrics, strategic metrics, reporting cadences, and escalation thresholds.

Effective measurement is essential to demonstrate continual improvement (ISO 27001 Clause 10.1) and to provide the Security Governance Committee with actionable data for decision-making.

## 2. Scope

This framework applies to all information security and privacy controls, processes, and activities within the ISMS and PIMS scope, including:

- Technical security controls deployed on the Halogate platform
- Operational security processes managed by the team
- Compliance and certification activities
- Third-party and vendor security management
- Privacy and data protection activities

## 3. Dashboard KPIs

These are the primary indicators reviewed at every Security Governance Committee meeting. Each KPI has a defined target, acceptable range, and escalation threshold.

### 3.1 Vulnerability Remediation Time

| Attribute                | Detail                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------- |
| **Definition**           | Mean time from vulnerability detection to verified remediation, segmented by severity |
| **Data Source**          | `security_scan_results` table, npm audit reports, penetration test findings           |
| **Measurement**          | Calendar days from detection timestamp to remediation verification                    |
| **Targets**              | Critical: ≤ 1 day, High: ≤ 7 days, Medium: ≤ 30 days, Low: ≤ 90 days                  |
| **Acceptable Range**     | Within 120% of target (e.g., Critical: ≤ 1.2 days)                                    |
| **Escalation Threshold** | Any Critical vulnerability open > 24 hours; any High vulnerability open > 10 days     |
| **Reporting Frequency**  | Monthly                                                                               |
| **Owner**                | Technical Lead                                                                        |

### 3.2 Incident Response Time

| Attribute                | Detail                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| **Definition**           | Time from incident detection to initial triage and containment                                |
| **Data Source**          | Incident response logs, Breach Sentinel alerts, security event logs                           |
| **Measurement**          | Hours from first alert to documented triage completion                                        |
| **Targets**              | Critical incidents: ≤ 4 hours, High: ≤ 8 hours, Medium: ≤ 24 hours, Low: ≤ 72 hours           |
| **Acceptable Range**     | Within 150% of target                                                                         |
| **Escalation Threshold** | Any Critical incident not triaged within 4 hours; pattern of missed targets (3+ in a quarter) |
| **Reporting Frequency**  | Monthly (per-incident for Critical/High)                                                      |
| **Owner**                | Operations Lead                                                                               |

### 3.3 Access Review Completion Rate

| Attribute                | Detail                                                       |
| ------------------------ | ------------------------------------------------------------ |
| **Definition**           | Percentage of access reviews completed on schedule           |
| **Data Source**          | Access review records, RBAC configuration logs, audit trail  |
| **Measurement**          | (Completed reviews / Scheduled reviews) x 100                |
| **Target**               | 100% of scheduled reviews completed within the review period |
| **Acceptable Range**     | ≥ 95%                                                        |
| **Escalation Threshold** | Below 90% or any privileged access review missed entirely    |
| **Reporting Frequency**  | Quarterly                                                    |
| **Owner**                | Operations Lead                                              |

### 3.4 Security Training Completion Rate

| Attribute                | Detail                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of team members who have completed required security awareness training within the designated period |
| **Data Source**          | Training completion records                                                                                     |
| **Measurement**          | (Team members with current training / Total team members) x 100                                                 |
| **Target**               | 100% within 30 days of onboarding; 100% annual refresher completion                                             |
| **Acceptable Range**     | 100% (no acceptable deviation for a 3-person team)                                                              |
| **Escalation Threshold** | Any team member overdue by more than 14 days                                                                    |
| **Reporting Frequency**  | Quarterly                                                                                                       |
| **Owner**                | Committee Chair (CEO)                                                                                           |

### 3.5 Compliance Score

| Attribute                | Detail                                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------- |
| **Definition**           | Aggregate compliance posture score across targeted certification frameworks (ISO 27001, ISO 27701, SOC 2) |
| **Data Source**          | Compliance assessment results, control implementation status, audit findings                              |
| **Measurement**          | (Implemented controls / Total applicable controls) x 100, weighted by control criticality                 |
| **Target**               | ≥ 80% by Q3 2026 (pre-SOC 2), ≥ 90% by Q4 2026 (pre-ISO 27001), ≥ 95% at certification                    |
| **Acceptable Range**     | Within 5 percentage points of target for current quarter                                                  |
| **Escalation Threshold** | Score drops > 5 points from previous measurement; score below 70%                                         |
| **Reporting Frequency**  | Monthly                                                                                                   |
| **Owner**                | Committee Chair (CEO)                                                                                     |

## 4. Operational Metrics

These metrics provide operational visibility into day-to-day security posture and are reviewed monthly.

### 4.1 Mean Time to Detect (MTTD)

| Attribute              | Detail                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| **Definition**         | Average time from security event occurrence to detection                                               |
| **Data Source**        | Security event logs, Breach Sentinel detection timestamps, audit logs                                  |
| **Target**             | ≤ 1 hour for automated detection; ≤ 24 hours for manual detection                                      |
| **Current Capability** | Breach Sentinel provides real-time automated monitoring; audit logging captures all data access events |
| **Owner**              | Technical Lead                                                                                         |

### 4.2 Mean Time to Respond (MTTR)

| Attribute       | Detail                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------- |
| **Definition**  | Average time from detection to initial response action (containment, investigation initiation) |
| **Data Source** | Incident response logs, alert acknowledgment timestamps                                        |
| **Target**      | ≤ 4 hours for Critical, ≤ 8 hours for High, ≤ 24 hours for Medium                              |
| **Owner**       | Operations Lead                                                                                |

### 4.3 Patch Compliance Rate

| Attribute                | Detail                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of systems and dependencies with current security patches applied within defined remediation windows |
| **Data Source**          | Dependency scan results, infrastructure patch status, `security_scan_results` table                             |
| **Measurement**          | (Patched components within SLA / Total components requiring patches) x 100                                      |
| **Target**               | ≥ 95% within defined remediation windows                                                                        |
| **Acceptable Range**     | ≥ 90%                                                                                                           |
| **Escalation Threshold** | Below 85% or any critical patch not applied within SLA                                                          |
| **Owner**                | Technical Lead                                                                                                  |

### 4.4 Security Event Volume

| Attribute                | Detail                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| **Definition**           | Total count of security events by category and severity, tracked for trend analysis                                 |
| **Data Source**          | Security event logs, AWS CloudWatch, WAF logs, GuardDuty findings                                                   |
| **Categories**           | Authentication failures, unauthorized access attempts, malware detections, policy violations, configuration changes |
| **Target**               | No specific volume target; focus on trend analysis and anomaly detection                                            |
| **Escalation Threshold** | Volume increase > 200% from 30-day rolling average in any category; any new event category not previously observed  |
| **Owner**                | Technical Lead                                                                                                      |

### 4.5 Backup Success Rate

| Attribute                | Detail                                                                        |
| ------------------------ | ----------------------------------------------------------------------------- |
| **Definition**           | Percentage of scheduled backups completed successfully                        |
| **Data Source**          | Backup job logs, PostgreSQL backup records                                    |
| **Target**               | 100%                                                                          |
| **Acceptable Range**     | ≥ 99%                                                                         |
| **Escalation Threshold** | Any failed backup not retried within 4 hours; two consecutive backup failures |
| **Owner**                | Technical Lead                                                                |

### 4.6 Multi-Tenant Isolation Validation

| Attribute                | Detail                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------- |
| **Definition**           | Results of automated and manual cross-tenant access testing                        |
| **Data Source**          | Automated isolation tests, penetration test results, code review findings          |
| **Target**               | Zero cross-tenant access violations                                                |
| **Escalation Threshold** | Any confirmed or suspected cross-tenant access event (immediate escalation to CEO) |
| **Owner**                | Technical Lead                                                                     |

## 5. Strategic Metrics

These metrics track longer-term security program maturity and are reviewed quarterly by the Security Governance Committee.

### 5.1 Risk Treatment Plan Completion

| Attribute                | Detail                                                                            |
| ------------------------ | --------------------------------------------------------------------------------- |
| **Definition**           | Percentage of risk treatment actions completed within their planned timelines     |
| **Data Source**          | Risk register, risk treatment plan tracking                                       |
| **Measurement**          | (Completed treatment actions on schedule / Total planned treatment actions) x 100 |
| **Target**               | ≥ 85% on-schedule completion                                                      |
| **Acceptable Range**     | ≥ 75%                                                                             |
| **Escalation Threshold** | Below 70% or any Critical risk treatment overdue by > 30 days                     |
| **Owner**                | Committee Chair (CEO)                                                             |

### 5.2 Audit Finding Closure Rate

| Attribute                | Detail                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of internal and external audit findings closed within target remediation timeframes |
| **Data Source**          | Audit finding tracker, corrective action records                                               |
| **Measurement**          | (Findings closed within target / Total findings) x 100                                         |
| **Targets**              | Critical findings: closed within 30 days, High: 60 days, Medium: 90 days, Low: 180 days        |
| **Target Rate**          | ≥ 90% closed within target timeframes                                                          |
| **Escalation Threshold** | Below 80% or any Critical finding open > 45 days                                               |
| **Owner**                | Committee Chair (CEO)                                                                          |

### 5.3 ISMS/PIMS Maturity Score

| Attribute             | Detail                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| **Definition**        | Overall maturity assessment of the ISMS and PIMS against ISO 27001:2022 and ISO 27701:2019 requirements |
| **Data Source**       | Self-assessment results, internal audit findings, gap analysis                                          |
| **Measurement Scale** | Level 1 (Initial) through Level 5 (Optimized), assessed per domain                                      |
| **Target**            | Level 3 (Defined) across all domains by Q4 2026; Level 4 (Managed) in technical control domains         |
| **Owner**             | Committee Chair (CEO)                                                                                   |

### 5.4 Certification Milestone Progress

| Attribute                | Detail                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| **Definition**           | Progress toward planned certification milestones                                                                 |
| **Milestones**           | SOC 2 Type 1 (Q3 2026), ISO 27001 (Q4 2026), ISO 27701 (Q1 2027)                                                 |
| **Measurement**          | Percentage of pre-certification requirements completed                                                           |
| **Target**               | On-track per quarterly roadmap checkpoints                                                                       |
| **Escalation Threshold** | More than 30 days behind any milestone; gap analysis reveals > 20% unaddressed controls within 90 days of target |
| **Owner**                | Committee Chair (CEO)                                                                                            |

### 5.5 Security Policy Coverage

| Attribute            | Detail                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Definition**       | Percentage of ISO 27001:2022 and ISO 27701:2019 required policies that are documented, approved, and current |
| **Data Source**      | Policy management system, document control records                                                           |
| **Target**           | 100% of required policies documented and approved by Q3 2026                                                 |
| **Acceptable Range** | ≥ 90%                                                                                                        |
| **Owner**            | Committee Chair (CEO)                                                                                        |

## 6. Privacy and Data Protection Metrics

These metrics track the effectiveness of Halogate's privacy program and PIMS. They are reviewed monthly and reported to the Security Governance Committee quarterly.

### 6.1 DSAR Response Time

| Attribute                | Detail                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Definition**           | Time from receipt of a Data Subject Access Request (DSAR) to completion of response                                                                                  |
| **Data Source**          | DSAR management system, platform DSAR automation logs                                                                                                                |
| **Measurement**          | Calendar days from DSAR receipt timestamp to verified response delivery                                                                                              |
| **Targets**              | Acknowledgment: ≤ 3 business days. Full response: ≤ 30 calendar days (GDPR standard). Complex requests requiring extension: documented justification within 30 days. |
| **Acceptable Range**     | 100% within statutory deadlines (no acceptable deviation)                                                                                                            |
| **Escalation Threshold** | Any DSAR approaching 25 calendar days without substantive progress; any DSAR exceeding statutory deadline                                                            |
| **Reporting Frequency**  | Monthly                                                                                                                                                              |
| **Owner**                | Committee Chair (CEO / DPO)                                                                                                                                          |

### 6.2 Consent Management Rates

| Attribute                | Detail                                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of data processing activities with valid, documented consent (where consent is the legal basis) |
| **Data Source**          | Consent management system, processing activity register, cookie consent logs                               |
| **Measurement**          | (Processing activities with valid consent records / Total consent-based processing activities) x 100       |
| **Target**               | 100% of consent-based processing activities have current, valid consent records                            |
| **Acceptable Range**     | ≥ 98%                                                                                                      |
| **Escalation Threshold** | Below 95% or any processing activity discovered without required consent                                   |
| **Reporting Frequency**  | Monthly                                                                                                    |
| **Owner**                | Committee Chair (CEO / DPO)                                                                                |

### 6.3 Data Breach Notification Compliance

| Attribute                | Detail                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **Definition**           | Percentage of notifiable data breaches reported to supervisory authorities and affected individuals within statutory deadlines |
| **Data Source**          | Incident response records, breach notification logs, regulatory correspondence                                                 |
| **Measurement**          | (Breaches notified within deadline / Total notifiable breaches) x 100                                                          |
| **Target**               | 100% compliance with all notification deadlines (GDPR: 72 hours to authority; without undue delay to individuals)              |
| **Acceptable Range**     | 100% (no acceptable deviation)                                                                                                 |
| **Escalation Threshold** | Any notifiable breach approaching 48 hours without notification decision                                                       |
| **Reporting Frequency**  | Per incident (immediate); summary monthly                                                                                      |
| **Owner**                | Committee Chair (CEO / DPO)                                                                                                    |

### 6.4 Privacy Impact Assessment Completion

| Attribute                | Detail                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of high-risk processing activities with completed Privacy Impact Assessments (PIAs/DPIAs) |
| **Data Source**          | PIA register, processing activity register, change management records                                |
| **Measurement**          | (High-risk activities with completed PIA / Total high-risk processing activities) x 100              |
| **Target**               | 100% of high-risk processing activities have a current PIA                                           |
| **Acceptable Range**     | 100% (regulatory requirement)                                                                        |
| **Escalation Threshold** | Any new high-risk processing activity initiated without PIA                                          |
| **Reporting Frequency**  | Quarterly                                                                                            |
| **Owner**                | Committee Chair (CEO / DPO)                                                                          |

### 6.5 Data Retention Compliance

| Attribute                | Detail                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of data categories with documented retention periods that are actively enforced    |
| **Data Source**          | Data retention schedule, automated retention enforcement logs, crypto-shredding records       |
| **Measurement**          | (Data categories with enforced retention / Total data categories in retention schedule) x 100 |
| **Target**               | ≥ 95% of data categories have automated retention enforcement                                 |
| **Acceptable Range**     | ≥ 90%                                                                                         |
| **Escalation Threshold** | Below 85% or any PII data category retained beyond defined retention period                   |
| **Reporting Frequency**  | Quarterly                                                                                     |
| **Owner**                | Operations Lead                                                                               |

## 7. Blockchain-Specific Metrics

These metrics address the unique security and compliance requirements of Halogate's blockchain compliance market.

### 7.1 Smart Contract Audit Coverage

| Attribute                | Detail                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of customer blockchain integrations with verified smart contract security audits on file         |
| **Data Source**          | Customer compliance records, smart contract audit registry, Chain Evidence Mesh data                        |
| **Measurement**          | (Customer integrations with verified audit reports / Total customer blockchain integrations) x 100          |
| **Target**               | 100% of customer integrations involving smart contracts have audit reports on file                          |
| **Acceptable Range**     | ≥ 90% (with documented exceptions for low-risk or non-custodial integrations)                               |
| **Escalation Threshold** | Any customer integration processing financial transactions or PII via smart contract without audit coverage |
| **Reporting Frequency**  | Quarterly                                                                                                   |
| **Owner**                | Technical Lead                                                                                              |

### 7.2 Key Ceremony Compliance

| Attribute                | Detail                                                                                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of cryptographic key ceremonies (generation, rotation, revocation, destruction) performed in accordance with documented key ceremony procedures |
| **Data Source**          | AWS KMS audit logs, key ceremony documentation, BYOK enrollment records                                                                                    |
| **Measurement**          | (Compliant key ceremonies / Total key ceremonies performed) x 100                                                                                          |
| **Target**               | 100% compliance with key ceremony procedures                                                                                                               |
| **Acceptable Range**     | 100% (no acceptable deviation — key management is zero-tolerance risk area)                                                                                |
| **Escalation Threshold** | Any key ceremony performed without proper documentation or authorization                                                                                   |
| **Reporting Frequency**  | Per ceremony (immediate); summary quarterly                                                                                                                |
| **Owner**                | Technical Lead                                                                                                                                             |

### 7.3 Crypto-Shredding Effectiveness

| Attribute                | Detail                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| **Definition**           | Percentage of data erasure requests fulfilled via crypto-shredding with verified key destruction |
| **Data Source**          | Crypto-shredding execution logs, key destruction certificates, DSAR completion records           |
| **Measurement**          | (Verified crypto-shredding operations / Total erasure requests requiring crypto-shredding) x 100 |
| **Target**               | 100% of crypto-shredding operations verified with key destruction evidence                       |
| **Acceptable Range**     | 100% (regulatory and contractual requirement)                                                    |
| **Escalation Threshold** | Any crypto-shredding operation without verified key destruction                                  |
| **Reporting Frequency**  | Per operation; summary quarterly                                                                 |
| **Owner**                | Technical Lead                                                                                   |

### 7.4 Regulatory Framework Currency

| Attribute                | Detail                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------ |
| **Definition**           | Time from regulatory framework update publication to platform control library update                   |
| **Data Source**          | Regulatory intelligence feeds, control library version history, framework update logs                  |
| **Measurement**          | Calendar days from official publication to platform update deployment                                  |
| **Target**               | ≤ 30 days for major framework updates (MiCA, GENIUS Act, GDPR amendments); ≤ 90 days for minor updates |
| **Acceptable Range**     | Within 150% of target                                                                                  |
| **Escalation Threshold** | Any major framework update not reflected in platform within 45 days                                    |
| **Reporting Frequency**  | Monthly                                                                                                |
| **Owner**                | Committee Chair (CEO)                                                                                  |

## 8. Platform Metrics

These metrics measure the security posture of the Halogate platform itself.

### 8.1 Platform Uptime

| Attribute                | Detail                                                                           |
| ------------------------ | -------------------------------------------------------------------------------- |
| **Definition**           | Percentage of time the Halogate platform is available and operational            |
| **Data Source**          | AWS CloudWatch, health check monitoring, circuit breaker state logs              |
| **Measurement**          | (Total minutes - Unplanned downtime minutes) / Total minutes x 100               |
| **Target**               | ≥ 99.5% monthly uptime (excludes scheduled maintenance windows)                  |
| **Acceptable Range**     | ≥ 99.0%                                                                          |
| **Escalation Threshold** | Below 99.0% in any calendar month; any single unplanned outage exceeding 4 hours |
| **Reporting Frequency**  | Monthly                                                                          |
| **Owner**                | Technical Lead                                                                   |

### 8.2 Encryption Coverage

| Attribute                | Detail                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of data assets (at rest and in transit) protected by encryption meeting organizational standards |
| **Data Source**          | AWS KMS usage reports, TLS certificate inventory, database encryption status, S3 bucket encryption audit    |
| **Measurement**          | (Encrypted data assets / Total data assets) x 100, measured separately for at-rest and in-transit           |
| **Target**               | 100% encryption at rest (AES-256 or equivalent); 100% encryption in transit (TLS 1.2 or higher)             |
| **Acceptable Range**     | 100% (no acceptable deviation)                                                                              |
| **Escalation Threshold** | Any data asset or communication channel identified without proper encryption                                |
| **Reporting Frequency**  | Monthly                                                                                                     |
| **Owner**                | Technical Lead                                                                                              |

### 8.3 Access Control Compliance

| Attribute                | Detail                                                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **Definition**           | Percentage of user accounts and service accounts with access levels conforming to RBAC policy and least privilege principle |
| **Data Source**          | RBAC configuration audit, access review results, privilege escalation logs                                                  |
| **Measurement**          | (Compliant accounts / Total accounts) x 100                                                                                 |
| **Target**               | 100% of accounts conform to assigned RBAC roles with no unauthorized privilege escalation                                   |
| **Acceptable Range**     | ≥ 98%                                                                                                                       |
| **Escalation Threshold** | Any unauthorized privilege escalation detected; any account with access exceeding role requirements after review            |
| **Reporting Frequency**  | Quarterly                                                                                                                   |
| **Owner**                | Operations Lead                                                                                                             |

## 9. Reporting Cadence

### 9.1 Monthly Operational Report

| Attribute        | Detail                                                                                                                      |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Content**      | Dashboard KPIs (Section 3), Operational Metrics (Section 4), incident summary, vulnerability status, compliance score trend |
| **Prepared By**  | Technical Lead (technical metrics), Operations Lead (operational metrics)                                                   |
| **Reviewed By**  | Security Governance Committee (at monthly meetings during initial phase)                                                    |
| **Distribution** | All Committee members                                                                                                       |
| **Format**       | Structured report with trend charts, RAG (Red/Amber/Green) status indicators, and narrative commentary                      |
| **Retention**    | Minimum 3 years in governance document repository                                                                           |

### 9.2 Quarterly Strategic Report

| Attribute        | Detail                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Content**      | Strategic Metrics (Section 5), risk register summary, risk treatment plan status, certification progress, budget utilization, year-over-year trends |
| **Prepared By**  | Committee Chair (CEO) with input from all Committee members                                                                                         |
| **Reviewed By**  | Security Governance Committee                                                                                                                       |
| **Distribution** | All Committee members; summary available for customer trust inquiries                                                                               |
| **Format**       | Executive summary with detailed appendices                                                                                                          |
| **Retention**    | Minimum 5 years in governance document repository                                                                                                   |

### 9.3 Annual Management Review

| Attribute       | Detail                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Content**     | Full ISMS/PIMS effectiveness review per ISO 27001 Clause 9.3, including: previous review actions, changes in external/internal issues, nonconformity and corrective action status, monitoring and measurement results, audit results, information security objectives achievement, interested party feedback, risk assessment and treatment results, continual improvement opportunities |
| **Prepared By** | Committee Chair (CEO)                                                                                                                                                                                                                                                                                                                                                                    |
| **Reviewed By** | Full Security Governance Committee                                                                                                                                                                                                                                                                                                                                                       |
| **Output**      | Documented management review minutes with decisions and actions                                                                                                                                                                                                                                                                                                                          |
| **Retention**   | Minimum 5 years (audit evidence)                                                                                                                                                                                                                                                                                                                                                         |

## 10. Thresholds and Escalation Triggers

### 10.1 RAG Status Definitions

| Status    | Definition                                                 | Action                                                                                                                            |
| --------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Green** | Metric within target range                                 | Continue monitoring per standard cadence                                                                                          |
| **Amber** | Metric within acceptable range but outside target          | Investigate root cause; develop corrective action if trend continues for 2+ reporting periods                                     |
| **Red**   | Metric outside acceptable range or at escalation threshold | Immediate investigation; corrective action plan required; escalate to Committee Chair if not resolved within one reporting period |

### 10.2 Automatic Escalation Triggers

The following conditions trigger automatic escalation to the Committee Chair (CEO) regardless of regular reporting cadence:

| Trigger                                          | Escalation Timeline | Required Action                                                    |
| ------------------------------------------------ | ------------------- | ------------------------------------------------------------------ |
| Critical vulnerability detected in production    | Immediate           | Remediation within 24 hours; Committee notification within 2 hours |
| Confirmed security incident (High/Critical)      | Immediate           | Invoke Incident Response Plan; Committee convenes within 4 hours   |
| Cross-tenant access anomaly detected             | Immediate           | Isolate affected tenant(s); full investigation initiated           |
| Compliance score drops > 10 points               | Within 24 hours     | Root cause analysis; remediation plan within 72 hours              |
| Two or more KPIs in Red status simultaneously    | Within 24 hours     | Committee ad-hoc meeting; systemic review initiated                |
| Audit finding classified as Major Non-Conformity | Within 24 hours     | Corrective action plan drafted within 5 business days              |
| Backup failure affecting recovery capability     | Within 4 hours      | Alternative backup initiated; root cause investigation             |
| Third-party breach affecting Halogate data       | Immediate           | Vendor incident response invoked; impact assessment initiated      |

## 11. Data Collection and Integrity

### 11.1 Data Sources

All metrics are derived from authoritative data sources within the Halogate platform and supporting infrastructure:

- **Platform database:** `security_scan_results`, audit logs, access review records, incident records
- **AWS services:** CloudWatch metrics, GuardDuty findings, WAF logs, KMS key usage
- **Application logs:** Authentication events, RBAC changes, data access patterns
- **Manual records:** Training completion, policy review dates, risk assessment updates

### 11.2 Data Integrity Controls

- Automated data collection is preferred over manual entry to reduce error
- Audit logging captures all data modifications for accountability
- Metric calculations are documented and reproducible
- Historical data is retained for trend analysis (minimum 3 years)
- Data anomalies are flagged for investigation before inclusion in reports

## 12. Continual Improvement

### 12.1 Framework Review

This metrics framework is reviewed:

- **Annually:** Full review of all metrics, targets, and thresholds
- **At each certification milestone:** Assess whether metrics adequately support audit evidence requirements
- **When triggered:** By significant changes in organizational context, threat landscape, or business objectives

### 12.2 Metric Retirement and Addition

Metrics may be added, modified, or retired by the Security Governance Committee based on:

- Changes in organizational risk profile
- Certification body feedback or audit recommendations
- Industry benchmark updates
- Operational experience indicating a metric is ineffective or misleading
- New security capabilities requiring measurement

## 13. Related Documents

| Document ID | Document Title                             |
| ----------- | ------------------------------------------ |
| GOV-001     | Security Governance Committee Charter      |
| GOV-002     | Risk Appetite Statement                    |
| GOV-004     | Security Budget Allocation                 |
| GOV-005     | Management Responsibilities Acknowledgment |
| POL-001     | Information Security Policy                |

---

## Document Acknowledgment

### CEO / Founder Acknowledgment

I, the undersigned, as CEO and Founder of Halogate, acknowledge this Security Metrics & KPI Framework and commit to ensuring that security and privacy metrics are regularly collected, reviewed, and acted upon to drive continual improvement of the ISMS and PIMS.

| Field         | Detail                  |
| ------------- | ----------------------- |
| **Name**      | Geoffrey Madu Jr.       |
| **Title**     | CEO / Founder, Halogate |
| **Signature** | Geoffrey Madu Jr.       |
| **Date**      | February 6, 2026        |

---

## Version History

| Version | Date             | Author        | Changes                         |
| ------- | ---------------- | ------------- | ------------------------------- |
| 1.0     | February 6, 2026 | CEO / Founder | Initial framework establishment |
