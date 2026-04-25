# GOV-034: Cross-Border Data Transfer Procedures

| Field                         | Value                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-034                                                                                                                                                                                                                                                                                                                                                          |
| **Title**                     | Cross-Border Data Transfer Procedures                                                                                                                                                                                                                                                                                                                            |
| **Version**                   | 1.0                                                                                                                                                                                                                                                                                                                                                              |
| **Classification**            | Internal                                                                                                                                                                                                                                                                                                                                                         |
| **Owner**                     | CEO / Data Protection Officer                                                                                                                                                                                                                                                                                                                                    |
| **Approver**                  | CEO                                                                                                                                                                                                                                                                                                                                                              |
| **Effective Date**            | March 10, 2026                                                                                                                                                                                                                                                                                                                                                   |
| **Next Review Date**          | March 10, 2027                                                                                                                                                                                                                                                                                                                                                   |
| **ISO 27701:2019 References** | 7.5.1 (Identify Basis for PII Transfer Between Jurisdictions), A.7.5.1 (Identify Basis for PII Transfer Between Jurisdictions), A.7.5.2 (Countries and International Organizations to Which PII May Be Transferred), B.8.5.1 (Basis for PII Transfer Between Jurisdictions), B.8.5.2 (Countries and International Organizations to Which PII May Be Transferred) |
| **ISO 27001:2022 References** | A.5.31 (Legal, Statutory, Regulatory and Contractual Requirements)                                                                                                                                                                                                                                                                                               |
| **GDPR References**           | Articles 44-49 (Transfers of Personal Data to Third Countries or International Organizations)                                                                                                                                                                                                                                                                    |

---

## 1. Purpose

This document establishes Halogate's procedures for managing cross-border transfers of personal data, ensuring that all international transfers are lawful and that adequate safeguards protect data subjects' rights regardless of where their data is processed.

**Honest Context:** Halogate is a US-based company with primary infrastructure in the US (AWS US-East-1). We serve international customers, including EU-based organizations. Our sub-processors (AWS, Neon, OpenAI, Anthropic, Resend, Replit) are predominantly US-based. This means that when EU customers use our platform, cross-border transfers occur. We rely primarily on Standard Contractual Clauses (SCCs) and the EU-US Data Privacy Framework where applicable.

---

## 2. Scope

This procedure applies to:

- All transfers of personal data from the EEA/UK/Switzerland to the United States or other third countries
- All transfers facilitated through Halogate's platform on behalf of customers
- Data flows to and from all sub-processors listed in GOV-031
- Any new processing arrangements that involve international data transfers

---

## 3. Transfer Mechanisms

### 3.1 Available Transfer Mechanisms

Halogate uses the following lawful transfer mechanisms, in order of preference:

| Priority | Mechanism                               | GDPR Reference     | Applicability                                                                       |
| -------- | --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| 1        | **EU Adequacy Decisions**               | Art. 45            | Transfers to countries deemed adequate by the European Commission                   |
| 2        | **EU-US Data Privacy Framework (DPF)**  | Art. 45 (adequacy) | Transfers to US organizations certified under the DPF                               |
| 3        | **Standard Contractual Clauses (SCCs)** | Art. 46(2)(c)      | Primary mechanism for transfers to the US and other non-adequate countries          |
| 4        | **Binding Corporate Rules (BCRs)**      | Art. 47            | Not applicable (Halogate is a single-entity company)                                |
| 5        | **Derogations**                         | Art. 49            | Explicit consent, contractual necessity, public interest - used only as last resort |

### 3.2 Current Transfer Mechanism by Sub-Processor

| Sub-Processor | Transfer Direction | Mechanism  | DPF Certified | SCCs Executed                      | Notes                                                          |
| ------------- | ------------------ | ---------- | ------------- | ---------------------------------- | -------------------------------------------------------------- |
| **AWS**       | EEA → US           | DPF + SCCs | Yes           | Yes (AWS DPA includes SCCs)        | AWS participates in EU-US DPF; SCCs as supplementary mechanism |
| **Neon**      | EEA → US           | SCCs       | Verify        | Yes (Neon DPA includes SCCs)       | Neon operates on AWS infrastructure                            |
| **OpenAI**    | EEA → US           | DPF + SCCs | Yes           | Yes (OpenAI DPA includes SCCs)     | Data minimized/sanitized before transfer                       |
| **Anthropic** | EEA → US           | SCCs       | Verify        | Yes (Anthropic terms include SCCs) | Data minimized/sanitized before transfer                       |
| **Resend**    | EEA → US           | SCCs       | Verify        | Yes (Resend DPA includes SCCs)     | Email addresses and content only                               |
| **Replit**    | EEA → US           | SCCs       | Verify        | Replit Terms of Service            | Application hosting                                            |

---

## 4. Transfer Impact Assessment (TIA) Methodology

### 4.1 Purpose of TIA

A Transfer Impact Assessment evaluates whether the transfer mechanism provides an essentially equivalent level of protection to that guaranteed within the EEA, considering the laws and practices of the destination country.

### 4.2 TIA Process

**Step 1: Identify the Transfer**

- Source country/region
- Destination country/region
- Data categories transferred
- Transfer mechanism used
- Sub-processor involved

**Step 2: Assess Destination Country Legal Framework**

Evaluate the destination country against these criteria:

| Criterion                   | Assessment Question                                                      |
| --------------------------- | ------------------------------------------------------------------------ |
| Rule of law                 | Is there an independent judiciary and respect for rule of law?           |
| Data protection legislation | Does the country have comprehensive data protection law?                 |
| Government access to data   | Can government authorities access personal data? Under what conditions?  |
| Surveillance laws           | Are there mass surveillance programs that could access transferred data? |
| Redress mechanisms          | Do data subjects have effective legal remedies?                          |
| Independent oversight       | Is there an independent supervisory authority?                           |

**Step 3: Assess Supplementary Measures**

If the destination country's legal framework does not provide essentially equivalent protection, assess whether supplementary measures (technical, organizational, contractual) can bridge the gap.

**Step 4: Document and Decide**

- Document the assessment findings
- Determine whether the transfer can proceed with the chosen mechanism and supplementary measures
- If protection is not essentially equivalent even with supplementary measures, the transfer must not proceed

### 4.3 US-Specific TIA Summary

**Current Assessment (United States):**

| Factor                           | Assessment                                                                                                                                               |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Legal framework**              | Sectoral approach (HIPAA, CCPA, etc.); no omnibus federal privacy law                                                                                    |
| **EU-US Data Privacy Framework** | Adopted July 2023; provides adequacy for DPF-certified organizations                                                                                     |
| **Government access (FISA 702)** | Executive Order 14086 (Oct 2022) established proportionality requirements and redress mechanism (Data Protection Review Court)                           |
| **Supplementary measures**       | Strong encryption at rest and in transit; contractual commitments; technical access controls                                                             |
| **Overall assessment**           | Transfers to DPF-certified organizations: Adequate under EU adequacy decision. Transfers via SCCs: Adequate with supplementary measures documented below |

### 4.4 Supplementary Measures for US Transfers

| Measure Type       | Measure                        | Implementation                                                                                                  |
| ------------------ | ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| **Technical**      | Encryption at rest             | AES-256 encryption for all data at rest (AWS, Neon)                                                             |
| **Technical**      | Encryption in transit          | TLS 1.2+ for all data in transit                                                                                |
| **Technical**      | PII minimization               | PII stripped/minimized before sending to AI providers                                                           |
| **Technical**      | Pseudonymization               | Customer data pseudonymized where possible (orgProfileId-based isolation)                                       |
| **Technical**      | Access controls                | RBAC with least privilege; MFA for all administrative access                                                    |
| **Technical**      | Audit logging                  | All data access logged and monitored                                                                            |
| **Contractual**    | SCCs                           | Standard Contractual Clauses executed with all sub-processors                                                   |
| **Contractual**    | DPA provisions                 | DPAs include breach notification, audit rights, data deletion                                                   |
| **Contractual**    | Government access notification | Sub-processors contractually commit to notifying Halogate of government access requests where legally permitted |
| **Organizational** | Vendor assessment              | Regular review of sub-processor security and compliance posture                                                 |
| **Organizational** | Data flow documentation        | Maintained data flow maps showing all transfer paths                                                            |

---

## 5. Approved Country List

### 5.1 EU Adequacy Decisions (as of document date)

The following countries/territories have received EU adequacy decisions, meaning transfers to these jurisdictions do not require additional safeguards:

| Country/Territory | Adequacy Decision Date | Scope                                 |
| ----------------- | ---------------------- | ------------------------------------- |
| Andorra           | October 2010           | Full                                  |
| Argentina         | June 2003              | Full                                  |
| Canada            | December 2001          | Commercial organizations under PIPEDA |
| Faroe Islands     | March 2010             | Full                                  |
| Guernsey          | November 2003          | Full                                  |
| Israel            | January 2011           | Full                                  |
| Isle of Man       | April 2004             | Full                                  |
| Japan             | January 2019           | Full (mutual)                         |
| Jersey            | May 2008               | Full                                  |
| New Zealand       | December 2012          | Full                                  |
| Republic of Korea | December 2022          | Full                                  |
| Switzerland       | July 2000              | Full                                  |
| United Kingdom    | June 2021              | Full (reviewed every 4 years)         |
| United States     | July 2023              | DPF-certified organizations only      |
| Uruguay           | August 2012            | Full                                  |

### 5.2 EEA/EFTA Countries (No Transfer Mechanism Required)

Transfers within the EEA and EFTA do not require additional safeguards:

- All EU Member States (27 countries)
- Iceland, Liechtenstein, Norway (EEA/EFTA)

### 5.3 Countries Requiring SCCs or Other Mechanism

For transfers to countries not listed in Section 5.1 or 5.2, Halogate requires:

1. Standard Contractual Clauses (SCCs)
2. Transfer Impact Assessment (see Section 4)
3. Supplementary measures as identified by TIA
4. CEO/DPO approval before transfer commences

---

## 6. AWS Region-Specific Data Residency Controls

### 6.1 Available AWS Regions

Halogate can configure data residency by customer using the following AWS regions:

| Region           | Location           | Use Case                                         |
| ---------------- | ------------------ | ------------------------------------------------ |
| **us-east-1**    | N. Virginia, US    | Default for US customers; primary infrastructure |
| **eu-west-1**    | Ireland, EU        | EU customer data residency                       |
| **eu-central-1** | Frankfurt, Germany | Alternative EU region (available upon request)   |

### 6.2 Data Residency Configuration

- **Default:** All customer data is stored in us-east-1 (US)
- **EU Customers:** Upon request, customer data can be configured to reside in eu-west-1 (Ireland) or eu-central-1 (Frankfurt)
- **Configuration:** Data residency is configured at the tenant level (orgProfileId) and enforced at the infrastructure layer
- **Limitation:** Some data may still transit through US-based services (AI providers, email delivery) even when storage is EU-based. Customers are informed of this in the DPA.

### 6.3 Data Residency Guarantees

| Data Type                    | US Customers            | EU Customers (with EU residency)                 |
| ---------------------------- | ----------------------- | ------------------------------------------------ |
| Structured data (PostgreSQL) | US (Neon/AWS us-east-1) | EU (Neon/AWS eu-west-1)                          |
| File storage (S3)            | US (AWS us-east-1)      | EU (AWS eu-west-1)                               |
| Encryption keys (KMS)        | US (AWS us-east-1)      | EU (AWS eu-west-1)                               |
| Application runtime          | US (Replit)             | US (Replit) - transit only                       |
| AI processing                | US (OpenAI/Anthropic)   | US (OpenAI/Anthropic) - transient, PII minimized |
| Email delivery               | US (Resend)             | US (Resend) - transient                          |

**Important:** Even with EU data residency, some transient processing occurs in the US (AI features, email delivery). This is disclosed to customers and covered by SCCs.

---

## 7. Customer Notification of Transfer Locations

### 7.1 Pre-Contract Disclosure

Before entering into a service agreement, Halogate discloses to customers:

- List of all sub-processors and their processing locations (see GOV-031)
- Transfer mechanisms used for international transfers
- Data residency options available
- Any limitations on data residency (transient processing)

### 7.2 Ongoing Notifications

| Trigger                                     | Notification                                                       | Timing                     |
| ------------------------------------------- | ------------------------------------------------------------------ | -------------------------- |
| New sub-processor in new jurisdiction       | Written notification to all customers                              | 30 days before engagement  |
| Change in sub-processor processing location | Written notification to affected customers                         | 30 days before change      |
| Change in transfer mechanism                | Written notification to all customers                              | As soon as practicable     |
| Adequacy decision revoked                   | Immediate assessment; customer notification within 5 business days | Immediately upon awareness |
| New data residency option                   | Update to service documentation                                    | Upon availability          |

### 7.3 Transparency Documentation

The following is available to customers:

- Sub-processor list with processing locations (GOV-031, also published on Trust Center)
- DPA including transfer mechanism details
- Transfer Impact Assessment summary (upon request)
- Data flow diagram showing international transfers (upon request)

---

## 8. Transfer Register

### 8.1 Transfer Register Template

| Transfer ID | Data Exporter               | Data Importer   | Destination Country | Data Categories                       | Transfer Mechanism | TIA Completed | SCC Module     | Supplementary Measures         | Date Commenced     | Last Review      | Status |
| ----------- | --------------------------- | --------------- | ------------------- | ------------------------------------- | ------------------ | ------------- | -------------- | ------------------------------ | ------------------ | ---------------- | ------ |
| TRF-001     | Halogate (EU customer data) | AWS (us-east-1) | United States       | All customer data                     | DPF + SCCs         | Yes           | Module 3 (P→P) | See Section 4.4                | Platform inception | February 6, 2026 | Active |
| TRF-002     | Halogate (EU customer data) | Neon            | United States       | Structured customer data              | SCCs               | Yes           | Module 3 (P→P) | See Section 4.4                | Platform inception | February 6, 2026 | Active |
| TRF-003     | Halogate (EU customer data) | OpenAI          | United States       | Sanitized text (PII minimized)        | DPF + SCCs         | Yes           | Module 3 (P→P) | PII minimization + Section 4.4 | February 6, 2026   | February 6, 2026 | Active |
| TRF-004     | Halogate (EU customer data) | Anthropic       | United States       | Sanitized text (PII minimized)        | SCCs               | Yes           | Module 3 (P→P) | PII minimization + Section 4.4 | February 6, 2026   | February 6, 2026 | Active |
| TRF-005     | Halogate (EU customer data) | Resend          | United States       | Email addresses, notification content | SCCs               | Yes           | Module 3 (P→P) | See Section 4.4                | February 6, 2026   | February 6, 2026 | Active |
| TRF-006     | Halogate (EU customer data) | Replit          | United States       | Application runtime (transient)       | SCCs               | Yes           | Module 3 (P→P) | See Section 4.4                | Platform inception | February 6, 2026 | Active |

### 8.2 SCC Module Selection

| Module   | Description                    | When Used                                                             |
| -------- | ------------------------------ | --------------------------------------------------------------------- |
| Module 1 | Controller to Controller (C→C) | When Halogate transfers its own controller data to another controller |
| Module 2 | Controller to Processor (C→P)  | When Halogate (as controller) engages a processor outside the EEA     |
| Module 3 | Processor to Processor (P→P)   | When Halogate (as processor) engages a sub-processor outside the EEA  |
| Module 4 | Processor to Controller (P→C)  | When a non-EEA processor transfers data back to an EEA controller     |

**Primary Module Used:** Module 3 (Processor to Sub-Processor) - This is the primary module because Halogate acts as a Processor for customer data, and its sub-processors are predominantly US-based.

---

## 9. Monitoring and Review of Transfer Safeguards

### 9.1 Ongoing Monitoring

| Activity                                          | Frequency                    | Responsible |
| ------------------------------------------------- | ---------------------------- | ----------- |
| Monitor EU adequacy decision changes              | Continuous (news monitoring) | DPO         |
| Review DPF certification status of sub-processors | Semi-annually                | DPO         |
| Review CJEU rulings on international transfers    | As issued                    | DPO         |
| Verify SCC validity and completeness              | Annually                     | DPO         |
| Update Transfer Impact Assessments                | Annually or upon trigger     | DPO         |
| Review sub-processor processing locations         | Quarterly                    | DPO         |
| Customer notification log review                  | Quarterly                    | DPO         |

### 9.2 Trigger-Based Reviews

The transfer framework must be reviewed when:

- An EU adequacy decision is adopted, amended, or revoked
- A CJEU ruling affects transfer mechanisms (e.g., Schrems-type decision)
- A sub-processor changes its processing location
- A new sub-processor is engaged in a new jurisdiction
- Domestic legislation in a destination country changes significantly
- A supervisory authority issues guidance on international transfers
- A customer raises concerns about data transfer safeguards

### 9.3 Contingency Planning

In the event that the primary transfer mechanism becomes invalid (e.g., adequacy decision revoked, SCCs invalidated):

1. **Immediate Assessment:** DPO assesses impact within 48 hours
2. **Customer Communication:** Notify affected customers within 5 business days
3. **Alternative Mechanism:** Evaluate alternative lawful transfer mechanisms
4. **Data Localization:** If no alternative mechanism available, assess feasibility of processing data exclusively within the EEA (using EU-based AWS regions)
5. **Suspension:** If no lawful mechanism exists and localization is not feasible, suspend affected transfers and consult with legal counsel

---

## 10. UK and Swiss Transfers

### 10.1 UK Transfers (Post-Brexit)

- UK has its own adequacy decisions and transfer mechanism (UK IDTA or UK Addendum to EU SCCs)
- UK has recognized EU adequacy; EU has recognized UK adequacy (under review)
- Halogate uses the UK International Data Transfer Agreement (IDTA) or the UK Addendum to EU SCCs for UK-origin data transfers to the US
- UK extension to the EU-US DPF applies to DPF-certified organizations

### 10.2 Swiss Transfers

- Switzerland has its own data protection law (FADP, revised September 2023)
- Swiss-US Data Privacy Framework applies to DPF-certified organizations
- Halogate uses SCCs (as recognized by Switzerland) for Swiss-origin data transfers
- Transfer Impact Assessments cover Swiss requirements alongside EU requirements

---

## 11. Roles and Responsibilities

| Role               | Responsibility                                                                                                             |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| **CEO**            | Approve transfer mechanisms; approve data residency decisions; sign SCCs                                                   |
| **DPO**            | Conduct Transfer Impact Assessments; monitor adequacy decisions; maintain transfer register; manage customer notifications |
| **Technical Lead** | Implement data residency controls; configure AWS regions; ensure encryption in transit/at rest                             |

---

## 12. Related Documents

| Document                       | Reference |
| ------------------------------ | --------- |
| Sub-Processor Management       | GOV-031   |
| Legal Basis Register           | GOV-032   |
| DPIA Methodology               | GOV-033   |
| Supplier Security Requirements | GOV-030   |
| PII Disclosure Register        | GOV-035   |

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

_This document is classified as **Internal** and shall be made available to customers upon request as evidence of cross-border transfer safeguards. Transfer Impact Assessments may be shared with customers in summary form._
