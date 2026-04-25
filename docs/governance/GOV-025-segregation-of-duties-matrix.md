# GOV-025: Segregation of Duties Matrix

| Field                        | Value                         |
| ---------------------------- | ----------------------------- |
| **Document ID**              | GOV-025                       |
| **Version**                  | 1.0                           |
| **Classification**           | Internal                      |
| **Owner**                    | CEO / Founder                 |
| **Approver**                 | CEO / Founder                 |
| **Effective Date**           | February 6, 2026              |
| **Next Review Date**         | August 6, 2026                |
| **ISO 27001:2022 Reference** | A.5.3 - Segregation of duties |

---

## 1. Purpose

This Segregation of Duties (SoD) Matrix defines incompatible functions that must be separated to reduce the risk of fraud, error, and unauthorized actions. It acknowledges Halogate's reality as a 3-person startup where full separation is not always achievable, and establishes compensating controls to provide equivalent assurance.

## 2. Scope

This matrix covers all critical business and technical processes at Halogate, including:

- Software development and deployment
- Access management and provisioning
- Security monitoring and administration
- Financial processes
- Database administration
- Key management
- Customer data handling
- Incident response

## 3. Team Structure

| Role                | Person            | Primary Responsibilities                                                                                            |
| ------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| CEO / Founder       | CEO/Founder       | Business strategy, security governance, customer relations, financial approval, regulatory contact, policy approval |
| CTO / Lead Engineer | CTO/Lead Engineer | Technical architecture, infrastructure management, deployment, security monitoring, database administration         |
| Engineer            | Engineer          | Feature development, testing, code review, monitoring support, documentation                                        |

**Honest Assessment:** With a 3-person team, full segregation of duties for all functions is not achievable. This document identifies where separation exists, where it does not, and what compensating controls are in place to mitigate the risk.

## 4. Incompatible Functions Matrix

### 4.1 Core SoD Requirements

| #      | Function A                   | Function B              | Conflict Risk                                                         | Separation Achieved? | Compensating Control                                                                                                               |
| ------ | ---------------------------- | ----------------------- | --------------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| SoD-01 | Code Development             | Production Deployment   | Developer could introduce malicious code and deploy it without review | Partial              | Mandatory peer code review (PR approval required); automated CI/CD checks; deployment audit log                                    |
| SoD-02 | Access Provisioning          | Access Review/Audit     | Person granting access also reviews appropriateness                   | Partial              | Quarterly access review performed by CEO (different from CTO who provisions); automated access logs                                |
| SoD-03 | Security Monitoring          | Security Administration | Person configuring security also monitors for violations              | No (CTO does both)   | Automated alerting (GuardDuty, Security Hub) removes human bias; CEO reviews security reports quarterly; immutable CloudTrail logs |
| SoD-04 | Financial Approval           | Payment Processing      | Same person approves and executes payments                            | Yes                  | CEO approves all expenditures; payments processed through separate banking controls with dual authorization                        |
| SoD-05 | Database Administration      | Database Audit Review   | DBA could modify data and cover tracks                                | Partial              | Immutable audit logs (append-only); automated database change tracking; CEO reviews audit summaries                                |
| SoD-06 | Key Management (KMS)         | Key Usage Audit         | Key administrator also reviews key usage                              | Partial              | AWS CloudTrail provides immutable KMS audit logs; automated alerts on key operations; CEO reviews quarterly                        |
| SoD-07 | User Provisioning (Customer) | Customer Data Access    | Person creating user accounts could access customer data              | No (small team)      | Multi-tenant isolation enforced at application level; audit logging of all data access; RBAC enforcement                           |
| SoD-08 | Incident Response            | Incident Investigation  | Responder investigates own response effectiveness                     | Partial              | Post-incident review involves all team members (GOV-026); external review for significant incidents                                |
| SoD-09 | Policy Creation              | Policy Approval         | Same person writes and approves policy                                | Yes                  | CTO or Engineer drafts policies; CEO approves all governance policies                                                              |
| SoD-10 | Backup Management            | Backup Restoration      | Person managing backups could restore unauthorized data               | Partial              | Automated backup system; restoration requires documented justification; audit log of all restore operations                        |

### 4.2 Detailed SoD for Critical Processes

#### 4.2.1 Code Deployment Process

| Step                         | Responsible                 | Reviewer/Approver                             | Control Mechanism                                          |
| ---------------------------- | --------------------------- | --------------------------------------------- | ---------------------------------------------------------- |
| Write code                   | Developer (any team member) | -                                             | Feature branch workflow                                    |
| Code review                  | -                           | Different team member (mandatory PR approval) | GitHub branch protection: minimum 1 reviewer required      |
| Automated tests              | Automated (CI/CD)           | -                                             | Test suite must pass before merge                          |
| Security scan                | Automated (npm audit)       | CTO reviews results                           | Weekly automated scans; blocking on Critical/High findings |
| Merge to main                | Developer (after approval)  | Reviewer approves PR                          | Branch protection enforces review requirement              |
| Deploy to production         | Automated (CI/CD) or CTO    | -                                             | Deployment triggered by merge; audit logged                |
| Post-deployment verification | Deployer                    | Different team member                         | Health check verification; smoke test                      |

**Compensating Controls:**

- No single person can write code AND approve it for deployment
- Automated tests run independently of all team members
- Deployment audit log captures who, what, when for every deployment
- Rollback capability exists for every deployment

#### 4.2.2 Database Access

| Action                                 | Who Can Perform                  | Control                                                 | Audit                                                         |
| -------------------------------------- | -------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
| Schema changes (migrations)            | CTO (primary), Engineer (backup) | Drizzle ORM migration files reviewed in PR              | Migration history in Git + database                           |
| Direct database queries (read)         | CTO, Engineer                    | Database credentials managed via Secrets Manager        | Connection logging                                            |
| Direct database queries (write/delete) | CTO only                         | Production write access restricted                      | All queries logged; destructive queries require justification |
| Database backup management             | CTO (primary), automated system  | Automated backups; manual backup requires justification | Backup operation logs                                         |
| Database restore                       | CTO with CEO approval            | Restoration requires documented business justification  | Restore operations logged with justification                  |

**Compensating Controls:**

- Application-level RBAC prevents direct database bypass
- Multi-tenant isolation enforced at ORM level (all queries include orgProfileId)
- Audit trail is append-only and tamper-evident
- Database credentials rotated per schedule

#### 4.2.3 Key Management (BYOK / KMS)

| Action                   | Who Can Perform                       | Control                                                              | Audit                                                |
| ------------------------ | ------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------- |
| Create KMS key           | CTO                                   | IAM policy restricts key creation                                    | CloudTrail logs                                      |
| Import BYOK key material | CTO (3-point handshake with customer) | Customer participation required; cannot be done unilaterally         | CloudTrail + application audit log                   |
| Rotate encryption keys   | Automated (KMS auto-rotation) or CTO  | Automated rotation preferred; manual rotation requires justification | CloudTrail logs                                      |
| Schedule key deletion    | CTO with CEO approval                 | Minimum 7-day waiting period enforced by KMS; CEO approval required  | CloudTrail + email notification on deletion schedule |
| Cancel key deletion      | Any team member                       | No approval needed (protective action)                               | CloudTrail logs                                      |
| Review key usage         | CEO (quarterly), automated alerts     | GuardDuty + CloudTrail monitoring                                    | Quarterly review documented                          |

**Compensating Controls:**

- AWS KMS enforces mandatory waiting period for key deletion (cannot be bypassed)
- 3-point handshake for BYOK requires customer involvement (prevents unilateral action)
- CloudTrail provides immutable, independent audit trail of all KMS operations
- Automated alerts on anomalous key usage patterns

#### 4.2.4 User Provisioning

| Action                       | Who Can Perform                            | Control                                         | Audit                     |
| ---------------------------- | ------------------------------------------ | ----------------------------------------------- | ------------------------- |
| Create platform user account | System (self-service via Replit Auth)      | Automated provisioning with default permissions | Account creation logged   |
| Assign user roles            | CEO (customer admin), CTO (platform admin) | RBAC assignment requires business justification | Role assignment audit log |
| Elevate privileges           | CEO approval required                      | Written approval for elevated access            | Privilege change logged   |
| Revoke access                | Any team member (immediate for security)   | Immediate revocation capability for incidents   | Access revocation logged  |
| Review access rights         | CEO (quarterly)                            | Quarterly access review of all user accounts    | Review results documented |

## 5. Technical Enforcement Mechanisms

### 5.1 Role-Based Access Control (RBAC)

Halogate enforces RBAC at the application level with 10 defined compliance roles:

| Enforcement Layer        | Mechanism                                     | SoD Contribution                                          |
| ------------------------ | --------------------------------------------- | --------------------------------------------------------- |
| Application RBAC         | 10 compliance roles with defined permissions  | Users can only perform actions within their assigned role |
| Multi-tenant Isolation   | orgProfileId required on all database queries | Prevents cross-tenant data access regardless of role      |
| AWS IAM                  | Separate IAM roles for different services     | Infrastructure access separated by function               |
| GitHub Branch Protection | Minimum 1 reviewer for PR approval            | Code changes require independent review                   |
| AWS KMS Key Policies     | Separate policies for key admin vs. key usage | Key management separated from key usage                   |

### 5.2 Automated Controls

| Control                  | What It Enforces                               | Independence                                                    |
| ------------------------ | ---------------------------------------------- | --------------------------------------------------------------- |
| CI/CD Pipeline           | Code must pass tests before deployment         | Runs independently; no team member can bypass                   |
| npm Audit (Weekly)       | Vulnerability scanning cannot be skipped       | Automated schedule (Sunday 2am UTC); results stored in database |
| GuardDuty                | Threat detection independent of team           | AWS-managed; alerts cannot be suppressed by team                |
| Security Hub             | Compliance checks independent of configuration | Automated standards checking; findings immutable                |
| CloudTrail               | All API actions logged immutably               | Cannot be modified or deleted by team members                   |
| Circuit Breaker Patterns | Automatic service degradation                  | Application-level; operates without human intervention          |
| Breach Sentinel          | Continuous monitoring for data exposure        | Automated; alerts entire team simultaneously                    |

### 5.3 Approval Workflows

| Process                     | Initiator                 | Approver                          | Mechanism                       |
| --------------------------- | ------------------------- | --------------------------------- | ------------------------------- |
| Code merge to main          | Any developer             | Different team member             | GitHub PR review                |
| Policy approval             | CTO or Engineer (author)  | CEO                               | Document signature              |
| Financial expenditure       | Any team member (request) | CEO                               | Written approval                |
| Production database changes | CTO (execute)             | CEO (approve significant changes) | Documented approval + audit log |
| Customer data deletion      | Customer request (DSAR)   | CEO reviews + CTO executes        | DSAR workflow with audit trail  |
| Security exception          | Requestor                 | CEO + CTO both must approve       | Exception form (GOV-006)        |
| New AWS service deployment  | CTO                       | CEO (cost/risk review)            | Change management record        |

## 6. Compensating Controls Summary

Where full SoD cannot be achieved due to team size, the following compensating controls provide equivalent assurance:

| Gap                                                        | Compensating Controls                                                                                                                         | Residual Risk                                                                              | Risk Acceptance                                                                                       |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| CTO manages security monitoring AND security configuration | 1. GuardDuty/Security Hub automated and independent; 2. CEO quarterly security review; 3. Immutable CloudTrail logs                           | Medium - CTO could theoretically suppress findings, but AWS services operate independently | Accepted - automated monitoring provides independent assurance; will be fully separated as team grows |
| Small team means limited peer review capacity              | 1. Mandatory PR reviews (enforced by GitHub); 2. Automated testing; 3. Weekly security scans; 4. Comprehensive audit logging                  | Low-Medium - Collusion between 2 of 3 team members theoretically possible                  | Accepted - automated controls provide significant independent verification                            |
| CTO has broad infrastructure access                        | 1. CloudTrail logs all actions immutably; 2. CEO reviews access and actions quarterly; 3. Principle of least privilege applied within AWS IAM | Medium - CTO has necessary broad access for operations                                     | Accepted - necessary for operational efficiency; will add dedicated security role as team grows       |

## 7. SoD Improvement Plan

As Halogate grows, the following SoD improvements are planned:

| Team Size   | Planned Separation                                                | Timeline            |
| ----------- | ----------------------------------------------------------------- | ------------------- |
| 4-5 people  | Separate DevOps/Infrastructure role from development              | When next hire made |
| 6-8 people  | Dedicated security monitoring role (separate from administration) | Q1-Q2 2027          |
| 8-10 people | Separate DBA role from application development                    | Q3-Q4 2027          |
| 10+ people  | Full SoD implementation with dedicated security team              | 2028+               |

## 8. Review Schedule

| Activity                                   | Frequency     | Next Due      | Owner |
| ------------------------------------------ | ------------- | ------------- | ----- |
| Full SoD matrix review                     | Semi-annually | August 2026   | CEO   |
| Access rights review (supports SoD)        | Quarterly     | May 2026      | CEO   |
| Compensating controls effectiveness review | Annually      | February 2027 | CEO   |
| SoD audit log review                       | Quarterly     | May 2026      | CEO   |

## 9. Change Log

| Date             | Version | Change Description          | Author        |
| ---------------- | ------- | --------------------------- | ------------- |
| February 6, 2026 | 1.0     | Initial SoD matrix creation | CEO / Founder |

## 10. Related Documents

| Document                              | Reference |
| ------------------------------------- | --------- |
| Security Governance Committee Charter | GOV-001   |
| Risk Appetite Statement               | GOV-002   |
| Asset Register                        | GOV-024   |
| Post-Incident Review Process          | GOV-026   |
| Security Exception Management         | GOV-006   |

---

## 11. Approval and Signature

| Role                 | Name          | Signature         | Date             |
| -------------------- | ------------- | ----------------- | ---------------- |
| **Document Owner**   | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver**         | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Technical Review** | CTO           | Geoffrey Madu Jr. | February 6, 2026 |

**Approval Statement:** I have reviewed this Segregation of Duties Matrix and confirm it accurately reflects Halogate's current organizational structure, the limitations of a 3-person team, and the compensating controls in place. I accept the residual risks documented herein and commit to improving SoD as the team grows.

**CEO Signature:** Geoffrey Madu Jr.

**Date:** February 6, 2026

---

_This document is classified as Internal and must not be shared outside of Halogate without explicit CEO approval. It contains details about organizational controls and known limitations._
