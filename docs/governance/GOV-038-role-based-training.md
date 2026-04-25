# GOV-038: Role-Based Security Training Schedule

| Field                         | Value                                                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-038                                                                                                         |
| **Version**                   | 1.0                                                                                                             |
| **Classification**            | Internal                                                                                                        |
| **Owner**                     | CEO / Founder                                                                                                   |
| **Approver**                  | CEO / Founder                                                                                                   |
| **Effective Date**            | February 6, 2026                                                                                                |
| **Next Review Date**          | February 6, 2027                                                                                                |
| **ISO 27001:2022 References** | EXT-6.9 - Security training program; EXT-6.15 - Privileged access training; EXT-6.16 - Security role competence |

---

## 1. Purpose

This document defines role-based security training requirements mapped to Halogate's RBAC roles, ensuring each team member receives training appropriate to their access level, responsibilities, and the data they handle. It establishes a structured training schedule with completion tracking to satisfy ISO 27001 competence requirements.

## 2. Scope

This schedule applies to:

- All current Halogate personnel (3-person team)
- Future hires in any role
- Contractors and temporary workers with privileged or role-specific access
- Reseller partners requiring platform access

## 3. RBAC Role Definitions

Halogate implements 10 compliance roles within its RBAC system. For training purposes, these are grouped into role categories:

| Role Category           | RBAC Roles Included                               | Current Personnel          |
| ----------------------- | ------------------------------------------------- | -------------------------- |
| Executive / DPO         | CEO, DPO (combined role)                          | 1 (CEO/Founder)            |
| Technical               | Developer, DevOps, Security Engineer              | 1-2 (current team members) |
| Operations              | Compliance Analyst, Audit Manager, Vendor Manager | Shared across team         |
| Platform Administration | System Administrator, Super Admin                 | CEO + designated backup    |
| All Roles (Baseline)    | All 10 RBAC roles                                 | All 3 team members         |

**3-Person Team Reality:** In a startup of this size, individuals hold multiple roles. Training requirements are cumulative -- each person completes training for all roles they perform.

## 4. Training Requirements by Role Category

### 4.1 All Roles -- Baseline Security Training (Mandatory for Everyone)

| Training Topic                        | Type      | Frequency                      | Duration | Provider                     |
| ------------------------------------- | --------- | ------------------------------ | -------- | ---------------------------- |
| Information Security Policy Overview  | Awareness | Annual + onboarding            | 30 min   | Internal (Halogate platform) |
| Acceptable Use Policy                 | Awareness | Annual + onboarding            | 20 min   | Internal                     |
| Data Classification and Handling      | Awareness | Annual + onboarding            | 30 min   | Internal                     |
| Incident Identification and Reporting | Awareness | Annual + onboarding            | 20 min   | Internal                     |
| Phishing Recognition and Response     | Awareness | Annual + quarterly simulations | 30 min   | KnowBe4 / Internal           |
| Social Engineering Defense            | Awareness | Annual                         | 30 min   | Internal                     |
| Password and MFA Hygiene              | Awareness | Annual + onboarding            | 20 min   | Internal                     |
| Remote Work Security                  | Awareness | Annual + onboarding            | 20 min   | Internal                     |
| Privacy Principles (GDPR Basics)      | Awareness | Annual + onboarding            | 30 min   | Internal                     |
| Blockchain Security Fundamentals      | Awareness | Annual + onboarding            | 30 min   | Internal                     |

### 4.2 CEO / DPO Role

In addition to all baseline training:

| Training Topic                                           | Type         | Frequency                   | Duration | Provider                  |
| -------------------------------------------------------- | ------------ | --------------------------- | -------- | ------------------------- |
| Privacy Law Deep-Dive (GDPR, ePrivacy)                   | Expert       | Annual                      | 8 hours  | IAPP (CIPP/E curriculum)  |
| DPO Responsibilities and Independence                    | Expert       | One-time + annual refresher | 4 hours  | IAPP / ISACA              |
| Incident Management Leadership                           | Practitioner | Annual                      | 4 hours  | SANS MGT514 or equivalent |
| Regulatory Reporting Procedures                          | Practitioner | Annual                      | 2 hours  | Internal + IAPP           |
| Risk Management Framework (ISO 31000)                    | Practitioner | Annual                      | 4 hours  | ISACA / Internal          |
| DPIA Methodology                                         | Expert       | Annual                      | 4 hours  | IAPP (CIPM curriculum)    |
| Cross-Border Transfer Mechanisms                         | Expert       | Annual                      | 2 hours  | IAPP                      |
| Breach Notification Obligations                          | Expert       | Annual                      | 2 hours  | IAPP / Internal           |
| Vendor/Third-Party Risk Assessment                       | Practitioner | Annual                      | 2 hours  | ISACA                     |
| Board/Stakeholder Security Reporting                     | Practitioner | Annual                      | 2 hours  | ISACA                     |
| Blockchain Regulatory Landscape (MiCA, DORA, GENIUS Act) | Expert       | Quarterly updates           | 1 hour   | Industry webinars / IAPP  |

### 4.3 Technical Roles

In addition to all baseline training:

| Training Topic                                  | Type         | Frequency                   | Duration | Provider                    |
| ----------------------------------------------- | ------------ | --------------------------- | -------- | --------------------------- |
| Secure Coding Practices (OWASP Top 10)          | Practitioner | Annual                      | 8 hours  | SANS DEV522 / OWASP         |
| Vulnerability Management and Patching           | Practitioner | Annual                      | 4 hours  | SANS / Internal             |
| Infrastructure Security (AWS)                   | Practitioner | Annual                      | 8 hours  | AWS Training / A Cloud Guru |
| Key Management (BYOK, KMS)                      | Practitioner | Annual                      | 4 hours  | AWS Training / Internal     |
| Deployment Security (CI/CD Pipeline)            | Practitioner | Annual                      | 4 hours  | SANS / Internal             |
| Code Review Security Practices                  | Practitioner | Annual                      | 4 hours  | Internal / SANS             |
| API Security                                    | Practitioner | Annual                      | 4 hours  | OWASP / SANS                |
| Database Security (PostgreSQL)                  | Practitioner | Annual                      | 2 hours  | Internal                    |
| Container and Cloud-Native Security             | Practitioner | Annual                      | 4 hours  | SANS / AWS                  |
| Cryptographic Controls                          | Practitioner | Annual                      | 4 hours  | Internal / SANS             |
| Secure Development Lifecycle (SDL)              | Practitioner | One-time + annual refresher | 4 hours  | SANS / Internal             |
| Dependency Management and Supply Chain Security | Practitioner | Annual                      | 2 hours  | Internal                    |

### 4.4 Operations Roles

In addition to all baseline training:

| Training Topic                            | Type         | Frequency         | Duration | Provider         |
| ----------------------------------------- | ------------ | ----------------- | -------- | ---------------- |
| Vendor Security Assessment                | Practitioner | Annual            | 4 hours  | ISACA / Internal |
| Compliance Monitoring and Reporting       | Practitioner | Annual            | 4 hours  | ISACA / Internal |
| Audit Preparation and Evidence Collection | Practitioner | Annual            | 4 hours  | ISACA / Internal |
| Data Handling and Processing Procedures   | Practitioner | Annual            | 2 hours  | Internal         |
| DSAR Processing Procedures                | Practitioner | Annual            | 2 hours  | Internal         |
| Consent Management Operations             | Practitioner | Annual            | 2 hours  | Internal         |
| Records Management and Retention          | Practitioner | Annual            | 2 hours  | Internal         |
| Regulatory Change Management              | Awareness    | Quarterly updates | 1 hour   | Internal         |

## 5. Training Frequency Summary

| Frequency                 | Training Types                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------ |
| **One-time** (onboarding) | Baseline security awareness, SDL fundamentals, DPO responsibilities initial training |
| **Quarterly**             | Phishing simulations, regulatory landscape updates, threat briefings                 |
| **Semi-Annual**           | Incident response tabletop exercises                                                 |
| **Annual**                | All awareness refreshers, role-specific deep-dives, certification renewals           |
| **As Needed**             | Policy change briefings, post-incident training, new tool/system training            |

## 6. Training Matrix (Role x Topic)

Legend: **R** = Required, **O** = Optional/Recommended, **--** = Not Applicable

| Training Topic                 | CEO/DPO | Technical | Operations | All Baseline |
| ------------------------------ | ------- | --------- | ---------- | ------------ |
| Security Policy Overview       | R       | R         | R          | R            |
| Data Classification            | R       | R         | R          | R            |
| Incident Reporting             | R       | R         | R          | R            |
| Phishing Awareness             | R       | R         | R          | R            |
| Password/MFA Hygiene           | R       | R         | R          | R            |
| Privacy Principles (GDPR)      | R       | R         | R          | R            |
| Blockchain Security Basics     | R       | R         | R          | R            |
| Remote Work Security           | R       | R         | R          | R            |
| Privacy Law Deep-Dive          | R       | O         | O          | --           |
| DPO Responsibilities           | R       | --        | --         | --           |
| Incident Management Leadership | R       | --        | --         | --           |
| Regulatory Reporting           | R       | --        | O          | --           |
| Risk Management Framework      | R       | O         | O          | --           |
| Secure Coding (OWASP)          | O       | R         | --         | --           |
| Vulnerability Management       | O       | R         | --         | --           |
| Infrastructure Security (AWS)  | O       | R         | --         | --           |
| Key Management (BYOK/KMS)      | O       | R         | --         | --           |
| Deployment Security            | --      | R         | --         | --           |
| Code Review Security           | --      | R         | --         | --           |
| API Security                   | --      | R         | --         | --           |
| Vendor Security Assessment     | R       | --        | R          | --           |
| Compliance Monitoring          | R       | --        | R          | --           |
| Audit Preparation              | R       | O         | R          | --           |
| Data Handling Procedures       | R       | R         | R          | --           |
| DSAR Processing                | R       | O         | R          | --           |
| DPIA Methodology               | R       | O         | O          | --           |

## 7. New Hire Training Timeline

| Timeframe     | Training Activities                                                      | Verification               |
| ------------- | ------------------------------------------------------------------------ | -------------------------- |
| **Pre-Start** | Security policies and NDA sent for review                                | Signed acknowledgment      |
| **Day 1**     | Security orientation briefing with CEO/DPO                               | Attendance record          |
| **Days 1-3**  | Baseline security awareness modules (self-paced)                         | Quiz scores (min 80%)      |
| **Days 3-5**  | Role-specific training modules                                           | Quiz scores (min 80%)      |
| **Week 1**    | Data classification and handling procedures                              | Practical walkthrough      |
| **Week 1**    | Platform security features walkthrough (RBAC, audit logging, encryption) | Demonstrated understanding |
| **Week 2**    | Incident response procedures                                             | Tabletop participation     |
| **Week 2**    | Phishing awareness initial module                                        | Quiz score (min 80%)       |
| **Month 1**   | First simulated phishing test                                            | Click/report rate baseline |
| **Month 1**   | All mandatory onboarding training completed                              | Training record complete   |
| **Month 3**   | 90-day training review and competence assessment                         | Manager verification       |

## 8. Privileged User Additional Training Requirements

Personnel with privileged access (system administrators, super admins, personnel with production database access) require additional training:

| Training Topic                            | Frequency           | Duration | Provider        |
| ----------------------------------------- | ------------------- | -------- | --------------- |
| Privileged Access Management (PAM)        | Annual + onboarding | 2 hours  | Internal        |
| Audit Log Review and Monitoring           | Annual              | 2 hours  | Internal        |
| Emergency Access Procedures (Break-Glass) | Annual              | 1 hour   | Internal        |
| Segregation of Duties Awareness           | Annual              | 1 hour   | Internal        |
| Data Loss Prevention                      | Annual              | 2 hours  | Internal        |
| Insider Threat Awareness                  | Annual              | 2 hours  | Internal / SANS |
| Secure System Administration Practices    | Annual              | 4 hours  | SANS / AWS      |

**Current Privileged Users:** In a 3-person team, all members likely have elevated access. All team members complete privileged user training until role segregation matures with team growth.

## 9. Training Provider Recommendations

| Provider                      | Specialization                          | Recommended Courses                            | Cost Estimate (Annual)          |
| ----------------------------- | --------------------------------------- | ---------------------------------------------- | ------------------------------- |
| **SANS Institute**            | Technical security, incident response   | SEC401, DEV522, MGT514, SEC540                 | $5,000-$8,000 per course        |
| **ISACA**                     | Governance, risk, compliance, audit     | CISM, CRISC preparation materials              | $500-$2,000 per certification   |
| **IAPP**                      | Privacy law, data protection            | CIPP/E, CIPM, CIPT                             | $1,000-$3,000 per certification |
| **KnowBe4**                   | Security awareness, phishing simulation | Enterprise platform license                    | $500-$1,500/year (small team)   |
| **AWS Training**              | Cloud security, infrastructure          | AWS Security Specialty preparation             | $300-$1,000 per course          |
| **OWASP**                     | Application security                    | OWASP Top 10, secure coding guides             | Free (community resources)      |
| **Halogate Platform**         | Internal compliance training module     | Platform-specific security and privacy modules | Internal (no additional cost)   |
| **Coursera / Udemy Business** | Supplementary technical training        | Various security and privacy courses           | $30-$50/month per user          |

## 10. Budget Allocation for Training

### 10.1 Annual Training Budget (3-Person Team)

| Category                                            | Estimated Annual Cost | Priority                                              |
| --------------------------------------------------- | --------------------- | ----------------------------------------------------- |
| IAPP Certifications (CEO/DPO)                       | $3,000                | High -- supports DPO competence evidence              |
| Security Awareness Platform (KnowBe4 or equivalent) | $1,000                | High -- phishing simulation and tracking              |
| SANS Course (1 per year for technical role)         | $7,000                | Medium -- can use on-demand options at lower cost     |
| AWS Training and Certifications                     | $1,000                | Medium -- supports infrastructure security competence |
| ISACA/CISM Materials                                | $1,500                | Medium -- supports governance competence              |
| Supplementary Online Learning                       | $1,200                | Low -- Coursera/Udemy for ongoing learning            |
| Conference Attendance (1 per year)                  | $2,000                | Low -- networking and industry knowledge              |
| **Total Estimated Annual Budget**                   | **$16,700**           |                                                       |

### 10.2 Budget Scaling Guidance

As the team grows, training budget should scale at approximately $3,000-$5,000 per additional team member for baseline training, plus role-specific certifications as needed. Budget allocation is reviewed annually as part of the security budget review (GOV-004).

### 10.3 Cost-Effective Alternatives for Startup Phase

| Full-Cost Option                   | Cost-Effective Alternative                                 |
| ---------------------------------- | ---------------------------------------------------------- |
| SANS live courses ($7,000+)        | SANS On-Demand or SANS Work Study Program ($2,000-$4,000)  |
| IAPP classroom training            | IAPP self-study + exam only ($800-$1,500)                  |
| Enterprise KnowBe4 license         | Free phishing simulation tools (GoPhish) + manual tracking |
| Conference attendance              | Virtual conferences and webinars (often free or $200-$500) |
| Multiple certifications per person | Prioritize one certification per person per year           |

## 11. Training Completion Tracking

### 11.1 Tracking Dashboard

Training completion is tracked in the Halogate compliance platform with the following views:

- **Individual View:** Each team member's training history, upcoming due dates, and assessment scores
- **Role View:** Completion status by RBAC role across all required training topics
- **Compliance View:** Audit-ready report showing overall program compliance rate and any overdue items
- **Trend View:** Training completion trends, average scores, and phishing simulation results over time

### 11.2 Reporting

| Report                           | Frequency           | Audience                           |
| -------------------------------- | ------------------- | ---------------------------------- |
| Individual Training Status       | Monthly (automated) | Each team member                   |
| Team Training Compliance Summary | Quarterly           | CEO / DPO                          |
| Annual Training Report           | Annual              | CEO / DPO, management review input |
| Audit Evidence Package           | On demand           | External auditors                  |

## 12. Related Documents

| Document ID | Title                                   |
| ----------- | --------------------------------------- |
| GOV-037     | Security Awareness Training Program     |
| GOV-039     | Privacy Competence Assessment Framework |
| GOV-040     | Privacy Awareness Program               |
| GOV-018     | Security Onboarding Checklist           |
| GOV-004     | Security Budget Allocation              |

## 13. Approval and Signatures

### Document Approval

| Role               | Name                                          | Signature         | Date             |
| ------------------ | --------------------------------------------- | ----------------- | ---------------- |
| **Document Owner** | CEO / Founder                                 | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver**       | CEO / Founder (dual role in 3-person startup) | Geoffrey Madu Jr. | February 6, 2026 |

### Acknowledgment

By signing below, the CEO/Founder approves this Role-Based Security Training Schedule and commits to allocating the necessary budget and time for its implementation.

**CEO / Founder Signature:** Geoffrey Madu Jr.

**Date:** February 6, 2026

---

_This document supports ISO 27001:2022 certification readiness (target Q4 2026) and addresses competence requirements for personnel with security responsibilities. Training requirements will expand as the team grows and new roles are added._

**Document Control:**
| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | February 6, 2026 | CEO / Founder | Initial version |
