# GOV-024: Information Asset Register

| Field                        | Value                                                        |
| ---------------------------- | ------------------------------------------------------------ |
| **Document ID**              | GOV-024                                                      |
| **Version**                  | 1.0                                                          |
| **Classification**           | Internal                                                     |
| **Owner**                    | CTO                                                          |
| **Approver**                 | CEO / Founder                                                |
| **Effective Date**           | February 6, 2026                                             |
| **Next Review Date**         | August 6, 2026                                               |
| **ISO 27001:2022 Reference** | A.5.9 - Inventory of information and other associated assets |

---

## 1. Purpose

This Information Asset Register provides a comprehensive inventory of all information assets owned, managed, or processed by Halogate. It establishes asset ownership, classification, and protection requirements to ensure appropriate security controls are applied based on asset value and sensitivity.

## 2. Scope

This register covers all information assets across:

- Hardware (team devices)
- Software (platform, dependencies, tools)
- Data (customer data, operational data, compliance data)
- Cloud infrastructure (AWS services and resources)
- Intellectual property (source code, algorithms, documentation)

## 3. Data Classification Scheme

All assets are classified using the following four-tier scheme:

| Classification   | Definition                                                                                           | Examples                                                                                                  | Handling Requirements                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Restricted**   | Highest sensitivity. Unauthorized disclosure would cause severe damage to Halogate or its customers. | Customer encryption keys, BYOK key material, authentication secrets, database credentials, API keys       | Encrypted at rest and in transit. Access limited to named individuals. Full audit logging. No copies without CEO approval. |
| **Confidential** | Sensitive business or customer information. Unauthorized disclosure would cause significant harm.    | Customer PII, compliance data, audit trails, security configurations, source code, financial records      | Encrypted at rest and in transit. Access controlled via RBAC. Audit logged. Shared only with authorized personnel.         |
| **Internal**     | Information for internal use. Not intended for public disclosure but limited harm if disclosed.      | Internal policies, meeting notes, architecture diagrams, operational procedures, team communications      | Access limited to Halogate team. Stored in access-controlled systems. No special encryption beyond standard.               |
| **Public**       | Information explicitly approved for public disclosure.                                               | Marketing website content, public API documentation, blog posts, press releases, public trust center data | No access restrictions. Published through approved channels only. Version controlled.                                      |

### 3.1 Classification Decision Guide

When classifying a new asset, apply these questions in order:

1. Does it contain customer data or secrets? → **Restricted** or **Confidential**
2. Could disclosure cause financial or reputational harm? → **Confidential**
3. Is it intended only for the team? → **Internal**
4. Is it explicitly approved for public viewing? → **Public**

**Default classification:** Internal (when uncertain, classify higher and review)

## 4. Asset Register

### 4.1 Hardware Assets

| Asset ID | Asset Name                | Owner    | Classification | Location                      | Access Controls                                         | Backup Status               | Notes                                  |
| -------- | ------------------------- | -------- | -------------- | ----------------------------- | ------------------------------------------------------- | --------------------------- | -------------------------------------- |
| HW-001   | CEO Laptop (MacBook)      | CEO      | Confidential   | Remote (CEO home office)      | FileVault encryption, biometric login, strong password  | iCloud + local Time Machine | Primary device for CEO operations      |
| HW-002   | CTO Laptop (MacBook)      | CTO      | Confidential   | Remote (CTO home office)      | FileVault encryption, biometric login, strong password  | iCloud + local backup       | Primary device for CTO operations      |
| HW-003   | Engineer Laptop (MacBook) | Engineer | Confidential   | Remote (Engineer home office) | FileVault encryption, biometric login, strong password  | iCloud + local backup       | Primary device for Engineer operations |
| HW-004   | CEO Mobile Device         | CEO      | Internal       | CEO personal device           | Biometric lock, MDM-enrolled (if applicable), encrypted | Cloud backup                | Used for 2FA, emergency communications |
| HW-005   | CTO Mobile Device         | CTO      | Internal       | CTO personal device           | Biometric lock, encrypted                               | Cloud backup                | Used for 2FA, on-call alerts           |
| HW-006   | Engineer Mobile Device    | Engineer | Internal       | Engineer personal device      | Biometric lock, encrypted                               | Cloud backup                | Used for 2FA, on-call alerts           |

**Hardware Security Requirements:**

- All laptops must use full-disk encryption (FileVault or BitLocker)
- All devices must use screen lock with biometric or strong password
- All devices must have current OS and security patches
- Lost/stolen devices must be reported immediately and remotely wiped

### 4.2 Software Assets

| Asset ID | Asset Name                    | Owner | Classification | Location                                      | Access Controls                                 | Backup Status                | License Type              |
| -------- | ----------------------------- | ----- | -------------- | --------------------------------------------- | ----------------------------------------------- | ---------------------------- | ------------------------- |
| SW-001   | Halogate Platform (Backend)   | CTO   | Confidential   | GitHub private repository + Replit deployment | RBAC, branch protection, code review required   | Git repository (distributed) | Proprietary               |
| SW-002   | Halogate Platform (Frontend)  | CTO   | Confidential   | GitHub private repository + Replit deployment | RBAC, branch protection, code review required   | Git repository (distributed) | Proprietary               |
| SW-003   | Drizzle ORM Migrations        | CTO   | Confidential   | GitHub repository (db/migrations/)            | Repository access controls                      | Git repository               | Proprietary schema        |
| SW-004   | Node.js Runtime               | CTO   | Public         | Replit environment                            | Managed by Replit                               | N/A (reinstallable)          | MIT                       |
| SW-005   | npm Dependencies              | CTO   | Internal       | package-lock.json in repository               | npm registry, lock file ensures reproducibility | Git repository               | Various OSS (see GOV-027) |
| SW-006   | PostgreSQL Database Engine    | CTO   | Internal       | Neon managed service                          | IAM, connection credentials                     | Managed by Neon              | PostgreSQL License        |
| SW-007   | AWS SDK                       | CTO   | Internal       | npm dependency                                | Package management                              | Git repository               | Apache 2.0                |
| SW-008   | GitHub (Source Control)       | CTO   | Confidential   | github.com                                    | MFA, SSO, branch protection                     | Distributed Git              | Commercial SaaS           |
| SW-009   | Slack (Communication)         | CEO   | Internal       | slack.com                                     | MFA, workspace access control                   | Slack retention policy       | Commercial SaaS           |
| SW-010   | Replit (Development Platform) | CTO   | Confidential   | replit.com                                    | Account authentication, workspace access        | Replit managed               | Commercial SaaS           |

### 4.3 Data Assets

| Asset ID | Asset Name                     | Owner | Classification | Location                                          | Access Controls                                        | Backup Status                            | Retention                                       |
| -------- | ------------------------------ | ----- | -------------- | ------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------- | ----------------------------------------------- |
| DA-001   | Customer Organization Profiles | CEO   | Confidential   | PostgreSQL database                               | RBAC, multi-tenant isolation, encrypted at rest        | Continuous replication + daily snapshots | Duration of contract + 1 year                   |
| DA-002   | Customer PII (User Data)       | CEO   | Restricted     | PostgreSQL database                               | RBAC, tenant isolation, PII masking in logs, encrypted | Continuous replication + daily snapshots | Per data retention policy and DSAR requests     |
| DA-003   | Compliance Policies & Controls | CTO   | Confidential   | PostgreSQL database                               | RBAC, tenant isolation                                 | Continuous replication + daily snapshots | Duration of contract + 7 years                  |
| DA-004   | Audit Trail Logs               | CTO   | Confidential   | PostgreSQL database + S3 archive                  | Append-only, RBAC, tamper-evident                      | Database replication + S3 versioning     | 7 years minimum                                 |
| DA-005   | BYOK Key Material              | CTO   | Restricted     | AWS KMS (customer keys never stored in plaintext) | KMS key policies, IAM, 3-point handshake               | Multi-region KMS replication             | Per customer agreement                          |
| DA-006   | Data Encryption Keys (DEKs)    | CTO   | Restricted     | PostgreSQL (encrypted by CMKs)                    | Application-level access via KMS                       | Database replication                     | Lifecycle managed per key rotation policy       |
| DA-007   | Security Scan Results          | CTO   | Confidential   | PostgreSQL database + S3                          | RBAC, internal access only                             | Database replication                     | 3 years                                         |
| DA-008   | DSAR Request Records           | CEO   | Restricted     | PostgreSQL database                               | RBAC, tenant isolation, encrypted                      | Continuous replication                   | Per GDPR requirements (minimum 3 years)         |
| DA-009   | Breach Sentinel Findings       | CTO   | Confidential   | PostgreSQL database                               | RBAC, internal monitoring access                       | Database replication                     | 3 years                                         |
| DA-010   | Platform Configuration         | CTO   | Confidential   | Environment variables, AWS Secrets Manager        | IAM roles, Secrets Manager access policies             | AWS managed backup                       | Indefinite                                      |
| DA-011   | Marketing Content              | CEO   | Public         | Git repository, website                           | Public access (published content)                      | Git repository                           | Indefinite                                      |
| DA-012   | Governance Documentation       | CEO   | Internal       | Git repository (docs/governance/)                 | Repository access controls                             | Git repository                           | Per review schedule                             |
| DA-013   | Financial Records              | CEO   | Confidential   | Accounting system                                 | CEO access only                                        | System backup                            | 7 years                                         |
| DA-014   | Customer Contracts             | CEO   | Confidential   | Document storage (encrypted)                      | CEO access, legal review                               | Encrypted backup                         | Duration of contract + 7 years                  |
| DA-015   | Consent Records                | CEO   | Confidential   | PostgreSQL database                               | RBAC, tenant isolation                                 | Continuous replication                   | Per regulatory requirement (typically 5+ years) |

### 4.4 Cloud Infrastructure Assets

| Asset ID | Asset Name                  | Owner | Classification | Location                         | Access Controls                           | Backup Status                    | Purpose                                  |
| -------- | --------------------------- | ----- | -------------- | -------------------------------- | ----------------------------------------- | -------------------------------- | ---------------------------------------- |
| CI-001   | AWS S3 Buckets              | CTO   | Confidential   | AWS (primary region)             | IAM policies, bucket policies, encryption | Cross-region replication         | Document storage, backups, static assets |
| CI-002   | AWS KMS Keys (CMKs)         | CTO   | Restricted     | AWS KMS (multi-region)           | KMS key policies, IAM roles               | Multi-region replication         | Envelope encryption, BYOK                |
| CI-003   | AWS SES Configuration       | CTO   | Internal       | AWS SES                          | IAM policies, domain verification         | Configuration documented         | Transactional email delivery             |
| CI-004   | AWS CloudFront Distribution | CTO   | Internal       | AWS CloudFront (global edge)     | Origin access identity, WAF integration   | Configuration documented         | CDN, DDoS protection                     |
| CI-005   | AWS Lambda Functions        | CTO   | Confidential   | AWS Lambda                       | IAM execution roles, VPC config           | Code in Git repository           | Serverless compute for async tasks       |
| CI-006   | AWS Step Functions          | CTO   | Confidential   | AWS Step Functions               | IAM execution roles                       | State machine definitions in Git | Workflow orchestration                   |
| CI-007   | AWS EventBridge Rules       | CTO   | Internal       | AWS EventBridge                  | IAM policies                              | Rule definitions documented      | Event-driven architecture                |
| CI-008   | AWS SNS Topics              | CTO   | Internal       | AWS SNS                          | IAM policies, subscription auth           | Configuration documented         | Notifications and alerts                 |
| CI-009   | AWS WAF Rules               | CTO   | Confidential   | AWS WAF (attached to CloudFront) | IAM policies                              | Rule configuration documented    | Web application firewall                 |
| CI-010   | AWS GuardDuty               | CTO   | Confidential   | AWS GuardDuty                    | IAM policies                              | Findings exported to S3          | Threat detection                         |
| CI-011   | AWS Security Hub            | CTO   | Confidential   | AWS Security Hub                 | IAM policies                              | Findings exported to S3          | Security posture management              |
| CI-012   | AWS Config Rules            | CTO   | Internal       | AWS Config                       | IAM policies                              | Configuration history in S3      | Configuration compliance                 |
| CI-013   | AWS Inspector               | CTO   | Internal       | AWS Inspector                    | IAM policies                              | Assessment results in S3         | Vulnerability assessment                 |
| CI-014   | AWS Macie                   | CTO   | Confidential   | AWS Macie                        | IAM policies                              | Findings exported to S3          | Sensitive data discovery                 |
| CI-015   | AWS Secrets Manager         | CTO   | Restricted     | AWS Secrets Manager              | IAM policies, resource policies           | AWS managed redundancy           | Secrets storage                          |
| CI-016   | AWS CloudTrail              | CTO   | Confidential   | AWS CloudTrail                   | IAM policies, S3 bucket policy            | S3 with lifecycle policy         | API audit logging                        |
| CI-017   | AWS IAM Roles & Policies    | CTO   | Restricted     | AWS IAM                          | Root account MFA, policy review           | Configuration documented         | Access management                        |

### 4.5 Intellectual Property Assets

| Asset ID | Asset Name                               | Owner                        | Classification | Location                     | Access Controls                                   | Backup Status              | Protection                                |
| -------- | ---------------------------------------- | ---------------------------- | -------------- | ---------------------------- | ------------------------------------------------- | -------------------------- | ----------------------------------------- |
| IP-001   | Halogate Source Code                     | CEO (legal), CTO (technical) | Confidential   | GitHub private repository    | Repository access, branch protection, code review | Distributed Git clones     | Proprietary, employee IP assignment       |
| IP-002   | Compliance Algorithms (Scoring, Mapping) | CEO                          | Confidential   | Source code repository       | Repository access                                 | Git repository             | Proprietary trade secret                  |
| IP-003   | Privacy Control Matrix (2,016 controls)  | CEO                          | Confidential   | PostgreSQL database + source | RBAC, database access controls                    | Database replication + Git | Proprietary, competitive advantage        |
| IP-004   | Chain Evidence Mesh Architecture         | CEO                          | Confidential   | Source code + documentation  | Repository access                                 | Git repository             | Proprietary architecture                  |
| IP-005   | Halogate Brand / Trademarks              | CEO                          | Internal       | Brand assets storage         | CEO approval for usage                            | Cloud backup               | Trademark registration (pending)          |
| IP-006   | Platform Documentation                   | CEO                          | Internal       | Git repository (docs/)       | Repository access                                 | Git repository             | Proprietary                               |
| IP-007   | API Documentation (Public)               | CTO                          | Public         | Published documentation      | Public access                                     | Git repository             | Published under terms of use              |
| IP-008   | Marketing Materials                      | CEO                          | Public         | Website, marketing channels  | CEO approval for publication                      | Cloud backup               | Copyright Halogate                        |
| IP-009   | Customer-Generated Content               | Customer (data controller)   | Confidential   | PostgreSQL database          | Tenant isolation, RBAC                            | Database replication       | Customer owns; Halogate processes per DPA |

## 5. Asset Lifecycle Management

### 5.1 Acquisition

| Step              | Description                                | Responsible                                   | Documentation Required         |
| ----------------- | ------------------------------------------ | --------------------------------------------- | ------------------------------ |
| 1. Request        | Team member identifies need for new asset  | Requestor                                     | Informal request (Slack/email) |
| 2. Approval       | CEO approves acquisition (all purchases)   | CEO                                           | Written approval (email/Slack) |
| 3. Classification | Assign data classification level           | CTO (technical assets), CEO (business assets) | Update this register           |
| 4. Procurement    | Purchase or provision asset                | Approved team member                          | Receipt/invoice                |
| 5. Configuration  | Apply security controls per classification | CTO                                           | Configuration record           |
| 6. Registration   | Add to this asset register                 | CTO                                           | This document updated          |

### 5.2 Use and Maintenance

| Activity                    | Frequency                                | Responsible  | Documentation                    |
| --------------------------- | ---------------------------------------- | ------------ | -------------------------------- |
| Access review               | Quarterly                                | CTO          | Access review log                |
| Patch management (software) | Weekly (automated npm audit) + as needed | CTO          | Security scan results (database) |
| Hardware updates            | As needed, minimum annually              | Device owner | Update record                    |
| Classification review       | Semi-annually (with register review)     | Asset owner  | This document updated            |
| Backup verification         | Monthly (automated) + quarterly (manual) | CTO          | Backup test records              |

### 5.3 Disposal

| Step                               | Description                                         | Responsible                  | Documentation Required     |
| ---------------------------------- | --------------------------------------------------- | ---------------------------- | -------------------------- |
| 1. Identify                        | Asset no longer needed or end of life               | Asset owner                  | Disposal request           |
| 2. Data Sanitization               | Remove all data per classification level            | CTO                          | Sanitization certificate   |
| 3. Revoke Access                   | Remove all access to/from asset                     | CTO                          | Access revocation record   |
| 4. Physical Destruction (hardware) | Destroy storage media if Restricted data was stored | Approved destruction service | Certificate of Destruction |
| 5. Decommission (cloud)            | Delete cloud resources, verify no residual data     | CTO                          | Decommission checklist     |
| 6. Deregister                      | Remove from this asset register                     | CTO                          | This document updated      |

**Disposal Methods by Classification:**

| Classification | Software/Cloud                                                               | Hardware                                  |
| -------------- | ---------------------------------------------------------------------------- | ----------------------------------------- |
| Restricted     | Crypto-shredding (delete encryption keys) + resource deletion + verification | Physical destruction of storage media     |
| Confidential   | Secure deletion + resource removal                                           | Secure wipe (DoD 5220.22-M or equivalent) |
| Internal       | Standard deletion                                                            | Factory reset                             |
| Public         | Standard deletion                                                            | Standard disposal                         |

## 6. Review Schedule

| Review Activity            | Frequency                            | Next Due    | Owner        |
| -------------------------- | ------------------------------------ | ----------- | ------------ |
| Full asset register review | Semi-annually                        | August 2026 | CTO          |
| New asset registration     | As acquired                          | Ongoing     | CTO          |
| Classification review      | Semi-annually (with register review) | August 2026 | Asset owners |
| Access control review      | Quarterly                            | May 2026    | CTO          |
| Disposal verification      | As needed                            | Ongoing     | CTO          |

## 7. Change Log

| Date             | Version | Change Description              | Author |
| ---------------- | ------- | ------------------------------- | ------ |
| February 6, 2026 | 1.0     | Initial asset register creation | CTO    |

## 8. Related Documents

| Document                     | Reference                           |
| ---------------------------- | ----------------------------------- |
| Business Continuity Plan     | GOV-022                             |
| ICT Continuity Plan          | GOV-023                             |
| Segregation of Duties Matrix | GOV-025                             |
| IP Rights Register           | GOV-027                             |
| Data Classification Policy   | Platform data classification scheme |

---

## 9. Approval and Signature

| Role               | Name          | Signature         | Date             |
| ------------------ | ------------- | ----------------- | ---------------- |
| **Document Owner** | CTO           | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver**       | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |

**Approval Statement:** I have reviewed this Information Asset Register and confirm it accurately reflects Halogate's current information assets, their classification, and protection requirements. I authorize its implementation and commit to the review schedule defined herein.

**CEO Signature:** Geoffrey Madu Jr.

**Date:** February 6, 2026

---

_This document is classified as Internal and must not be shared outside of Halogate without explicit CEO approval. It contains a comprehensive inventory of organizational assets and their security classifications._
