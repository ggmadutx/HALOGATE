# GOV-037: Security Awareness Training Program

| Field                         | Value                                                                                                 |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-037                                                                                               |
| **Version**                   | 1.0                                                                                                   |
| **Classification**            | Internal                                                                                              |
| **Owner**                     | CEO / Founder                                                                                         |
| **Approver**                  | CEO / Founder                                                                                         |
| **Effective Date**            | February 6, 2026                                                                                      |
| **Next Review Date**          | February 6, 2027                                                                                      |
| **ISO 27001:2022 References** | A.6.3 - Information security awareness, education and training; EXT-5.47 - Security awareness program |

---

## 1. Purpose

This document establishes the Security Awareness Training Program for Halogate, ensuring all personnel understand their information security responsibilities and are equipped to protect the organization's assets, customer data, and the Halogate compliance platform. As a 3-person startup handling sensitive compliance and PII data for blockchain companies, every team member's security awareness directly impacts organizational risk.

## 2. Scope

This program applies to:

- All Halogate personnel (currently 3 team members: CEO/DPO, plus 2 additional roles)
- Contractors and temporary workers with access to Halogate systems
- Future hires as the team scales
- Reseller partners with access to partner portal systems

## 3. Program Objectives

| Objective                                                | Measurable Target                                            |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| Ensure all personnel complete baseline security training | 100% completion within first week of onboarding              |
| Maintain current security knowledge                      | 100% annual refresher completion                             |
| Reduce susceptibility to social engineering              | < 20% click rate on simulated phishing within 12 months      |
| Ensure incident reporting capability                     | 100% of personnel can identify and report security incidents |
| Build security-first culture                             | Zero unreported security incidents per quarter               |
| Maintain compliance readiness                            | All training records available for audit at any time         |

## 4. Training Categories

### 4.1 General Security Awareness (All Personnel)

Mandatory for every team member regardless of role. Covers foundational security concepts relevant to daily operations at Halogate.

**Content Areas:**

| Topic                        | Description                                                                                                            | Duration   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------- |
| Information Security Policy  | Overview of Halogate's ISMS policies, acceptable use, and individual responsibilities                                  | 30 minutes |
| Data Classification          | Four-level classification system (Public, Internal, Confidential, Restricted) and handling requirements for each level | 30 minutes |
| Acceptable Use               | Permitted use of Halogate systems, devices, and cloud services; remote work security requirements                      | 20 minutes |
| Incident Reporting           | How to identify and report security incidents; escalation procedures; 24-hour reporting window                         | 20 minutes |
| Social Engineering           | Common social engineering tactics targeting SaaS companies; pretexting, baiting, tailgating (virtual equivalents)      | 30 minutes |
| Phishing Recognition         | Identifying phishing emails, spear-phishing, business email compromise; reporting suspicious messages                  | 30 minutes |
| Password and MFA Hygiene     | Strong password requirements, password manager usage, MFA enrollment, recovery procedures                              | 20 minutes |
| Privacy Principles           | GDPR basics, data subject rights overview, purpose limitation, data minimization                                       | 30 minutes |
| Blockchain-Specific Security | Wallet security, key management awareness, smart contract risks, blockchain immutability considerations                | 30 minutes |
| Remote Work Security         | VPN usage, public Wi-Fi risks, physical security of devices, screen lock policies                                      | 20 minutes |

### 4.2 Role-Specific Training

Training tailored to each team member's access level and responsibilities. See GOV-038 (Role-Based Security Training Schedule) for detailed role-to-training mappings.

| Role Category    | Additional Training Areas                                                                                                                           |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| CEO / DPO        | Privacy law deep-dive, DPO responsibilities, incident management leadership, regulatory reporting, risk management                                  |
| Technical Roles  | Secure coding practices, OWASP Top 10, vulnerability management, infrastructure security, key management, deployment security, code review security |
| Operations Roles | Vendor security assessment, compliance monitoring, audit preparation, data handling procedures                                                      |

### 4.3 Incident Response Training

All personnel receive incident response training covering:

- Incident identification and classification
- Immediate containment actions within their authority
- Escalation procedures (who to contact, when, how)
- Evidence preservation responsibilities
- Communication protocols during incidents
- Post-incident review participation
- Breach notification obligations (72-hour GDPR requirement)

**Frequency:** Initial training during onboarding, annual refresher, additional training after any actual incident.

### 4.4 Phishing Awareness Training

Dedicated phishing awareness program including:

- Interactive phishing identification exercises
- Simulated phishing campaigns (quarterly)
- Immediate feedback on simulated phishing test results
- Remedial training for personnel who fail simulated tests
- Reporting mechanism for suspicious emails

## 5. Training Schedule

### 5.1 Initial Training (New Hire Onboarding)

| Timeline | Training Component                                                       | Responsible    |
| -------- | ------------------------------------------------------------------------ | -------------- |
| Day 1    | Security policy overview and acceptable use briefing                     | CEO / DPO      |
| Day 1-2  | Data classification and handling procedures                              | CEO / DPO      |
| Day 1-3  | Platform security features walkthrough (RBAC, encryption, audit logging) | Technical Lead |
| Day 3-5  | Role-specific security training modules                                  | CEO / DPO      |
| Week 1   | Phishing awareness initial module                                        | Self-paced     |
| Week 1   | General security awareness assessment (quiz)                             | Self-paced     |
| Week 2   | Incident response procedures walkthrough                                 | CEO / DPO      |
| Month 1  | First simulated phishing test (baseline measurement)                     | CEO / DPO      |

### 5.2 Recurring Training

| Training Type                           | Frequency        | Duration      | Delivery                           |
| --------------------------------------- | ---------------- | ------------- | ---------------------------------- |
| General security awareness refresher    | Annual (minimum) | 2 hours       | Self-paced online module           |
| Phishing simulation campaign            | Quarterly        | N/A           | Simulated phishing email           |
| Incident response tabletop exercise     | Semi-annual      | 1 hour        | Team workshop (virtual)            |
| Role-specific training updates          | Annual           | 1-2 hours     | Self-paced or workshop             |
| Regulatory and threat landscape updates | Quarterly        | 30 minutes    | Team briefing (virtual)            |
| Security policy change briefings        | As needed        | 15-30 minutes | Team notification + acknowledgment |

### 5.3 Ad-Hoc Training

Triggered by:

- Significant security incidents (internal or industry-relevant)
- Major policy or procedure changes
- New regulatory requirements affecting operations
- Introduction of new systems or tools
- Identified training gaps from assessments or audits

## 6. Delivery Methods

Appropriate for a small, remote-first team:

| Method                              | Use Case                                                              | Tool/Platform                                                                                            |
| ----------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Self-Paced Online Modules           | General awareness, policy training                                    | Halogate platform training module; supplemented by external providers (KnowBe4, SANS Security Awareness) |
| Virtual Team Workshops              | Incident response exercises, tabletop scenarios, new threat briefings | Video conferencing (scheduled team sessions)                                                             |
| Simulated Phishing Exercises        | Phishing awareness testing and reinforcement                          | KnowBe4 or equivalent phishing simulation platform                                                       |
| Digital Reference Materials         | Quick-reference security guides, checklists, policy summaries         | Internal documentation repository (Notion, Confluence, or equivalent)                                    |
| One-on-One Briefings                | Onboarding, remedial training, sensitive topic discussions            | Direct video call with CEO/DPO                                                                           |
| External Courses and Certifications | Deep-dive technical and privacy training                              | SANS, IAPP, ISACA, Coursera, Udemy Business                                                              |

## 7. Assessment and Testing Requirements

### 7.1 Knowledge Assessment

| Requirement             | Detail                                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------- |
| Assessment format       | Multiple-choice quiz after each training module                                        |
| Minimum pass score      | 80%                                                                                    |
| Retake policy           | Personnel who score below 80% must retake the module within 5 business days            |
| Maximum retake attempts | 3 attempts; failure after 3 attempts triggers one-on-one remedial session with CEO/DPO |
| Assessment records      | All quiz scores recorded and retained for minimum 3 years                              |

### 7.2 Phishing Simulation Metrics

| Metric         | Target                                      | Measurement                                                            |
| -------------- | ------------------------------------------- | ---------------------------------------------------------------------- |
| Click rate     | < 20% after 6 months; < 10% after 12 months | Percentage of personnel who click simulated phishing links             |
| Report rate    | > 60% after 6 months; > 80% after 12 months | Percentage of personnel who correctly report simulated phishing emails |
| Time to report | < 30 minutes average                        | Average time between phishing email delivery and report                |

### 7.3 Practical Assessments

- Annual incident response tabletop exercise with documented performance evaluation
- Observation of security practices during normal operations (e.g., screen lock compliance, secure communication usage)
- Periodic review of access request justifications and data handling practices

## 8. Training Completion Tracking and Records Retention

### 8.1 Tracking System

Training records are maintained in the Halogate platform's compliance module with the following data captured per training event:

| Field                   | Description                                                   |
| ----------------------- | ------------------------------------------------------------- |
| Personnel name and role | Team member identifier and current RBAC role                  |
| Training module ID      | Unique identifier for the training content                    |
| Training category       | General awareness, role-specific, incident response, phishing |
| Completion date         | Date and time of training completion                          |
| Assessment score        | Quiz score (percentage)                                       |
| Pass/Fail status        | Based on 80% minimum threshold                                |
| Delivery method         | Self-paced, workshop, one-on-one, external course             |
| Certificate/Evidence    | Certificate of completion or attestation record               |
| Next due date           | Calculated based on training frequency requirements           |

### 8.2 Records Retention

- Training completion records: Retained for minimum 3 years after completion date, or duration of employment plus 1 year, whichever is longer
- Assessment results: Retained for minimum 3 years
- Phishing simulation results: Retained for minimum 2 years
- Training content versions: Retained for minimum 3 years after content is superseded

### 8.3 Audit Evidence

Training records are available for audit review and must demonstrate:

- All personnel have completed mandatory training within required timeframes
- Assessment scores meet minimum thresholds
- Remedial training was provided where scores fell below threshold
- Training content is current and covers all required topics

## 9. Non-Completion Escalation Process

| Stage              | Trigger                                               | Action                                                                                 | Responsible |
| ------------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------- |
| Reminder           | Training due date approaching (5 business days prior) | Automated reminder notification                                                        | System      |
| First Escalation   | Training not completed by due date                    | Direct notification from CEO/DPO with 5-business-day extension                         | CEO / DPO   |
| Second Escalation  | Training still not completed after first extension    | Written warning; training scheduled as mandatory priority                              | CEO / DPO   |
| Final Escalation   | Training not completed after second escalation        | Access privileges restricted until training is completed; documented in personnel file | CEO / DPO   |
| Contractor/Partner | Contractor or partner non-completion                  | Access suspended until training is verified complete                                   | CEO / DPO   |

**Note for 3-person team reality:** Given the small team size, escalation is direct and personal. The CEO/DPO addresses non-completion through direct conversation first, with formal escalation steps documented for audit evidence and for scalability as the team grows.

## 10. Program Effectiveness Measurement

### 10.1 Key Performance Indicators (KPIs)

| KPI                                      | Target                                  | Measurement Frequency |
| ---------------------------------------- | --------------------------------------- | --------------------- |
| Training completion rate                 | 100% on-time completion                 | Monthly review        |
| Average assessment score                 | > 85% across all modules                | Quarterly review      |
| Phishing simulation click rate           | < 10% (mature program)                  | Per campaign          |
| Phishing simulation report rate          | > 80% (mature program)                  | Per campaign          |
| Incident reporting accuracy              | > 90% of reported events are legitimate | Quarterly review      |
| Time to complete assigned training       | Within 5 business days of assignment    | Per assignment        |
| Security incidents caused by human error | Decreasing trend year-over-year         | Annual review         |

### 10.2 Program Review Inputs

- Training completion and assessment data
- Phishing simulation campaign results
- Actual security incident root cause analysis (human factor assessment)
- Personnel feedback on training quality and relevance
- Industry threat landscape changes
- Regulatory requirement changes
- Audit findings related to security awareness

## 11. Annual Program Review and Content Updates

### 11.1 Review Schedule

| Activity                                 | Frequency                                    | Responsible    |
| ---------------------------------------- | -------------------------------------------- | -------------- |
| Full program review                      | Annual (aligned with ISMS management review) | CEO / DPO      |
| Training content review for accuracy     | Annual, or triggered by significant changes  | CEO / DPO      |
| Phishing simulation effectiveness review | Quarterly                                    | CEO / DPO      |
| Regulatory requirement gap assessment    | Semi-annual                                  | CEO / DPO      |
| New threat integration assessment        | Quarterly                                    | Technical Lead |

### 11.2 Content Update Triggers

- Changes to information security policies or procedures
- New or updated regulatory requirements (GDPR amendments, new blockchain regulations such as MiCA, DORA, GENIUS Act)
- Significant security incidents (internal or industry)
- Changes to the technology stack or cloud infrastructure
- New attack vectors or threat intelligence relevant to SaaS/blockchain companies
- Audit findings or non-conformities related to security awareness
- Personnel feedback indicating content gaps
- Organizational changes (new roles, responsibilities, or access levels)

### 11.3 Version Control

All training content is version-controlled with:

- Version number and effective date
- Change log documenting updates from previous version
- Approval by CEO/DPO before deployment
- Notification to all personnel when updated content is available

## 12. Blockchain-Specific Security Considerations

Given Halogate's focus on blockchain compliance, the following topics are included in the awareness program:

| Topic                           | Relevance to Halogate                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------- |
| Private key management          | Understanding risks of key compromise for customer BYOK implementations                           |
| Immutability vs. privacy rights | Tension between blockchain immutability and GDPR right to erasure; crypto-shredding as a solution |
| Smart contract security         | Awareness of common smart contract vulnerabilities and how they impact compliance                 |
| DeFi and Web3 threats           | Phishing attacks targeting Web3 users, malicious smart contracts, bridge exploits                 |
| Regulatory landscape            | Evolving regulations (MiCA, DORA, GENIUS Act, Travel Rule) and their impact on Halogate customers |
| Chain Evidence Mesh             | How Halogate's cryptographic proof system works and why integrity is critical                     |

## 13. Related Documents

| Document ID | Title                                   |
| ----------- | --------------------------------------- |
| GOV-038     | Role-Based Security Training Schedule   |
| GOV-039     | Privacy Competence Assessment Framework |
| GOV-040     | Privacy Awareness Program               |
| GOV-041     | Privacy Communication Procedures        |
| GOV-001     | Security Governance Committee Charter   |
| GOV-015     | Disciplinary Process                    |

## 14. Approval and Signatures

### Document Approval

| Role               | Name                                          | Signature         | Date             |
| ------------------ | --------------------------------------------- | ----------------- | ---------------- |
| **Document Owner** | CEO / Founder                                 | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver**       | CEO / Founder (dual role in 3-person startup) | Geoffrey Madu Jr. | February 6, 2026 |

### Acknowledgment

By signing below, the CEO/Founder approves this Security Awareness Training Program and commits to its implementation, resourcing, and ongoing review.

**CEO / Founder Signature:** Geoffrey Madu Jr.

**Date:** February 6, 2026

---

_This document supports ISO 27001:2022 certification readiness (target Q4 2026) and ISO 27701:2019 certification readiness (target Q1 2027). It is designed for honest representation of a 3-person startup's security awareness capabilities and will scale as the team grows._

**Document Control:**
| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | February 6, 2026 | CEO / Founder | Initial version |
