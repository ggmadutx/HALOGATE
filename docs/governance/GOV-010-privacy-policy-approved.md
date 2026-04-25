# Approved Privacy Policy

| Field                         | Detail                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-010                                                                                                                                                                                                                                                                                                                                                  |
| **Version**                   | 1.0                                                                                                                                                                                                                                                                                                                                                      |
| **Classification**            | Confidential                                                                                                                                                                                                                                                                                                                                             |
| **Effective Date**            | February 6, 2026                                                                                                                                                                                                                                                                                                                                         |
| **Next Review Date**          | February 6, 2027                                                                                                                                                                                                                                                                                                                                         |
| **Author**                    | CEO / Founder (DPO)                                                                                                                                                                                                                                                                                                                                      |
| **Reviewer**                  | Security Governance Committee                                                                                                                                                                                                                                                                                                                            |
| **Approver**                  | CEO / Founder                                                                                                                                                                                                                                                                                                                                            |
| **Owner**                     | CEO / Founder (DPO)                                                                                                                                                                                                                                                                                                                                      |
| **ISO 27701:2019 References** | Clause 5.3.2 (Policy), Clause 6.2.1.1 (Policies for information security), Clause 7.2.1 (Identify and document purpose), Clause 7.2.2 (Identify lawful basis), Clause 7.2.8 (Records related to processing PII), Clause 7.3.1-7.3.10 (PII Controller obligations), Clause 7.4.1-7.4.9 (Privacy by design), Clause 7.5.1-7.5.4 (PII sharing and transfer) |
| **ISO 27001:2022 References** | Clause 5.2 (Policy), A.5.1 (Policies for information security)                                                                                                                                                                                                                                                                                           |

---

## 1. Purpose

This document establishes the organizational privacy policy for Halogate It governs all processing of personally identifiable information (PII) by Halogate, whether in the capacity of PII Controller or PII Processor. This is an internal governance document that sets the standards, principles, and requirements that all Halogate personnel must follow when handling PII.

This policy is distinct from Halogate's external-facing privacy notice (which informs data subjects about processing activities). This policy defines _how_ Halogate manages PII internally and _what standards_ apply.

---

## 2. Scope

This policy applies to:

- **All PII processing activities** conducted by Halogate in any capacity (Controller or Processor)
- **All personnel** including employees, contractors, and temporary staff (currently 3 team members)
- **All systems and infrastructure** used to process PII, including the Halogate platform, AWS cloud infrastructure, third-party services, and communication tools
- **All stages of the PII lifecycle** from collection through storage, use, sharing, and destruction
- **All geographic jurisdictions** in which Halogate processes PII

There are no exclusions from this policy. If PII is involved, this policy applies.

---

## 3. Privacy Principles

All PII processing by Halogate shall adhere to the following principles, which are derived from GDPR Article 5 and aligned with ISO 27701:2019:

### 3.1 Lawfulness, Fairness, and Transparency

- PII shall be processed lawfully, fairly, and in a transparent manner
- A valid legal basis shall be identified and documented for every processing activity before processing begins
- Data subjects shall be informed about processing through clear, accessible privacy notices
- Processing shall not be conducted in ways that data subjects would not reasonably expect

### 3.2 Purpose Limitation

- PII shall be collected for specified, explicit, and legitimate purposes
- PII shall not be further processed in a manner incompatible with those purposes
- When acting as Processor, Halogate shall process PII only in accordance with customer instructions as documented in the applicable Data Processing Agreement (DPA)

### 3.3 Data Minimization

- PII collected and processed shall be adequate, relevant, and limited to what is necessary for the stated purpose
- Data collection forms, APIs, and platform features shall be designed to collect only the minimum PII required
- Periodic reviews shall be conducted to identify and remove PII that is no longer necessary

### 3.4 Accuracy

- PII shall be accurate and, where necessary, kept up to date
- Reasonable steps shall be taken to ensure that inaccurate PII is erased or rectified without delay
- Data subjects shall be provided with mechanisms to update their information

### 3.5 Storage Limitation

- PII shall be kept in a form which permits identification of data subjects for no longer than is necessary for the purposes for which it is processed
- Retention periods shall be defined for each category of PII (see Section 9)
- Automated retention enforcement shall be implemented where technically feasible
- Crypto-shredding shall be used for secure destruction of PII when retention periods expire or deletion is requested

### 3.6 Integrity and Confidentiality

- PII shall be processed in a manner that ensures appropriate security, including protection against unauthorized or unlawful processing, accidental loss, destruction, or damage
- Technical measures shall include encryption at rest and in transit, role-based access control, audit logging, and multi-tenant isolation
- Organizational measures shall include access management, training, and incident response procedures

### 3.7 Accountability

- Halogate shall be responsible for and able to demonstrate compliance with all privacy principles
- Records of processing activities, consent records, DPIA results, and compliance evidence shall be maintained
- The DPO (GOV-009) is responsible for monitoring and reporting on compliance

---

## 4. Data Processing Purposes

### 4.1 Controller Processing Purposes

| Purpose                   | Description                                                                                                           | PII Categories                                   | Legal Basis                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| **Service delivery**      | Providing the Halogate platform to customers, including account management, access provisioning, and feature delivery | Customer account data, usage data                | Contractual necessity (GDPR Art. 6(1)(b))                                           |
| **Compliance automation** | Operating the platform's compliance features (DSAR, consent, data classification) for Halogate's own compliance       | Employee data, customer data, processing records | Legal obligation (GDPR Art. 6(1)(c)), Legitimate interest (GDPR Art. 6(1)(f))       |
| **Analytics**             | Understanding platform usage patterns, feature adoption, and performance optimization                                 | Pseudonymized usage data, session data           | Legitimate interest (GDPR Art. 6(1)(f))                                             |
| **Support**               | Responding to customer inquiries, troubleshooting issues, and providing guidance                                      | Customer contact data, support ticket content    | Contractual necessity (GDPR Art. 6(1)(b))                                           |
| **Marketing**             | Sending product updates, privacy insights, and promotional communications                                             | Prospect contact data                            | Consent (GDPR Art. 6(1)(a)) or Legitimate interest with opt-out (GDPR Art. 6(1)(f)) |
| **Employee management**   | HR administration, access management, role assignment                                                                 | Employee PII                                     | Contractual necessity (GDPR Art. 6(1)(b)), Legal obligation (GDPR Art. 6(1)(c))     |
| **Security**              | Monitoring, logging, and responding to security events                                                                | Access logs, IP addresses, authentication data   | Legitimate interest (GDPR Art. 6(1)(f))                                             |

### 4.2 Processor Processing Purposes

When acting as Processor, Halogate processes PII solely on the documented instructions of customers (Controllers) for the following purposes:

| Purpose                 | Platform Feature                      | Authority    |
| ----------------------- | ------------------------------------- | ------------ |
| DSAR fulfillment        | DSAR automation module                | Customer DPA |
| Consent tracking        | Consent management system             | Customer DPA |
| Secure data destruction | Crypto-shredding                      | Customer DPA |
| Data inventory          | Data classification and PII detection | Customer DPA |
| Notice management       | Privacy notice system                 | Customer DPA |
| Compliance evidence     | Record of Processing Activities       | Customer DPA |

---

## 5. Roles and Responsibilities

### 5.1 Privacy Roles

| Role                    | Person        | Privacy Responsibilities                                                                                                                                           |
| ----------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **CEO / Founder / DPO** | CEO           | Ultimate accountability for privacy compliance; DPO duties (GOV-009); approves privacy policy and objectives; chairs management reviews; risk acceptance authority |
| **Technical Lead**      | Team Member 2 | Implements technical privacy controls; ensures privacy by design in platform development; manages encryption and access controls; supports DSAR automation         |
| **Operations Lead**     | Team Member 3 | Manages operational privacy processes; monitors consent management; supports breach response; maintains processing records                                         |

### 5.2 Shared Responsibilities

All Halogate personnel are responsible for:

- Complying with this policy and all supporting privacy procedures
- Reporting suspected privacy incidents or breaches immediately to the DPO
- Completing assigned privacy training within required timeframes
- Applying data minimization and purpose limitation in daily work
- Protecting PII from unauthorized access, disclosure, or loss
- Supporting data subjects in exercising their rights

---

## 6. Legal Basis for Processing

### 6.1 Controller Processing

For processing where Halogate acts as Controller, a legal basis must be identified from the following (per GDPR Article 6):

| Legal Basis                              | When Used                                                                             | Documentation Required                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Contractual necessity** (Art. 6(1)(b)) | Employee data management, customer account administration, service delivery           | Employment contract or service agreement                            |
| **Legitimate interest** (Art. 6(1)(f))   | Security monitoring, platform analytics, prospect marketing                           | Legitimate interest assessment (LIA) documenting the balancing test |
| **Consent** (Art. 6(1)(a))               | Cookie placement, marketing communications (where required), optional data collection | Consent record with timestamp, version, and withdrawal mechanism    |
| **Legal obligation** (Art. 6(1)(c))      | Tax and employment law compliance, regulatory reporting, breach notification          | Reference to specific legal requirement                             |

### 6.2 Processor Processing

For processing where Halogate acts as Processor, the legal basis is determined by the customer (Controller). Halogate's authority to process is established through the Data Processing Agreement (DPA), which documents:

- The subject matter and duration of processing
- The nature and purpose of processing
- The type of PII and categories of data subjects
- The Controller's obligations and rights
- Halogate's obligations as Processor

---

## 7. Data Subject Rights

### 7.1 Rights Framework

Halogate supports the following data subject rights, applicable based on jurisdiction:

| Right                                                        | Description                                                            | Response Timeline                                            | Implementation                                                   |
| ------------------------------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------- |
| **Right of access** (Art. 15)                                | Data subjects may request a copy of their PII                          | 25 calendar days (internal target); 30 days (GDPR statutory) | DSAR automation module; automated data compilation               |
| **Right to rectification** (Art. 16)                         | Data subjects may request correction of inaccurate PII                 | 25 calendar days                                             | Manual process with DPO review                                   |
| **Right to erasure** (Art. 17)                               | Data subjects may request deletion of their PII                        | 25 calendar days                                             | Crypto-shredding for secure deletion; automated where feasible   |
| **Right to portability** (Art. 20)                           | Data subjects may request PII in machine-readable format               | 25 calendar days                                             | Automated export in JSON/CSV format                              |
| **Right to restriction** (Art. 18)                           | Data subjects may request restriction of processing                    | Without undue delay                                          | Processing flag applied; DPO review                              |
| **Right to object** (Art. 21)                                | Data subjects may object to processing based on legitimate interest    | Without undue delay                                          | DPO assessment of objection; processing suspended pending review |
| **Right not to be subject to automated decisions** (Art. 22) | Protection against solely automated decision-making with legal effects | Without undue delay                                          | Human review available for automated decisions                   |

### 7.2 DSAR Processing

- All DSARs are processed through the Halogate platform's DSAR automation module
- Identity verification is required before responding to DSARs
- The DPO oversees DSAR response quality and timeliness
- DSAR records are retained for a minimum of 3 years for audit purposes
- When acting as Processor, Halogate assists customers in responding to DSARs directed to the customer as Controller

---

## 8. Breach Notification

### 8.1 Detection and Reporting

- All personnel must report suspected privacy breaches to the DPO immediately upon discovery
- The platform's security monitoring systems provide automated breach detection capabilities
- The DPO assesses each reported incident to determine whether a personal data breach has occurred

### 8.2 Notification Timelines

| Notification                               | Timeline                                                                                  | Responsibility       |
| ------------------------------------------ | ----------------------------------------------------------------------------------------- | -------------------- |
| **Internal escalation**                    | Immediately upon discovery                                                                | All personnel to DPO |
| **Supervisory authority notification**     | Within 72 hours of becoming aware (GDPR Article 33)                                       | DPO                  |
| **Data subject notification**              | Without undue delay where breach poses high risk to rights and freedoms (GDPR Article 34) | DPO                  |
| **Customer notification (Processor role)** | Without undue delay after becoming aware (per DPA terms)                                  | DPO                  |

### 8.3 Breach Record

All breaches and near-misses are documented in the breach register, including:

- Description of the breach (categories and approximate number of data subjects and PII records affected)
- Likely consequences of the breach
- Measures taken or proposed to address the breach
- Justification for any decision not to notify

---

## 9. Data Retention Periods

### 9.1 Controller Data Retention

| Data Category                      | Retention Period                                 | Justification                                          | Destruction Method                                 |
| ---------------------------------- | ------------------------------------------------ | ------------------------------------------------------ | -------------------------------------------------- |
| **Employee / team member data**    | Duration of employment + 7 years                 | Employment law obligations, audit requirements         | Secure deletion; crypto-shredding for Level 4 data |
| **Customer account data**          | Duration of contract + 7 years                   | Contractual obligations, tax requirements, audit trail | Secure deletion                                    |
| **Prospect / lead data**           | 2 years from last contact                        | Legitimate interest balancing; proportionate retention | Automated deletion                                 |
| **Website visitor data (cookies)** | Per cookie consent preferences                   | Consent-based; varies by cookie type                   | Automatic expiry                                   |
| **Website analytics**              | 26 months                                        | Industry standard for analytics retention              | Automatic purge                                    |
| **Support interaction data**       | Duration of contract + 3 years                   | Service continuity, dispute resolution                 | Secure deletion                                    |
| **Security logs**                  | 12 months (standard); 7 years (incident-related) | Security monitoring, forensic investigation            | Automated rotation                                 |
| **Audit trail records**            | 7 years                                          | ISO 27701, SOC 2, regulatory compliance                | Secure archival then deletion                      |

### 9.2 Processor Data Retention

For PII processed on behalf of customers, retention periods are governed by individual Data Processing Agreements. Default policy:

- PII is deleted upon contract termination or customer instruction, whichever occurs first
- A maximum grace period of 30 calendar days applies after termination for data export
- Crypto-shredding is applied for secure destruction of Level 4 (Restricted) data
- Audit trail records related to processing are retained for a minimum of 3 years

---

## 10. International Transfer Safeguards

### 10.1 Transfer Principles

PII shall not be transferred to a country outside the European Economic Area (EEA) unless one of the following conditions is met:

| Transfer Mechanism                      | When Used                                                                                                              |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Adequacy decision**                   | Transfer to a country with an EU adequacy decision (e.g., UK, Japan, South Korea, Canada for commercial organizations) |
| **Standard Contractual Clauses (SCCs)** | Transfer to countries without adequacy decisions; SCCs executed with the data importer                                 |
| **EU-US Data Privacy Framework**        | Transfer to US organizations certified under the DPF                                                                   |
| **Binding Corporate Rules**             | If applicable in future organizational structure                                                                       |
| **Explicit consent**                    | Only where no other mechanism is available and data subject is informed of risks                                       |

### 10.2 Transfer Impact Assessments

Before initiating a new cross-border transfer, a Transfer Impact Assessment (TIA) shall be conducted to evaluate:

- The legal framework of the recipient country
- Whether the transfer mechanism provides adequate safeguards
- Whether supplementary measures are needed
- The specific risks to data subjects

### 10.3 AWS Data Residency

Halogate utilizes AWS infrastructure with data residency controls. Customer PII processing locations are documented in DPAs and can be configured per customer requirements.

---

## 11. Sub-Processor Disclosure and Management

### 11.1 Current Sub-Processors

Halogate maintains a register of all sub-processors who process PII. The current sub-processor list is made available to customers upon request and is updated as part of the DPA terms.

| Sub-Processor                        | Purpose                                                  | Location                          | Safeguard                                         |
| ------------------------------------ | -------------------------------------------------------- | --------------------------------- | ------------------------------------------------- |
| **Amazon Web Services (AWS)**        | Cloud infrastructure, compute, storage, encryption (KMS) | US/EU (configurable per customer) | AWS DPA, ISO 27001 certified, SOC 2 Type II       |
| **PostgreSQL (managed via AWS RDS)** | Database hosting                                         | As per AWS region configuration   | Encrypted at rest and in transit; part of AWS DPA |

### 11.2 Sub-Processor Authorization

- New sub-processors require DPO approval before engagement
- Customers are notified of new sub-processors in accordance with their DPA terms, with a reasonable objection period (minimum 30 days)
- Sub-processor DPAs must impose equivalent privacy obligations

### 11.3 Sub-Processor Monitoring

- Sub-processor compliance is reviewed annually or upon significant change
- Security certifications (SOC 2, ISO 27001) are collected and validated
- Sub-processor performance against DPA obligations is tracked

---

## 12. Privacy by Design and Default

### 12.1 Privacy by Design Requirements

In accordance with GDPR Article 25 and ISO 27701:2019 Clause 7.4, privacy by design principles shall be applied to:

- All new platform features and product developments
- All changes to existing processing activities
- All system architecture decisions
- All third-party integrations

### 12.2 Privacy by Default

- Platform features default to the most privacy-protective settings
- Data collection is limited to what is strictly necessary for the stated purpose
- PII is not shared with third parties unless explicitly configured and authorized
- Multi-tenant isolation (orgProfileId on every query) prevents cross-tenant data access by default
- Retention periods are enforced automatically where feasible

---

## 13. Complaint Procedures

### 13.1 Data Subject Complaints

Data subjects who believe their privacy rights have been violated may lodge a complaint through the following channels:

| Channel      | Contact                                                 |
| ------------ | ------------------------------------------------------- |
| **Email**    | dpo@halogate.io                                         |
| **Platform** | Data subject rights portal within the Halogate platform |
| **Post**     | Data Protection Officer, Halogate (registered address)  |

### 13.2 Complaint Handling Process

1. **Acknowledgment:** All complaints are acknowledged within 3 business days of receipt
2. **Assessment:** The DPO assesses the complaint, including review of relevant processing records, within 10 business days
3. **Investigation:** Where necessary, a formal investigation is conducted with findings documented
4. **Response:** A substantive response is provided to the complainant within 30 calendar days, including any remedial actions taken
5. **Escalation:** If the complainant is not satisfied with the response, they are informed of their right to lodge a complaint with the relevant supervisory authority
6. **Record:** All complaints, assessments, and responses are recorded in the complaint register for audit purposes

### 13.3 Supervisory Authority Complaints

Data subjects have the right to lodge a complaint with a supervisory authority in the EU Member State of their habitual residence, place of work, or place of the alleged infringement. Key supervisory authorities include:

- **ICO** (UK): ico.org.uk
- **CNIL** (France): cnil.fr
- **BfDI** (Germany): bfdi.bund.de
- **AEPD** (Spain): aepd.es
- **DPC** (Ireland): dataprotection.ie

---

## 14. Training Requirements

| Training                           | Audience                             | Frequency                               | Content                                                                           |
| ---------------------------------- | ------------------------------------ | --------------------------------------- | --------------------------------------------------------------------------------- |
| **Privacy awareness**              | All personnel                        | Upon joining and annually               | Privacy principles, policy overview, breach reporting, data subject rights        |
| **Role-specific privacy training** | DPO, Technical Lead, Operations Lead | Upon role assignment and annually       | Responsibilities per role, regulatory updates, platform-specific privacy controls |
| **DSAR processing**                | All personnel                        | Upon joining and when procedures change | DSAR workflow, identity verification, response requirements                       |
| **Breach response**                | All personnel                        | Upon joining and annually               | Breach identification, reporting procedures, escalation paths                     |
| **Regulatory updates**             | All personnel                        | As needed                               | New legislation, enforcement actions, guidance updates                            |

---

## 15. Policy Review

This policy shall be reviewed:

- **Annually** as a minimum, coinciding with the PIMS management review (GOV-012)
- **Upon significant changes** to processing activities, organizational structure, or applicable legislation
- **Following a privacy incident** that reveals a policy gap
- **Upon regulatory guidance** from supervisory authorities that affects policy requirements

---

## 16. Related Documents

| Document                              | Reference |
| ------------------------------------- | --------- |
| PIMS Scope & Establishment            | GOV-007   |
| CEO Privacy Commitment Statement      | GOV-008   |
| DPO Appointment                       | GOV-009   |
| Privacy Objectives & Planning         | GOV-011   |
| PIMS Management Review Procedure      | GOV-012   |
| Continual Improvement Program         | GOV-013   |
| Security Governance Committee Charter | GOV-001   |
| Risk Appetite Statement               | GOV-002   |
| Security Metrics & KPIs               | GOV-003   |
| Security Budget Allocation            | GOV-004   |

---

## 17. CEO Approval

I, as CEO and Founder of Halogate, hereby approve this Privacy Policy. I confirm that:

1. This policy accurately reflects Halogate's commitment to the protection of personally identifiable information
2. Adequate resources are allocated to implement and maintain this policy
3. All personnel are required to comply with this policy
4. This policy will be reviewed at least annually and updated as necessary
5. Non-compliance with this policy may result in disciplinary action

**Signature:** Geoffrey Madu Jr.

**Name:** CEO / Founder, Halogate

**Title:** Chief Executive Officer and Data Protection Officer

**Date:** February 6, 2026

---

## 18. Document Control

| Version | Date             | Author              | Changes                         | Approved By   |
| ------- | ---------------- | ------------------- | ------------------------------- | ------------- |
| 1.0     | February 6, 2026 | CEO / Founder (DPO) | Initial approved privacy policy | CEO / Founder |

---

_This document is controlled. The latest version is maintained in the Halogate document management system. Printed copies are uncontrolled._
