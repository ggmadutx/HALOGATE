# GOV-036: Processor-Specific Privacy Controls

| Field                         | Value                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-036                                                                                                                                                                                                                                                                                                                                                                                  |
| **Title**                     | Processor-Specific Privacy Controls                                                                                                                                                                                                                                                                                                                                                      |
| **Version**                   | 1.0                                                                                                                                                                                                                                                                                                                                                                                      |
| **Classification**            | Internal                                                                                                                                                                                                                                                                                                                                                                                 |
| **Owner**                     | CEO / Data Protection Officer                                                                                                                                                                                                                                                                                                                                                            |
| **Approver**                  | CEO                                                                                                                                                                                                                                                                                                                                                                                      |
| **Effective Date**            | March 10, 2026                                                                                                                                                                                                                                                                                                                                                                           |
| **Next Review Date**          | March 10, 2027                                                                                                                                                                                                                                                                                                                                                                           |
| **ISO 27701:2019 References** | B.8.2.2 (Organization's Purposes), B.8.2.3 (Marketing and Advertising), B.8.2.4 (Infringing Instruction), B.8.2.5 (Customer Obligations), B.8.3.1 (Obligations to PII Principals), B.8.4.1 (Temporary Files), A.7.3.7 (De-identification and Deletion of PII at End of Processing), A.7.4.3 (PII Accuracy and Quality), A.7.4.4 (PII Minimization Objectives), A.7.4.6 (Temporary Files) |
| **GDPR References**           | Article 28(3) (Processor Obligations), Article 29 (Processing Under Controller Authority), Article 32 (Security of Processing)                                                                                                                                                                                                                                                           |

---

## 1. Purpose

This document formally establishes the privacy controls that Halogate implements in its capacity as a PII Processor. It documents Halogate's commitment to processing customer personal data solely in accordance with customer instructions, and defines the specific controls that protect customer data from unauthorized use.

**Honest Context:** Halogate operates as both a PII Controller (for its own business data) and a PII Processor (for customer data processed through the compliance platform). This document addresses only the Processor role. As a privacy compliance platform, we hold ourselves to the same standards we help our customers achieve. These controls are not aspirational - they reflect our actual operational practices.

---

## 2. Scope

This document applies to:

- All processing of customer personal data by Halogate in its Processor capacity
- All Halogate team members who may access customer data
- All sub-processors engaged by Halogate (flow-down requirements)
- All systems, applications, and services that process customer data

---

## 3. No Own-Purpose Processing (ISO 27701 B.8.2.2)

### 3.1 Formal Declaration

**Halogate formally declares that it does not process customer PII for any purpose other than those specified in the applicable Data Processing Agreement (DPA) and as instructed by the customer (Controller).**

Specifically, Halogate does NOT:

- Use customer PII to develop, improve, or train its own products or services
- Use customer PII for benchmarking, analytics, or research for Halogate's own benefit
- Aggregate customer PII across tenants for any purpose
- Sell, rent, or make customer PII available to third parties for their own purposes
- Use customer PII to create derived products, datasets, or insights for Halogate's commercial use
- Profile individual data subjects within customer data for Halogate's own purposes

### 3.2 Permitted Processing

Halogate processes customer PII solely for:

- Providing the contracted compliance platform services as documented in the DPA
- Fulfilling specific customer instructions received through the platform or in writing
- Complying with legal obligations that require processing (e.g., valid court orders)
- Protecting vital interests in genuine emergencies (documented and notified to customer)

### 3.3 Technical Enforcement

| Control                    | Implementation                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Multi-tenant isolation** | All customer data is isolated by orgProfileId; no cross-tenant queries are possible                         |
| **Access controls**        | Customer data is accessible only through the platform's RBAC system; no bulk data export for internal use   |
| **Audit logging**          | All access to customer data is logged with user identity, timestamp, action, and purpose                    |
| **Code review**            | All code changes are reviewed to ensure no unauthorized data usage is introduced                            |
| **AI data handling**       | Data sent to AI providers is sanitized to remove PII; AI providers do not retain or train on API data       |
| **Database design**        | Schema enforces tenant isolation; queries without orgProfileId context are blocked at the application layer |

### 3.4 Verification

- Annual internal audit of data processing activities confirms no own-purpose processing
- DPO reviews data flows annually to verify alignment with DPA-specified purposes
- Any team member who becomes aware of processing outside DPA scope must report to the DPO immediately

---

## 4. No Marketing or Advertising Use (ISO 27701 B.8.2.3)

### 4.1 Formal Declaration

**Halogate formally declares that it does not use customer PII for marketing, advertising, or promotional purposes.**

Specifically, Halogate does NOT:

- Send marketing communications to individuals whose contact information appears in customer data
- Use customer data to identify prospective leads or sales opportunities
- Share customer data with advertising networks, data brokers, or marketing platforms
- Display targeted advertising based on customer data
- Use customer data to create marketing personas, segments, or profiles
- Include customer data subjects in any Halogate marketing campaign

### 4.2 Distinction from Halogate's Own Marketing

Halogate's own marketing activities (covered under Controller capacity, see GOV-032 CTRL-004) are limited to:

- Individuals who have directly opted in to Halogate marketing communications
- Halogate's own customer contacts (account administrators) for product updates under the service agreement

These Controller activities are completely separate from and never overlap with customer PII processed in the Processor capacity.

---

## 5. Infringing Instruction Identification and Handling (ISO 27701 B.8.2.4)

### 5.1 Definition

An "infringing instruction" is a processing instruction from a customer that, in Halogate's reasonable assessment, would violate applicable data protection laws (GDPR, national implementing legislation, or other applicable regulations).

### 5.2 Examples of Potentially Infringing Instructions

| Scenario                                                                                               | Why Potentially Infringing                       |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| Customer instructs Halogate to process special category data without an Art. 9 basis                   | No valid legal basis for processing              |
| Customer instructs Halogate to delete DSAR response records before the regulatory retention period     | Violation of accountability obligations          |
| Customer instructs Halogate to transfer data to a country without adequate safeguards and without SCCs | Unlawful international transfer                  |
| Customer instructs Halogate to ignore a valid data subject erasure request                             | Violation of data subject rights                 |
| Customer instructs Halogate to process data for a purpose not disclosed in their privacy notice        | Violation of transparency and purpose limitation |
| Customer instructs Halogate to retain data indefinitely without justification                          | Violation of storage limitation principle        |

### 5.3 Handling Procedure

**Step 1: Identification**

- Any team member receiving an instruction that may be infringing escalates to the DPO
- DPO assesses the instruction against applicable data protection laws

**Step 2: Notification**

- If the DPO determines the instruction is potentially infringing, Halogate notifies the customer in writing within 3 business days
- Notification includes: the instruction in question, the specific law or regulation it may violate, and Halogate's recommendation

**Step 3: Discussion**

- Halogate discusses the concern with the customer to understand their reasoning
- The customer may provide additional context that resolves the concern (e.g., valid legal basis Halogate was not aware of)

**Step 4: Resolution**

- If the customer modifies the instruction to comply with applicable law: proceed with modified instruction
- If the customer provides evidence of a valid legal basis: proceed with original instruction and document the basis
- If the customer insists on the instruction without resolution: Halogate reserves the right to refuse processing and document the refusal

**Step 5: Documentation**

- All infringing instruction assessments are documented in the Infringing Instruction Log
- Retained for 7 years for accountability purposes

### 5.4 Infringing Instruction Log

| Field             | Description                                  |
| ----------------- | -------------------------------------------- |
| Log ID            | Unique identifier                            |
| Date Received     | Date instruction was received                |
| Customer          | Customer name/ID                             |
| Instruction       | Description of the instruction               |
| Assessment        | DPO assessment of why potentially infringing |
| Customer Notified | Date of notification                         |
| Resolution        | How resolved (modified, justified, refused)  |
| Resolution Date   | Date resolved                                |
| Documented By     | DPO name                                     |

**Current Status:** No infringing instructions have been received to date.

---

## 6. Customer Obligation Documentation (ISO 27701 B.8.2.5)

### 6.1 Customer Responsibilities

Halogate documents the following obligations that customers (Controllers) are responsible for:

| Obligation                   | Description                                                                             | Where Documented           |
| ---------------------------- | --------------------------------------------------------------------------------------- | -------------------------- |
| **Lawful basis**             | Customer must have a valid legal basis for all personal data processed through Halogate | DPA Section [ref]          |
| **Privacy notices**          | Customer must provide appropriate privacy notices to data subjects                      | DPA Section [ref]          |
| **Data subject rights**      | Customer must handle data subject requests (DSARs) or instruct Halogate to assist       | DPA Section [ref]          |
| **Consent management**       | If processing is based on consent, customer must obtain and manage valid consent        | DPA Section [ref]          |
| **Data accuracy**            | Customer is responsible for the accuracy of data provided to Halogate                   | DPA Section [ref]          |
| **Lawful instructions**      | Customer must ensure processing instructions comply with applicable law                 | DPA Section [ref]          |
| **Sub-processor objections** | Customer must raise sub-processor objections within specified timeframe                 | DPA Section [ref]; GOV-031 |
| **Incident cooperation**     | Customer must cooperate in incident investigations affecting their data                 | DPA Section [ref]          |
| **Data minimization**        | Customer should provide only data necessary for the contracted service                  | DPA Section [ref]          |

### 6.2 Communication of Obligations

Customer obligations are communicated through:

- Data Processing Agreement (signed at onboarding)
- Platform Terms of Service
- Customer onboarding documentation
- Privacy-specific onboarding guidance within the platform

---

## 7. Communication with PII Principals (ISO 27701 B.8.3.1)

### 7.1 Principle

Halogate does not directly communicate with data subjects (PII principals) regarding processing of their personal data through the platform, except as instructed by the customer (Controller).

### 7.2 Permitted Communications

| Communication Type                 | Halogate's Role                                 | Authorization                    |
| ---------------------------------- | ----------------------------------------------- | -------------------------------- |
| DSAR acknowledgment emails         | Sends on behalf of customer via platform        | Customer-configured automation   |
| Consent receipts                   | Sends on behalf of customer via platform        | Customer-configured automation   |
| Privacy notice delivery            | Delivers customer's privacy notice via platform | Customer-configured              |
| Breach notification to individuals | Sends only if instructed by customer            | Written customer instruction     |
| Marketing to data subjects         | Never                                           | N/A - prohibited (see Section 4) |

### 7.3 Controls

- All communications sent to data subjects through the platform are configured and approved by the customer
- Halogate does not initiate communications to data subjects without explicit customer instruction
- Communication templates are customer-controlled; Halogate provides the delivery mechanism (via Resend)
- Customer branding and identity is used in communications, not Halogate's

---

## 8. Temporary File Management and Secure Deletion (ISO 27701 B.8.4.1, A.7.4.6)

### 8.1 Temporary File Policy

Halogate minimizes the creation of temporary files containing customer PII. Where temporary files are created:

| Scenario                | Temp File Type                | Retention                                                        | Secure Deletion Method                                         |
| ----------------------- | ----------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------- |
| Report generation (PDF) | Generated report files        | Deleted immediately after delivery to customer                   | File system deletion; storage encryption ensures unrecoverable |
| AI processing           | API request/response payloads | Not persisted to disk; in-memory only                            | Memory cleared after request completion                        |
| Data export             | Export files (CSV, JSON)      | Deleted within 24 hours of download                              | File system deletion with encrypted storage                    |
| Log files               | Application logs              | PII is masked before logging; logs retained per retention policy | Log rotation with secure deletion                              |
| Database backups        | Encrypted backup files        | Managed by Neon; encrypted at rest                               | Neon's backup retention policy; encrypted destruction          |
| Email queue             | Transactional email content   | Deleted after successful delivery by Resend                      | Resend's data retention policy                                 |

### 8.2 Secure Deletion Standards

- **Storage encryption:** All storage (AWS, Neon) uses AES-256 encryption at rest, making deleted data unrecoverable without the encryption key
- **Crypto-shredding:** Platform supports crypto-shredding for customer data - destruction of the encryption key renders all data encrypted with that key permanently unrecoverable
- **File system deletion:** Standard file system deletion on encrypted storage
- **Database deletion:** Soft-delete with scheduled hard-delete cycles; data is purged and not recoverable after hard-delete

### 8.3 Temporary File Monitoring

- DPO reviews temporary file handling practices semi-annually
- Technical lead audits for unexpected temporary file accumulation quarterly
- Automated monitoring alerts for temporary files exceeding retention periods

---

## 9. PII Minimization Objectives and Measurement (ISO 27701 A.7.4.4)

### 9.1 Minimization Objectives

Halogate's PII minimization objectives:

| Objective                             | Target                                                                  | Measurement Method                     |
| ------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------- |
| **Collect only necessary data**       | Platform collects only data required for contracted compliance services | Annual data mapping review             |
| **Minimize PII sent to AI providers** | PII stripped/sanitized before AI API calls                              | Technical audit of AI integration code |
| **Minimize PII in logs**              | All PII masked in application logs                                      | Automated PII detection in log output  |
| **Minimize PII retention**            | Data deleted per retention schedule; no indefinite retention            | Quarterly retention compliance check   |
| **Minimize PII in transit**           | Data encrypted in transit; minimize data payloads                       | API payload review                     |
| **Minimize access to PII**            | Least privilege access; RBAC enforcement                                | Quarterly access review                |

### 9.2 Minimization Techniques

| Technique                  | Where Applied                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| **Data masking**           | PII masked in all application logs, error messages, and debugging output                          |
| **Pseudonymization**       | Customer data referenced by orgProfileId rather than identifiable attributes                      |
| **Sanitization**           | PII removed from text before sending to AI providers (OpenAI, Anthropic)                          |
| **Field-level encryption** | Sensitive fields encrypted at the application layer in addition to storage encryption             |
| **Aggregation**            | Platform analytics use aggregated data; no individual-level analytics for Halogate's own purposes |
| **Tokenization**           | Sensitive identifiers tokenized where possible                                                    |

### 9.3 Measurement and Reporting

| Metric                                            | Target         | Frequency                      |
| ------------------------------------------------- | -------------- | ------------------------------ |
| PII fields collected vs. required                 | 100% justified | Annually                       |
| PII detected in logs (false positives excluded)   | 0 instances    | Quarterly (automated scan)     |
| AI API calls with PII (pre-sanitization failures) | 0 instances    | Monthly (automated monitoring) |
| Data retained beyond retention period             | 0 records      | Quarterly                      |
| Users with access beyond role requirements        | 0 users        | Quarterly                      |

---

## 10. PII Accuracy and Quality (ISO 27701 A.7.4.3)

### 10.1 Accuracy Responsibilities

| Capacity          | Responsibility                                                                                                                                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **As Controller** | Halogate is responsible for the accuracy of data it collects directly (account information, billing data). Users can update their own data through the platform.                                                                  |
| **As Processor**  | Accuracy is the customer's (Controller's) responsibility. Halogate provides tools to help customers maintain accuracy (data discovery, classification, DSAR automation) but does not independently verify customer data accuracy. |

### 10.2 Accuracy Controls

| Control                   | Description                                                                                                                  |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **User self-service**     | Users can update their own account information at any time                                                                   |
| **Data validation**       | Input validation on data entry fields (format, completeness)                                                                 |
| **DSAR support**          | Platform supports data subject access requests, allowing data subjects to identify and request correction of inaccurate data |
| **Data discovery**        | Platform's data discovery features help customers identify data quality issues                                               |
| **Audit trails**          | All data modifications are logged, enabling identification of when and how data was changed                                  |
| **Rectification support** | Platform supports data rectification requests as part of DSAR automation                                                     |

### 10.3 Procedures for Inaccuracy

- **Controller data (Halogate's own):** Inaccuracies identified by Halogate team or data subjects are corrected within 5 business days. Data subjects can request rectification under GDPR Article 16.
- **Processor data (customer data):** Inaccuracies identified by Halogate are reported to the customer (Controller). Halogate does not independently modify customer data without instruction.

---

## 11. End-of-Processing Obligations (ISO 27701 A.7.3.7)

### 11.1 Upon Contract Termination

When a customer relationship ends:

| Step | Action                                                                        | Timeline                             | Responsible    |
| ---- | ----------------------------------------------------------------------------- | ------------------------------------ | -------------- |
| 1    | Notify customer of data return/deletion options                               | Upon termination notice              | DPO            |
| 2    | Customer selects: return data, delete data, or both                           | Within 15 days of notification       | Customer       |
| 3    | If return: export data in standard format (CSV, JSON) and provide to customer | Within 30 days of instruction        | Technical Lead |
| 4    | If delete: securely delete all customer PII from primary systems              | Within 30 days of instruction        | Technical Lead |
| 5    | Delete customer PII from backup systems                                       | Within 90 days (per backup rotation) | Technical Lead |
| 6    | Provide written certification of deletion to customer                         | Upon completion                      | CEO/DPO        |

### 11.2 Data Return Format

- Structured data: CSV or JSON format
- Documents/files: Original format
- Audit logs: CSV export
- All exports are encrypted in transit (TLS 1.2+) and can be encrypted at rest (customer-provided key)

### 11.3 Deletion Verification

- DPO confirms deletion across all systems (database, file storage, backups, caches)
- Technical Lead runs verification queries to confirm no residual data
- Deletion certification is signed by CEO/DPO and provided to customer
- Crypto-shredding available as an additional assurance mechanism

---

## 12. Sub-Processor Flow-Down

All controls documented in this policy are flowed down to sub-processors through:

| Control                   | Flow-Down Mechanism                                                  |
| ------------------------- | -------------------------------------------------------------------- |
| No own-purpose processing | DPA clause; API terms (AI providers confirm no training on API data) |
| No marketing use          | DPA clause; explicit prohibition                                     |
| Data minimization         | Halogate implements minimization before data reaches sub-processors  |
| Temporary file management | Sub-processor data retention policies reviewed during due diligence  |
| Secure deletion           | DPA clause; deletion certification upon termination                  |
| Accuracy                  | Sub-processors do not independently modify data                      |
| End-of-processing         | DPA termination clauses; data return/destruction obligations         |

---

## 13. Roles and Responsibilities

| Role               | Responsibility                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **CEO**            | Approve processor controls policy; sign deletion certifications; authorize exception processing                                              |
| **DPO**            | Monitor compliance with processor controls; handle infringing instructions; manage end-of-processing; conduct annual reviews                 |
| **Technical Lead** | Implement technical controls (multi-tenant isolation, PII masking, sanitization); execute data return/deletion; verify control effectiveness |

---

## 14. Related Documents

| Document                         | Reference |
| -------------------------------- | --------- |
| Sub-Processor Management         | GOV-031   |
| Legal Basis Register             | GOV-032   |
| PII Disclosure Register          | GOV-035   |
| Supplier Security Requirements   | GOV-030   |
| Cross-Border Transfer Procedures | GOV-034   |
| DPIA Methodology                 | GOV-033   |

---

## 15. Document Control

| Version | Date           | Author  | Changes         |
| ------- | -------------- | ------- | --------------- |
| 1.0     | March 10, 2026 | CEO/DPO | Initial version |

---

## 16. Approval and Signature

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

_This document is classified as **Internal** and demonstrates Halogate's processor-specific privacy controls. It may be shared with customers (Controllers) upon request as evidence of compliance with GDPR Article 28 and ISO 27701 Annex B requirements._
