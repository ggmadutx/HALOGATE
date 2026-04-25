# GOV-030: Supplier Security Requirements

| Field                         | Value                                                                                                                                                                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-030                                                                                                                                                                                                                                                              |
| **Title**                     | Supplier Security Requirements                                                                                                                                                                                                                                       |
| **Version**                   | 1.0                                                                                                                                                                                                                                                                  |
| **Classification**            | Confidential                                                                                                                                                                                                                                                         |
| **Owner**                     | CEO / Data Protection Officer                                                                                                                                                                                                                                        |
| **Approver**                  | CEO                                                                                                                                                                                                                                                                  |
| **Effective Date**            | March 10, 2026                                                                                                                                                                                                                                                       |
| **Next Review Date**          | March 10, 2027                                                                                                                                                                                                                                                       |
| **ISO 27001:2022 References** | A.5.19 (Information Security in Supplier Relationships), A.5.20 (Addressing Information Security Within Supplier Agreements), A.5.21 (Managing Information Security in the ICT Supply Chain), A.5.22 (Monitoring, Review and Change Management of Supplier Services) |
| **ISO 27701:2019 References** | 6.12.1.2 (Addressing Security Within Supplier Agreements), B.8.5.6 (Disclosure of Sub-contracted PII Processing)                                                                                                                                                     |

---

## 1. Purpose

This document defines the security requirements that Halogate applies to all suppliers, vendors, and service providers. It establishes tiered security controls based on each supplier's level of access to Halogate data and systems, ensuring that the security and privacy of our customers' data is maintained throughout the supply chain.

**Honest Context:** Halogate is a 3-person startup. We rely heavily on established cloud providers (AWS, Neon, Replit) and AI service providers (OpenAI, Anthropic) whose security programs far exceed what we could build internally. Our supplier security approach focuses on selecting providers with mature security programs and contractually binding them to appropriate protections, rather than imposing controls we cannot realistically audit ourselves.

---

## 2. Scope

This policy applies to all third-party suppliers, vendors, and service providers that:

- Provide services to Halogate
- Have access to Halogate systems or networks
- Process, store, or transmit data on behalf of Halogate or Halogate's customers
- Provide software, hardware, or cloud infrastructure used by Halogate

---

## 3. Supplier Tier Classification

### 3.1 Tier Definitions

| Tier                     | Data Access Level                  | Description                                                                                   | Examples                                                                                 |
| ------------------------ | ---------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Tier 1 - Critical**    | Full access to PII / customer data | Sub-processors that process, store, or have technical access to customer PII or platform data | AWS (infrastructure), Neon (database)                                                    |
| **Tier 2 - Significant** | Limited / transient access to PII  | Services that receive limited PII for specific processing functions                           | OpenAI (AI features), Anthropic (AI features), Resend (email delivery), Replit (hosting) |
| **Tier 3 - Minimal**     | No direct access to PII            | Services that support operations but do not access customer data                              | Domain registrars, analytics tools (aggregated only), development tools                  |

### 3.2 Tier Classification Criteria

Each supplier is classified based on:

1. Whether the supplier processes, stores, or transmits PII
2. Volume and sensitivity of data accessible
3. Whether access is persistent or transient
4. Whether the supplier is in the data processing chain for customer data
5. Criticality to Halogate's service delivery

---

## 4. Security Requirements by Tier

### 4.1 Tier 1 - Critical Suppliers (Full PII Access)

| Control Area                 | Requirement                                                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------- |
| **Certifications**           | Must hold SOC 2 Type II, ISO 27001, or equivalent. Annual renewal evidence required.      |
| **Encryption at Rest**       | AES-256 or equivalent for all data at rest                                                |
| **Encryption in Transit**    | TLS 1.2+ for all data in transit                                                          |
| **Access Control**           | RBAC with least privilege; MFA for administrative access                                  |
| **Data Residency**           | Must support data residency in regions required by Halogate's customers (minimum: US, EU) |
| **Incident Response**        | Documented incident response plan; 72-hour breach notification to Halogate                |
| **Business Continuity**      | Documented BCP/DR with defined RPO/RTO                                                    |
| **Data Segregation**         | Logical or physical separation of Halogate data from other customers                      |
| **Audit Logging**            | Comprehensive audit logs retained minimum 12 months                                       |
| **Vulnerability Management** | Regular vulnerability scanning and patching program                                       |
| **Penetration Testing**      | Annual third-party penetration test with remediation evidence                             |
| **Sub-processor Controls**   | Must notify Halogate of sub-processor changes; flow-down of security requirements         |
| **Data Deletion**            | Must support data deletion/return upon contract termination within 30 days                |
| **DPA Required**             | Yes - Data Processing Agreement with GDPR Article 28 provisions                           |
| **Right to Audit**           | Contractual right to audit (may be satisfied by SOC 2 reports)                            |

### 4.2 Tier 2 - Significant Suppliers (Limited PII Access)

| Control Area              | Requirement                                                                    |
| ------------------------- | ------------------------------------------------------------------------------ |
| **Certifications**        | SOC 2 Type II, ISO 27001, or documented security program                       |
| **Encryption in Transit** | TLS 1.2+ for all data in transit                                               |
| **Encryption at Rest**    | Encryption at rest for any stored data                                         |
| **Access Control**        | Role-based access; MFA for administrative access                               |
| **Data Minimization**     | Must process only the minimum data necessary for the service                   |
| **Data Retention**        | Must not retain PII beyond the processing duration unless contractually agreed |
| **Incident Response**     | 72-hour breach notification to Halogate                                        |
| **API Security**          | Secure API authentication (API keys, OAuth 2.0)                                |
| **DPA Required**          | Yes, if processing PII on behalf of Halogate or customers                      |
| **Data Deletion**         | Must support data deletion upon request within 30 days                         |

### 4.3 Tier 3 - Minimal Suppliers (No PII Access)

| Control Area              | Requirement                                                         |
| ------------------------- | ------------------------------------------------------------------- |
| **Security Practices**    | Reasonable security practices documented on website or upon request |
| **Encryption in Transit** | TLS 1.2+ for service access                                         |
| **Account Security**      | MFA available for Halogate's account                                |
| **Incident Response**     | Notification of security incidents that may affect Halogate         |
| **DPA Required**          | Generally not required unless data access changes                   |

---

## 5. Security Assessment Questionnaire

The following questionnaire is sent to prospective Tier 1 and Tier 2 suppliers. Tier 3 suppliers undergo a lightweight review based on publicly available information.

### 5.1 Supplier Security Assessment Questionnaire

**Section A: Organization & Governance**

| #   | Question                                                                                                   | Response |
| --- | ---------------------------------------------------------------------------------------------------------- | -------- |
| A1  | Company legal name, jurisdiction of incorporation, and primary office locations                            |          |
| A2  | Do you hold SOC 2 Type II, ISO 27001, or equivalent certifications? If yes, provide report date and scope. |          |
| A3  | Do you have a dedicated security team or named security officer?                                           |          |
| A4  | Do you maintain a formal information security policy? When was it last reviewed?                           |          |
| A5  | Do you carry cyber liability insurance? If yes, what coverage limits?                                      |          |

**Section B: Data Handling**

| #   | Question                                                                        | Response |
| --- | ------------------------------------------------------------------------------- | -------- |
| B1  | What categories of Halogate data will you process, store, or transmit?          |          |
| B2  | In which countries/regions will Halogate data be stored or processed?           |          |
| B3  | Do you use sub-processors? If yes, list them and their roles.                   |          |
| B4  | How is Halogate's data logically or physically segregated from other customers? |          |
| B5  | What is your data retention policy? Can data be deleted upon request?           |          |
| B6  | Do you process data for your own purposes (analytics, model training, etc.)?    |          |

**Section C: Technical Controls**

| #   | Question                                                                            | Response |
| --- | ----------------------------------------------------------------------------------- | -------- |
| C1  | What encryption standards do you use for data at rest and in transit?               |          |
| C2  | How is access to Halogate data controlled? (RBAC, MFA, etc.)                        |          |
| C3  | Do you maintain audit logs of access to customer data? Retention period?            |          |
| C4  | What is your vulnerability management and patching cadence?                         |          |
| C5  | When was your last third-party penetration test? Were critical findings remediated? |          |
| C6  | Do you have a formal change management process?                                     |          |

**Section D: Incident Management**

| #   | Question                                                                    | Response |
| --- | --------------------------------------------------------------------------- | -------- |
| D1  | Do you have a documented incident response plan?                            |          |
| D2  | What is your breach notification timeframe to affected customers?           |          |
| D3  | Have you experienced a data breach in the past 24 months? If yes, describe. |          |
| D4  | Do you conduct incident response tabletop exercises? Frequency?             |          |

**Section E: Business Continuity**

| #   | Question                                                 | Response |
| --- | -------------------------------------------------------- | -------- |
| E1  | Do you have a documented business continuity plan?       |          |
| E2  | What are your RPO and RTO targets?                       |          |
| E3  | When was your BCP last tested?                           |          |
| E4  | Do you maintain geographically redundant infrastructure? |          |

**Section F: Privacy & Compliance**

| #   | Question                                                                   | Response |
| --- | -------------------------------------------------------------------------- | -------- |
| F1  | Are you GDPR compliant? Do you have a Data Protection Officer?             |          |
| F2  | Will you sign a Data Processing Agreement (DPA) with Halogate?             |          |
| F3  | Do you support data subject access requests (DSARs) and deletion requests? |          |
| F4  | Do you conduct privacy impact assessments for new features/changes?        |          |

---

## 6. Contractual Security Clauses

All supplier agreements must include the following clauses (adapted by tier):

### 6.1 Mandatory Clauses (All Tiers)

1. **Confidentiality:** Supplier shall treat all Halogate information as confidential and not disclose to third parties without prior written consent.

2. **Security Standards:** Supplier shall maintain information security controls consistent with industry standards and no less protective than described in this document for the applicable tier.

3. **Incident Notification:** Supplier shall notify Halogate of any confirmed or suspected security incident involving Halogate data within **72 hours** of detection. Notification shall include: nature of the incident, data categories affected, estimated number of records, remedial actions taken, and designated contact person.

4. **Compliance with Laws:** Supplier shall comply with all applicable data protection and privacy laws, including GDPR where applicable.

5. **Termination Provisions:** Upon termination of the agreement, Supplier shall return or securely destroy all Halogate data within 30 days and provide written certification of destruction.

### 6.2 Additional Clauses (Tier 1 & Tier 2)

6. **Data Processing Agreement:** A Data Processing Agreement conforming to GDPR Article 28 shall be executed as an addendum to the main agreement.

7. **Right to Audit:** Halogate reserves the right to audit the Supplier's compliance with security requirements, either directly or through an independent third-party auditor. Supplier may satisfy this requirement by providing current SOC 2 Type II reports or equivalent.

8. **Sub-processor Restrictions:** Supplier shall not engage additional sub-processors for Halogate data without prior written notification (minimum 30 days). Supplier shall impose equivalent security obligations on all sub-processors.

9. **Data Minimization:** Supplier shall process only the minimum data necessary to provide the contracted service.

10. **Data Location:** Supplier shall not transfer Halogate data outside agreed regions without prior written consent.

### 6.3 Additional Clauses (Tier 1 Only)

11. **Business Continuity:** Supplier shall maintain and test business continuity and disaster recovery plans at least annually.

12. **Penetration Testing:** Supplier shall conduct or commission annual penetration tests and share summary results upon request.

13. **Personnel Security:** Supplier shall ensure personnel with access to Halogate data have undergone background checks appropriate to their role and jurisdiction.

---

## 7. Ongoing Monitoring Requirements

### 7.1 Monitoring Schedule

| Activity                         | Tier 1       | Tier 2        | Tier 3        |
| -------------------------------- | ------------ | ------------- | ------------- |
| SOC 2 / certification review     | Annually     | Annually      | N/A           |
| Security questionnaire refresh   | Annually     | Every 2 years | Every 3 years |
| DPA review                       | Annually     | Annually      | N/A           |
| Service performance review       | Quarterly    | Semi-annually | Annually      |
| Sub-processor change monitoring  | Continuous   | Continuous    | N/A           |
| Security incident review         | Per incident | Per incident  | Per incident  |
| Contract renewal security review | At renewal   | At renewal    | At renewal    |

### 7.2 Continuous Monitoring Triggers

A re-assessment is triggered outside the regular schedule when:

- Supplier experiences a publicly disclosed security breach
- Significant change in services provided to Halogate
- Change in supplier ownership or corporate structure
- Supplier's security certification lapses or is revoked
- Regulatory changes affecting the supplier relationship
- Halogate changes the data shared with the supplier

---

## 8. Right to Audit

### 8.1 Audit Rights

Halogate reserves the right to:

- Request and review current SOC 2 Type II, ISO 27001, or equivalent audit reports
- Conduct or commission security assessments of supplier environments that process Halogate data
- Request evidence of specific security controls
- Request incident reports and post-incident reviews

### 8.2 Practical Approach

**Honest Note:** As a 3-person startup, Halogate does not have the resources to conduct on-site audits of major cloud providers. Our practical audit approach is:

1. **Primary Method:** Review of SOC 2 Type II / ISO 27001 reports and certifications (all current Tier 1 and Tier 2 suppliers maintain these)
2. **Secondary Method:** Security questionnaire responses and documentation review
3. **Tertiary Method:** For high-risk situations, engagement of independent third-party auditor
4. **Ongoing:** Monitoring of public breach disclosures, security advisories, and certification status

---

## 9. Data Handling and Return/Destruction

### 9.1 During Service

- Supplier must process data only as instructed by Halogate
- Data must be encrypted at rest and in transit per tier requirements
- Access to data must be limited to personnel who require it for service delivery
- Supplier must maintain audit logs of data access

### 9.2 Upon Termination

- Supplier must return all Halogate data in a standard, readable format within 30 days of termination
- After confirmed return, supplier must securely destroy all copies of Halogate data
- Supplier must provide written certification of data destruction
- Destruction must use methods consistent with NIST SP 800-88 or equivalent
- Backup copies must be destroyed according to the supplier's standard backup rotation schedule, not exceeding 90 days

---

## 10. Sub-Contracting Restrictions

- **Tier 1 suppliers:** Must not sub-contract processing of Halogate data without prior written approval. Must provide 30 days advance notice of proposed new sub-processors.
- **Tier 2 suppliers:** Must not sub-contract processing of Halogate PII without prior written notification. Must maintain a list of sub-processors available upon request.
- **Tier 3 suppliers:** Standard sub-contracting provisions apply as per main agreement.

All sub-contractors must be bound by obligations no less protective than those imposed on the primary supplier.

---

## 11. Current Supplier Assessment Status

| Supplier      | Tier            | Service                                                        | Key Certifications                                                | DPA Status                                            | Last Review      | Next Review      |
| ------------- | --------------- | -------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------- | ---------------- | ---------------- |
| **AWS**       | 1 - Critical    | Cloud infrastructure, compute, storage, KMS, security services | SOC 2 Type II, ISO 27001, ISO 27701, CSA STAR, PCI DSS, HIPAA BAA | AWS DPA (standard) executed                           | February 6, 2026 | February 6, 2027 |
| **Neon**      | 1 - Critical    | Managed PostgreSQL database                                    | SOC 2 Type II                                                     | Neon DPA executed                                     | February 6, 2026 | February 6, 2027 |
| **Replit**    | 2 - Significant | Application hosting and development environment                | SOC 2 Type II                                                     | Replit Terms of Service (includes data provisions)    | February 6, 2026 | February 6, 2027 |
| **OpenAI**    | 2 - Significant | AI/LLM features (compliance assistance, content generation)    | SOC 2 Type II                                                     | OpenAI DPA executed; data not used for training (API) | February 6, 2026 | February 6, 2027 |
| **Anthropic** | 2 - Significant | AI/LLM features (compliance assistance, analysis)              | SOC 2 Type II                                                     | Anthropic API Terms (no training on API data)         | February 6, 2026 | February 6, 2027 |
| **Resend**    | 2 - Significant | Transactional email delivery                                   | SOC 2 Type II                                                     | Resend DPA executed                                   | February 6, 2026 | February 6, 2027 |

### 11.1 Supplier-Specific Notes

**AWS:** Primary infrastructure provider under the AWS Shared Responsibility Model. Halogate uses US and EU regions. AWS maintains extensive compliance programs verifiable via AWS Artifact. BAA in place for HIPAA-relevant workloads.

**Neon:** Serverless PostgreSQL hosting. All customer data at rest in Neon is encrypted. Neon operates on AWS infrastructure, creating a sub-processor chain (Neon > AWS).

**OpenAI:** Used for AI-powered compliance features via API. Data sent to OpenAI API is not used for model training per API terms. Halogate minimizes PII sent to OpenAI through data sanitization before API calls.

**Anthropic:** Used for AI-powered analysis features via API. Data sent via API is not used for model training per API terms. Same PII minimization approach as OpenAI.

**Resend:** Transactional email service. Processes email addresses and email content. Data retention is limited to delivery logs.

**Replit:** Development and hosting platform. Application code and runtime environment. Database connections route to Neon (external).

---

## 12. Roles and Responsibilities

| Role               | Responsibility                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| **CEO**            | Approve supplier security requirements; approve Tier 1 supplier engagements; sign DPAs                 |
| **DPO**            | Review supplier privacy practices; assess DPA adequacy; maintain supplier register                     |
| **Technical Lead** | Evaluate supplier technical security controls; review SOC 2 reports; monitor supplier security posture |

---

## 13. Document Control

| Version | Date           | Author  | Changes         |
| ------- | -------------- | ------- | --------------- |
| 1.0     | March 10, 2026 | CEO/DPO | Initial version |

---

## 14. Approval and Signature

This document has been reviewed and approved by:

**CEO / Founder:**

Name: Geoffrey Madu Jr.

Signature: Geoffrey Madu Jr.

Date: March 10, 2026

**Data Protection Officer:**

Name: Geoffrey Madu Jr.

Signature: Geoffrey Madu Jr.

Date: March 10, 2026

---

_This document is classified as **Confidential** and is intended for internal use and sharing with prospective suppliers during the engagement process. It shall not be distributed publicly without CEO approval._
