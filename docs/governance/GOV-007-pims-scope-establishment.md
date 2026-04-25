# PIMS Scope & Establishment Document

| Field                         | Detail                                                                                                                                                                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-007                                                                                                                                                                                                                           |
| **Version**                   | 1.0                                                                                                                                                                                                                               |
| **Classification**            | Internal                                                                                                                                                                                                                          |
| **Effective Date**            | March 10, 2026                                                                                                                                                                                                                    |
| **Next Review Date**          | March 10, 2027                                                                                                                                                                                                                    |
| **Author**                    | CEO / Founder                                                                                                                                                                                                                     |
| **Reviewer**                  | Security Governance Committee                                                                                                                                                                                                     |
| **Approver**                  | CEO / Founder                                                                                                                                                                                                                     |
| **Owner**                     | CEO / Founder (DPO)                                                                                                                                                                                                               |
| **ISO 27701:2019 References** | Clause 5.2.1 (Understanding the organization and its context), Clause 5.2.2 (Understanding the needs and expectations of interested parties), Clause 5.2.3 (Determining the scope of the PIMS), Clause 5.2.4 (PIMS establishment) |
| **ISO 27001:2022 References** | Clause 4.1 (Understanding the organization and its context), Clause 4.2 (Understanding the needs and expectations of interested parties), Clause 4.3 (Determining the scope of the ISMS), Clause 4.4 (ISMS establishment)         |

---

## 1. Purpose

This document defines the scope, boundaries, and context for the Privacy Information Management System (PIMS) operated by Halogate It establishes the organizational context within which the PIMS operates, identifies all interested parties and their privacy requirements, catalogues all categories of personally identifiable information (PII) processed, and confirms Halogate's roles as both PII Controller and PII Processor under ISO 27701:2019.

This document fulfills the requirements of ISO 27701:2019 Clauses 5.2.1 through 5.2.4 and extends the existing ISMS scope (documented in the ISMS Scope Statement) to incorporate privacy-specific requirements.

---

## 2. Organizational Context

### 2.1 About Halogate

Halogate is an enterprise privacy compliance platform purpose-built for Web3 and blockchain companies. The platform automates global regulatory compliance across 68+ regulatory frameworks and provides privacy-enhancing capabilities including DSAR automation, consent management, crypto-shredding, privacy notice management, data classification, PII detection, and cookie consent management.

As of the effective date, Halogate operates with a team of three (3) persons. The CEO is a qualified data protection and privacy professional with extensive expertise in privacy law, data protection frameworks, and a professional network within the global privacy community. This expertise is a foundational strength of the organization and is directly reflected in the platform's design and capabilities.

### 2.2 Internal Factors Affecting Privacy

| Factor                    | Description                                                                                                                        | Impact on PIMS                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Company size**          | 3-person team; all personnel have broad access to systems                                                                          | Requires strong technical controls to compensate for limited segregation of duties; all team members must be privacy-aware |
| **CEO privacy expertise** | CEO holds deep data protection/privacy professional experience with established industry network                                   | Strategic advantage: privacy requirements are understood at the executive level and embedded in product design             |
| **Platform architecture** | Cloud-hosted on AWS with multi-tenant architecture (orgProfileId on every query), encryption at rest and in transit, RBAC          | Technical privacy controls are embedded in the platform infrastructure                                                     |
| **Business model**        | SaaS platform processing customer PII on behalf of clients                                                                         | Dual role as Controller and Processor creates overlapping obligations                                                      |
| **Product capabilities**  | DSAR automation, consent management, crypto-shredding, 4-level data classification, PII detection, Record of Processing Activities | The platform itself implements privacy controls that support PIMS objectives                                               |
| **Growth stage**          | Pre-Series A startup targeting ISO 27701 certification Q1 2027                                                                     | PIMS must be scalable; current controls are proportionate to organizational size and risk profile                          |
| **Technology stack**      | Node.js/TypeScript, PostgreSQL, React, AWS services (S3, KMS, SES, Lambda, etc.)                                                   | Technical privacy controls leverage AWS shared responsibility model                                                        |

### 2.3 External Factors Affecting Privacy

| Factor                     | Description                                                                     | Impact on PIMS                                                                |
| -------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Regulatory landscape**   | GDPR, CCPA/CPRA, LGPD, MiCA, DORA, GENIUS Act, and 60+ additional frameworks    | Must maintain compliance with multiple overlapping privacy regimes            |
| **Blockchain industry**    | Emerging regulatory frameworks for digital assets, DeFi, and Web3               | Privacy requirements for blockchain are evolving rapidly; platform must adapt |
| **Customer expectations**  | Enterprise customers require demonstrable privacy compliance from their vendors | ISO 27701 certification is a market differentiator and customer requirement   |
| **Data subject awareness** | Increasing public awareness of privacy rights globally                          | Must maintain robust data subject rights processes                            |
| **Threat landscape**       | Sophisticated cyber threats targeting SaaS platforms and blockchain companies   | Privacy controls must address evolving threat vectors                         |
| **Market competition**     | Established GRC platforms (OneTrust, TrustArc, Vanta)                           | Privacy-first architecture is a competitive differentiator                    |
| **Technology standards**   | ISO 27701, ISO 27001, SOC 2, NIST Privacy Framework                             | Must align with multiple standards simultaneously                             |

---

## 3. PIMS Scope

### 3.1 Scope Statement

The PIMS applies to all processing of personally identifiable information (PII) carried out by Halogate in connection with the operation of the Halogate privacy compliance platform and the conduct of its business operations. This includes:

1. **All PII processed by the Halogate platform** on behalf of customers (Processor role)
2. **All PII collected and processed by Halogate** for its own business purposes (Controller role)
3. **All cloud infrastructure and services** supporting PII processing (AWS-hosted)
4. **All application code** that handles, transforms, or stores PII
5. **All databases** (PostgreSQL) containing PII records
6. **All personnel** with access to PII (all 3 current team members)
7. **All third-party services and sub-processors** involved in PII processing
8. **All automated PII processing activities** including DSAR automation, consent management, data classification, and PII detection

### 3.2 Scope Boundaries

| Boundary                       | In Scope                                                                                                  | Out of Scope                                                                                                        |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Geographic**                 | Global (platform serves customers worldwide)                                                              | N/A - no geographic exclusions                                                                                      |
| **Organizational**             | All Halogate personnel, contractors, and third-party processors                                           | Customer's own internal processing activities not conducted through the platform                                    |
| **Technical - Infrastructure** | AWS production, staging, and development environments; all platform components; all databases and storage | Customer-managed infrastructure not connected to Halogate                                                           |
| **Technical - Application**    | All application code, APIs, microservices, and integrations that process PII                              | Open-source dependencies that do not directly process PII                                                           |
| **Technical - Databases**      | All PostgreSQL databases and data stores containing PII                                                   | Fully anonymized analytical datasets                                                                                |
| **Processing activities**      | All PII processing as catalogued in Section 5                                                             | Processing activities that do not involve PII                                                                       |
| **Data types**                 | All PII categories as defined in Section 4                                                                | Fully anonymized data that cannot be re-identified                                                                  |
| **Physical**                   | N/A - Halogate is cloud-native with no physical office hosting PII processing                             | Physical office space (remote-first team); physical security is covered entirely by AWS shared responsibility model |

### 3.3 PIMS Integration with ISMS

The PIMS is established as an extension of the existing Information Security Management System (ISMS) in accordance with ISO 27701:2019 Clause 5.2.4. The PIMS:

- Adopts the ISMS risk management framework and extends it with privacy-specific risk criteria
- Shares the ISMS governance structure (Security Governance Committee, GOV-001)
- Leverages existing ISMS controls and supplements them with privacy-specific controls from ISO 27701 Annexes A and B
- Uses the same document control, internal audit, and management review processes
- Operates under the same continual improvement cycle (Plan-Do-Check-Act)

---

## 4. PII Categories Processed

### 4.1 Halogate as PII Controller

PII processed for Halogate's own business purposes:

| PII Category                    | Data Elements                                                                    | Data Subjects                     | Legal Basis                                        | Retention                                            |
| ------------------------------- | -------------------------------------------------------------------------------- | --------------------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| **Employee / team member data** | Names, email addresses, role assignments, access credentials, employment records | Halogate team members (3 persons) | Contractual necessity, legitimate interest         | Duration of employment + 7 years                     |
| **Customer account data**       | Company name, contact person name, email address, phone number, billing address  | Customer organization contacts    | Contractual necessity                              | Duration of contract + 7 years                       |
| **Prospect / lead data**        | Name, email address, company, role, inquiry details                              | Prospective customers             | Legitimate interest (with opt-out)                 | 2 years from last contact or until deletion request  |
| **Website visitor data**        | IP address, browser type, cookies, usage analytics                               | Website visitors                  | Consent (cookies), legitimate interest (analytics) | Per cookie consent preferences; analytics: 26 months |
| **Support interaction data**    | Name, email, support ticket content, communication logs                          | Customers and prospects           | Contractual necessity                              | Duration of contract + 3 years                       |

### 4.2 Halogate as PII Processor

PII processed on behalf of customers through the Halogate platform:

| PII Category                       | Data Elements                                                                                                                                | Data Subjects                                               | Processing Purpose                                      | Retention                                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Customer's client PII**          | As defined by each customer's data processing agreement; may include names, email addresses, wallet addresses, KYC data, transaction records | Customer's end users, employees, clients                    | Privacy compliance management as instructed by customer | As defined in each customer's DPA; deleted upon contract termination or customer instruction |
| **DSAR request data**              | Data subject names, email addresses, request details, identity verification data                                                             | Data subjects exercising rights through customer's platform | Processing DSARs on behalf of customer                  | Per customer DPA; minimum 3 years for audit trail                                            |
| **Consent records**                | Data subject identifiers, consent choices, timestamps, consent version, withdrawal records                                                   | Data subjects providing/withdrawing consent                 | Consent management on behalf of customer                | Per customer DPA; minimum 5 years for regulatory evidence                                    |
| **Privacy notice acknowledgments** | Data subject identifiers, notice version, acknowledgment timestamp                                                                           | Data subjects acknowledging privacy notices                 | Privacy notice management on behalf of customer         | Per customer DPA                                                                             |
| **Data classification results**    | PII detection results, classification labels, data inventory records                                                                         | Identified through automated scanning of customer data      | Data discovery and classification on behalf of customer | Per customer DPA                                                                             |

### 4.3 Data Classification Alignment

All PII is classified according to Halogate's four-level data classification scheme, which is implemented in the platform:

| Classification Level      | Description                                       | PII Examples                                                                       | Controls                                                                                    |
| ------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Level 1: Public**       | Information intended for public disclosure        | Published privacy notices, public-facing policies                                  | Standard access controls                                                                    |
| **Level 2: Internal**     | Information for internal use only                 | Employee names, internal contact lists                                             | Access restricted to authorized personnel                                                   |
| **Level 3: Confidential** | Sensitive business or personal information        | Customer contact data, billing records, support tickets                            | Encrypted at rest and in transit, RBAC, audit logging                                       |
| **Level 4: Restricted**   | Highly sensitive PII requiring maximum protection | KYC data, special category data, financial records, crypto-shredding-eligible data | Encryption, crypto-shredding capability, strict RBAC, enhanced audit logging, DPO oversight |

---

## 5. Processing Activities Overview

### 5.1 Controller Processing Activities

| Activity                 | Purpose                                                | PII Involved                                | Legal Basis                   |
| ------------------------ | ------------------------------------------------------ | ------------------------------------------- | ----------------------------- |
| Employee administration  | Managing team members, payroll, access rights          | Employee data (Level 2-3)                   | Contractual necessity         |
| Customer onboarding      | Establishing customer accounts and access              | Customer contact data (Level 3)             | Contractual necessity         |
| Marketing communications | Sending product updates and privacy insights           | Prospect contact data (Level 2)             | Legitimate interest / consent |
| Platform analytics       | Understanding usage patterns and improving the product | Pseudonymized usage data (Level 2)          | Legitimate interest           |
| Security monitoring      | Detecting and responding to security threats           | Access logs, IP addresses (Level 2-3)       | Legitimate interest           |
| Support delivery         | Resolving customer inquiries and issues                | Customer contact and support data (Level 3) | Contractual necessity         |

### 5.2 Processor Processing Activities

| Activity                            | Purpose                                                             | PII Involved                                               | Authority                    |
| ----------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------- |
| DSAR automation                     | Processing data subject access, deletion, and portability requests  | Customer's client PII (Level 3-4)                          | Customer instruction per DPA |
| Consent management                  | Recording, tracking, and managing consent preferences               | Consent records, data subject identifiers (Level 3)        | Customer instruction per DPA |
| Crypto-shredding                    | Cryptographic destruction of PII upon deletion request              | Customer's client PII (Level 4)                            | Customer instruction per DPA |
| Privacy notice management           | Generating, versioning, and tracking privacy notice acknowledgments | Data subject identifiers, acknowledgment records (Level 3) | Customer instruction per DPA |
| Data classification & PII detection | Automated scanning and classification of customer data              | Customer's data inventory (Level 3-4)                      | Customer instruction per DPA |
| Cookie consent management           | Managing cookie consent preferences and compliance                  | Visitor identifiers, consent preferences (Level 2-3)       | Customer instruction per DPA |
| Compliance reporting                | Generating privacy compliance reports and audit evidence            | Aggregated and individual compliance data (Level 3)        | Customer instruction per DPA |

---

## 6. Interested Parties Register

### 6.1 Interested Parties and Their Requirements

| Interested Party                         | Relationship                                  | Privacy Requirements                                                                                                 | How Requirements Are Met                                                                                                                      |
| ---------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Customers (PII Controllers)**          | Halogate processes PII on their behalf        | DPA compliance, sub-processor transparency, DSAR support, breach notification, data minimization, security assurance | DPAs executed with all customers; sub-processor register maintained; DSAR automation; breach notification SOP; ISO 27701 certification target |
| **Data subjects (via customers)**        | Their PII is processed through the platform   | Right of access, rectification, erasure, portability, restriction, objection; transparent processing                 | DSAR automation module; consent management; privacy notice system; crypto-shredding for secure deletion                                       |
| **Halogate employees / team members**    | Internal data subjects                        | Fair processing of employment data, access to own records, data minimization                                         | Internal privacy notice; employee data handling procedures; limited collection                                                                |
| **Regulators / Supervisory Authorities** | Oversight bodies (ICO, CNIL, FTC, ANPD, etc.) | Compliance with applicable data protection laws; cooperation with investigations; breach notification                | Compliance monitoring across 68+ frameworks; breach notification procedures; DPO as point of contact                                          |
| **AWS (cloud infrastructure provider)**  | Sub-processor / infrastructure partner        | Shared responsibility model compliance; data processing terms                                                        | AWS DPA executed; AWS compliance certifications (SOC 2, ISO 27001) relied upon; encryption using AWS KMS                                      |
| **Reseller / channel partners**          | Distribution partners                         | Data handling requirements for shared customer information                                                           | Partner agreements with privacy clauses; limited data sharing; purpose limitation                                                             |
| **Auditors and certification bodies**    | ISO 27701, SOC 2 auditors                     | Access to PIMS documentation, evidence of controls, audit cooperation                                                | Document management system; audit trail; evidence repository                                                                                  |
| **Investors / board advisors**           | Governance stakeholders                       | Privacy risk transparency, compliance posture reporting                                                              | Management review outputs; privacy metrics dashboard; risk register                                                                           |
| **Industry bodies**                      | IAPP, blockchain industry associations        | Adherence to industry codes of conduct and best practices                                                            | Active participation in privacy community; CEO's professional network                                                                         |

---

## 7. Applicable Legislation and Regulations

### 7.1 Primary Privacy Legislation

| Legislation                                                                       | Jurisdiction         | Relevance to Halogate                                                                                        |
| --------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------ |
| **GDPR** (General Data Protection Regulation)                                     | European Union / EEA | Applies to processing of EU/EEA data subjects' PII; Halogate platform supports GDPR compliance for customers |
| **UK GDPR** / Data Protection Act 2018                                            | United Kingdom       | Applies to processing of UK data subjects' PII                                                               |
| **CCPA / CPRA** (California Consumer Privacy Act / California Privacy Rights Act) | California, USA      | Applies to California residents' personal information                                                        |
| **LGPD** (Lei Geral de Protecao de Dados)                                         | Brazil               | Applies to processing of Brazilian data subjects' PII                                                        |
| **PIPEDA** (Personal Information Protection and Electronic Documents Act)         | Canada               | Applies to processing of Canadian data subjects' PII                                                         |
| **POPIA** (Protection of Personal Information Act)                                | South Africa         | Applies to processing of South African data subjects' PII                                                    |
| **PDPA** (Personal Data Protection Act)                                           | Singapore            | Applies to processing of Singaporean data subjects' PII                                                      |
| **APPI** (Act on the Protection of Personal Information)                          | Japan                | Applies to processing of Japanese data subjects' PII                                                         |

### 7.2 Blockchain-Specific Regulations

| Regulation                                     | Jurisdiction         | Relevance to Halogate                                                                      |
| ---------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------ |
| **MiCA** (Markets in Crypto-Assets Regulation) | European Union       | Privacy requirements for crypto-asset service providers; Halogate supports MiCA compliance |
| **DORA** (Digital Operational Resilience Act)  | European Union       | ICT risk management requirements with privacy implications                                 |
| **GENIUS Act**                                 | United States        | Stablecoin and digital asset privacy requirements                                          |
| **Travel Rule** (FATF Recommendation 16)       | Global               | Privacy considerations in virtual asset transfer data sharing                              |
| **VASP regulations**                           | Multi-jurisdictional | Privacy obligations for virtual asset service providers                                    |

### 7.3 Compliance Standards

| Standard                   | Relevance                                               |
| -------------------------- | ------------------------------------------------------- |
| **ISO 27701:2019**         | PIMS standard; certification target Q1 2027             |
| **ISO 27001:2022**         | ISMS standard; foundation for PIMS                      |
| **SOC 2 Type II**          | Trust service criteria including privacy; audit planned |
| **NIST Privacy Framework** | Alignment with US federal privacy standards             |
| **NIST CSF**               | Cybersecurity framework with privacy integration        |

---

## 8. Halogate's Dual Role: Controller and Processor

### 8.1 Role Determination

Halogate operates in two distinct PII processing roles as defined by ISO 27701:2019:

**PII Controller (ISO 27701 Annex A):** Halogate determines the purposes and means of processing for:

- Employee / team member data
- Customer account and billing data
- Prospect and marketing data
- Website visitor data
- Support interaction data

**PII Processor (ISO 27701 Annex B):** Halogate processes PII on behalf of customers (PII Controllers) for:

- DSAR automation
- Consent management
- Crypto-shredding
- Privacy notice management
- Data classification and PII detection
- Cookie consent management
- Compliance reporting

### 8.2 Implications for the PIMS

The dual role requires Halogate to implement controls from both Annex A (Controller) and Annex B (Processor) of ISO 27701:2019. Specifically:

- **Annex A controls** apply to Halogate's own processing decisions (employee data, customer data, marketing)
- **Annex B controls** apply to processing performed on customer instructions (platform services)
- Where an activity involves both roles, the more protective control set applies
- Data Processing Agreements (DPAs) define the boundary between Controller and Processor obligations for each customer relationship

---

## 9. PIMS Establishment Confirmation

The PIMS is hereby established as an extension of the existing ISMS, incorporating:

1. **Governance:** The Security Governance Committee (GOV-001) serves as the PIMS governance body, with the CEO/DPO providing privacy leadership
2. **Risk management:** The ISMS risk assessment framework is extended with privacy-specific risk criteria per ISO 27701:2019 Clause 5.4.1
3. **Controls:** ISO 27701 Annex A and Annex B controls are implemented in addition to existing ISO 27001 Annex A controls
4. **Documentation:** PIMS documentation is maintained within the existing document management system, following the same version control and review procedures
5. **Monitoring:** Privacy metrics and objectives (GOV-011) are monitored alongside security metrics (GOV-003)
6. **Review:** PIMS management review (GOV-012) is integrated with ISMS management review processes
7. **Improvement:** The continual improvement process (GOV-013) applies to both ISMS and PIMS

---

## 10. Document Control

| Version | Date           | Author        | Changes                                       |
| ------- | -------------- | ------------- | --------------------------------------------- |
| 1.0     | March 10, 2026 | CEO / Founder | Initial PIMS scope and establishment document |

---

## 11. CEO Approval

I, as CEO and Founder of Halogate, hereby approve this PIMS Scope and Establishment Document. I confirm that:

1. The scope defined herein accurately represents all PII processing activities conducted by Halogate
2. Halogate's dual role as PII Controller and PII Processor is correctly documented
3. The interested parties register is complete and their requirements are understood
4. The PIMS is formally established as an extension of the existing ISMS
5. Adequate resources will be allocated to implement and maintain the PIMS (see GOV-004)
6. This document will be reviewed at least annually or upon significant changes to processing activities

**Signature:** Geoffrey Madu Jr.

**Name:** Geoffrey Madu Jr., CEO / Founder, Halogate

**Date:** March 10, 2026

---

_This document is controlled. The latest version is maintained in the Halogate document management system. Printed copies are uncontrolled._
