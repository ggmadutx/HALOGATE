# GOV-032: Legal Basis Register for Processing Activities

| Field                         | Value                                                                                                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-032                                                                                                                                                           |
| **Title**                     | Legal Basis Register for Processing Activities                                                                                                                    |
| **Version**                   | 1.0                                                                                                                                                               |
| **Classification**            | Internal                                                                                                                                                          |
| **Owner**                     | CEO / Data Protection Officer                                                                                                                                     |
| **Approver**                  | CEO                                                                                                                                                               |
| **Effective Date**            | February 6, 2026                                                                                                                                                  |
| **Next Review Date**          | February 6, 2027                                                                                                                                                  |
| **ISO 27701:2019 References** | A.7.2.2 (Identify Lawful Basis), A.7.2.3 (Determining When and How Consent is to be Obtained)                                                                     |
| **GDPR References**           | Article 6 (Lawfulness of Processing), Article 9 (Special Categories), Article 13-14 (Information to Data Subjects), Article 30 (Records of Processing Activities) |

---

## 1. Purpose

This document serves as Halogate's formal Legal Basis Register, recording the lawful basis for each processing activity undertaken by Halogate in both its Controller and Processor capacities. It fulfills the GDPR Article 30 Record of Processing Activities (ROPA) requirement and supports ISO 27701 compliance.

**Honest Context:** Halogate operates as both a Controller (processing data for its own business purposes such as account management, billing, and marketing) and a Processor (processing customer data through the compliance platform on behalf of our customers). The legal basis differs depending on the capacity in which we act.

---

## 2. Scope

This register covers:

- All personal data processing activities where Halogate acts as a **Controller**
- All personal data processing activities where Halogate acts as a **Processor**
- Processing by Halogate's sub-processors as documented in GOV-031

---

## 3. Record of Processing Activities (ROPA) - Controller Activities

### 3.1 Account Management

| Field                         | Detail                                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Activity ID**               | CTRL-001                                                                                                             |
| **Processing Activity**       | Customer account creation, management, and authentication                                                            |
| **Legal Basis**               | GDPR Art. 6(1)(b) - Performance of a contract                                                                        |
| **Data Categories**           | Name, email address, organization name, role/title, authentication credentials (hashed)                              |
| **Data Subject Categories**   | Halogate customers (account administrators, authorized users)                                                        |
| **Purpose**                   | To create and maintain user accounts, authenticate access, manage subscriptions, and fulfill contractual obligations |
| **Retention Period**          | Duration of customer relationship + 12 months post-termination                                                       |
| **Recipients**                | Neon (database storage), AWS (infrastructure), Replit (hosting), Resend (transactional emails)                       |
| **International Transfers**   | US (primary), EU (for EU-based customers)                                                                            |
| **Automated Decision-Making** | None                                                                                                                 |
| **DPIA Required**             | No - standard B2B account management                                                                                 |

### 3.2 Billing and Invoicing

| Field                         | Detail                                                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Activity ID**               | CTRL-002                                                                                              |
| **Processing Activity**       | Processing payments, generating invoices, managing subscriptions                                      |
| **Legal Basis**               | GDPR Art. 6(1)(b) - Performance of a contract                                                         |
| **Data Categories**           | Name, email, billing address, payment method details (processed by payment provider), invoice history |
| **Data Subject Categories**   | Halogate customers (billing contacts)                                                                 |
| **Purpose**                   | To process payments, issue invoices, and manage subscription lifecycle                                |
| **Retention Period**          | Duration of customer relationship + 7 years (tax/accounting obligations)                              |
| **Recipients**                | Payment processor, accounting systems                                                                 |
| **International Transfers**   | US                                                                                                    |
| **Automated Decision-Making** | None                                                                                                  |
| **DPIA Required**             | No - standard billing operations                                                                      |

### 3.3 Platform Analytics and Product Improvement

| Field                              | Detail                                                                                                     |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Activity ID**                    | CTRL-003                                                                                                   |
| **Processing Activity**            | Analyzing platform usage patterns, feature adoption, and performance metrics                               |
| **Legal Basis**                    | GDPR Art. 6(1)(f) - Legitimate interest                                                                    |
| **Legitimate Interest Assessment** | See Section 6.1                                                                                            |
| **Data Categories**                | Usage logs (anonymized/aggregated), feature interaction data, session data, error logs (PII masked)        |
| **Data Subject Categories**        | All Halogate platform users                                                                                |
| **Purpose**                        | To improve platform functionality, identify bugs, optimize performance, and prioritize feature development |
| **Retention Period**               | 24 months (aggregated data retained indefinitely)                                                          |
| **Recipients**                     | AWS (infrastructure), internal analytics                                                                   |
| **International Transfers**        | US                                                                                                         |
| **Automated Decision-Making**      | None                                                                                                       |
| **DPIA Required**                  | No - aggregated/anonymized data, low privacy impact                                                        |

### 3.4 Marketing Communications

| Field                         | Detail                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| **Activity ID**               | CTRL-004                                                                              |
| **Processing Activity**       | Sending marketing emails, newsletters, product announcements, and promotional content |
| **Legal Basis**               | GDPR Art. 6(1)(a) - Consent                                                           |
| **Data Categories**           | Name, email address, communication preferences                                        |
| **Data Subject Categories**   | Prospects, leads, customers who have opted in                                         |
| **Purpose**                   | To communicate product updates, industry insights, and promotional offers             |
| **Retention Period**          | Until consent is withdrawn; records of consent retained for 3 years after withdrawal  |
| **Recipients**                | Resend (email delivery)                                                               |
| **International Transfers**   | US                                                                                    |
| **Automated Decision-Making** | None                                                                                  |
| **DPIA Required**             | No - standard opt-in marketing                                                        |

### 3.5 Customer Support

| Field                         | Detail                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| **Activity ID**               | CTRL-005                                                                              |
| **Processing Activity**       | Responding to customer inquiries, troubleshooting issues, providing technical support |
| **Legal Basis**               | GDPR Art. 6(1)(b) - Performance of a contract                                         |
| **Data Categories**           | Name, email, support ticket content, system logs related to the issue                 |
| **Data Subject Categories**   | Halogate customers and authorized users                                               |
| **Purpose**                   | To provide customer support as part of the service agreement                          |
| **Retention Period**          | Duration of customer relationship + 12 months                                         |
| **Recipients**                | AWS (infrastructure), internal team                                                   |
| **International Transfers**   | US                                                                                    |
| **Automated Decision-Making** | None                                                                                  |
| **DPIA Required**             | No - standard support operations                                                      |

### 3.6 Compliance Monitoring (Own Operations)

| Field                         | Detail                                                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Activity ID**               | CTRL-006                                                                                                    |
| **Processing Activity**       | Monitoring Halogate's own compliance with regulatory requirements, security controls, and audit obligations |
| **Legal Basis**               | GDPR Art. 6(1)(c) - Legal obligation                                                                        |
| **Data Categories**           | Audit logs, access logs, security event logs, compliance records                                            |
| **Data Subject Categories**   | Halogate team members, system administrators                                                                |
| **Purpose**                   | To comply with legal and regulatory obligations (GDPR, SOC 2, ISO 27001 preparation)                        |
| **Retention Period**          | 7 years (regulatory retention requirements)                                                                 |
| **Recipients**                | AWS (infrastructure), auditors (upon engagement)                                                            |
| **International Transfers**   | US                                                                                                          |
| **Automated Decision-Making** | Automated security alerting (no decisions affecting individuals)                                            |
| **DPIA Required**             | No - employee monitoring limited to security logs                                                           |

### 3.7 Website and Cookie Analytics

| Field                         | Detail                                                                                                                        |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Activity ID**               | CTRL-007                                                                                                                      |
| **Processing Activity**       | Collecting website analytics and cookie preferences for halogate.com                                                          |
| **Legal Basis**               | GDPR Art. 6(1)(a) - Consent (for non-essential cookies) / Art. 6(1)(f) - Legitimate interest (for strictly necessary cookies) |
| **Data Categories**           | IP address (anonymized), browser type, pages visited, session duration, cookie preferences                                    |
| **Data Subject Categories**   | Website visitors                                                                                                              |
| **Purpose**                   | To understand website traffic, improve user experience, and respect cookie preferences                                        |
| **Retention Period**          | 26 months (analytics data); cookie consent records retained 3 years                                                           |
| **Recipients**                | Analytics provider (if applicable)                                                                                            |
| **International Transfers**   | Depends on analytics provider                                                                                                 |
| **Automated Decision-Making** | None                                                                                                                          |
| **DPIA Required**             | No - anonymized analytics with consent                                                                                        |

---

## 4. Record of Processing Activities (ROPA) - Processor Activities

### 4.1 Customer Data Processing (Compliance Platform)

| Field                         | Detail                                                                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Activity ID**               | PROC-001                                                                                                                                                                 |
| **Processing Activity**       | Processing customer data through the Halogate compliance platform (data inventory, classification, PII detection, DSAR automation, consent management, crypto-shredding) |
| **Legal Basis**               | GDPR Art. 6(1)(b) - Performance of a contract (DPA between Halogate and customer)                                                                                        |
| **Controller**                | Halogate's customer (the organization using the platform)                                                                                                                |
| **Data Categories**           | As defined in each customer's DPA - may include: customer employee data, customer's customer data, compliance records, policies, risk assessments                        |
| **Data Subject Categories**   | As defined in each customer's DPA - typically: customer employees, customer's end users, data subjects in customer's systems                                             |
| **Purpose**                   | To provide compliance platform services as instructed by the customer                                                                                                    |
| **Retention Period**          | As defined in customer DPA; default: duration of service agreement + 30 days for data return/deletion                                                                    |
| **Sub-Processors**            | AWS, Neon, Replit (see GOV-031 for full list)                                                                                                                            |
| **International Transfers**   | See GOV-034 for transfer documentation                                                                                                                                   |
| **Automated Decision-Making** | AI-assisted compliance recommendations (not sole automated decisions; customer review required)                                                                          |
| **DPIA Required**             | Customer is responsible as Controller; Halogate assists upon request                                                                                                     |

### 4.2 AI-Assisted Compliance Assessment

| Field                         | Detail                                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Activity ID**               | PROC-002                                                                                                 |
| **Processing Activity**       | Using AI services (OpenAI, Anthropic) to analyze customer compliance data and generate recommendations   |
| **Legal Basis**               | GDPR Art. 6(1)(b) - Performance of a contract (DPA; AI features are part of the platform service)        |
| **Controller**                | Halogate's customer                                                                                      |
| **Data Categories**           | Sanitized/minimized text excerpts from customer compliance documents (PII stripped before AI processing) |
| **Data Subject Categories**   | Indirect - data subjects referenced in compliance documents (PII removed before AI processing)           |
| **Purpose**                   | To provide AI-powered compliance analysis, recommendations, and content generation                       |
| **Retention Period**          | AI provider does not retain API data beyond the processing session (per API terms)                       |
| **Sub-Processors**            | OpenAI (API), Anthropic (API)                                                                            |
| **International Transfers**   | US (OpenAI and Anthropic API servers)                                                                    |
| **Automated Decision-Making** | AI generates recommendations; no automated decisions without customer review                             |
| **DPIA Required**             | See GOV-033 for AI processing DPIA screening                                                             |

### 4.3 Transactional Notifications (Processor)

| Field                         | Detail                                                                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Activity ID**               | PROC-003                                                                                                                   |
| **Processing Activity**       | Sending platform notifications and alerts on behalf of customers (DSAR confirmations, consent receipts, compliance alerts) |
| **Legal Basis**               | GDPR Art. 6(1)(b) - Performance of a contract (DPA)                                                                        |
| **Controller**                | Halogate's customer                                                                                                        |
| **Data Categories**           | Email addresses of data subjects, notification content as configured by customer                                           |
| **Data Subject Categories**   | Customer's end users, data subjects exercising rights                                                                      |
| **Purpose**                   | To deliver transactional notifications as part of the compliance platform service                                          |
| **Retention Period**          | Delivery logs retained 30 days; email content not retained after delivery                                                  |
| **Sub-Processors**            | Resend (email delivery)                                                                                                    |
| **International Transfers**   | US (Resend servers)                                                                                                        |
| **Automated Decision-Making** | Automated triggering based on platform events (DSAR submission, consent update)                                            |
| **DPIA Required**             | No - transactional notifications with minimal data                                                                         |

---

## 5. Legal Basis Summary

| Activity ID | Activity                    | Capacity   | Legal Basis                   | Art. 6 Reference  |
| ----------- | --------------------------- | ---------- | ----------------------------- | ----------------- |
| CTRL-001    | Account Management          | Controller | Contract                      | 6(1)(b)           |
| CTRL-002    | Billing & Invoicing         | Controller | Contract                      | 6(1)(b)           |
| CTRL-003    | Platform Analytics          | Controller | Legitimate Interest           | 6(1)(f)           |
| CTRL-004    | Marketing Communications    | Controller | Consent                       | 6(1)(a)           |
| CTRL-005    | Customer Support            | Controller | Contract                      | 6(1)(b)           |
| CTRL-006    | Compliance Monitoring       | Controller | Legal Obligation              | 6(1)(c)           |
| CTRL-007    | Website Analytics           | Controller | Consent / Legitimate Interest | 6(1)(a) / 6(1)(f) |
| PROC-001    | Customer Data Processing    | Processor  | Contract (DPA)                | 6(1)(b)           |
| PROC-002    | AI Compliance Assessment    | Processor  | Contract (DPA)                | 6(1)(b)           |
| PROC-003    | Transactional Notifications | Processor  | Contract (DPA)                | 6(1)(b)           |

---

## 6. Legitimate Interest Assessments

### 6.1 LIA: Platform Analytics and Product Improvement (CTRL-003)

**Purpose Test:**

- What is the legitimate interest? Improving platform quality, reliability, and user experience for all customers.
- Whose interest is it? Halogate's business interest and customers' interest in a well-functioning platform.
- Is it a recognized legitimate interest? Yes - product improvement and service quality are widely recognized legitimate interests under GDPR Recital 47.

**Necessity Test:**

- Is this processing actually necessary for the purpose? Yes - understanding usage patterns requires processing usage data.
- Could the purpose be achieved in a less intrusive way? Data is aggregated and anonymized where possible. PII is masked in logs. Individual-level analysis is avoided except for debugging specific issues.
- Is the processing proportionate? Yes - only platform interaction data is collected, not personal content. Data is aggregated for analysis.

**Balancing Test:**

- What is the nature of the data? Usage logs, feature interaction data, performance metrics. Not sensitive data.
- What are the reasonable expectations of data subjects? B2B platform users reasonably expect their platform interactions to be logged for quality and support purposes.
- What is the likely impact on data subjects? Minimal - data is aggregated, PII is masked, no decisions are made about individuals based on this data.
- Are there additional safeguards? Data minimization, aggregation, PII masking, access restricted to authorized personnel, 24-month retention limit.

**Outcome:** Legitimate interest is an appropriate legal basis. The interest in product improvement is not overridden by the rights of data subjects given the safeguards in place.

---

## 7. Consent Records Management

### 7.1 Consent Collection

For processing activities based on consent (CTRL-004 Marketing, CTRL-007 non-essential cookies):

| Requirement      | Implementation                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------ |
| **Freely Given** | Consent is not a condition of service; users can use the platform without marketing opt-in |
| **Specific**     | Separate consent for each purpose (marketing emails, newsletter, cookie categories)        |
| **Informed**     | Clear description of processing purpose at point of consent collection                     |
| **Unambiguous**  | Affirmative action required (checkbox, click); no pre-ticked boxes                         |
| **Withdrawable** | Unsubscribe link in every marketing email; cookie preferences accessible at any time       |

### 7.2 Consent Records

Each consent record contains:

| Field             | Description                                                   |
| ----------------- | ------------------------------------------------------------- |
| Consent ID        | Unique identifier                                             |
| Data Subject      | Name/email                                                    |
| Purpose           | Specific processing purpose consented to                      |
| Date/Time Given   | UTC timestamp of consent                                      |
| Method            | How consent was collected (web form, checkbox, cookie banner) |
| Version           | Version of the privacy notice/consent text shown              |
| Evidence          | Screenshot, form submission ID, or log reference              |
| Withdrawal Date   | If withdrawn, date of withdrawal                              |
| Withdrawal Method | How withdrawal was made (unsubscribe link, request)           |

### 7.3 Consent Withdrawal

- Withdrawal must be as easy as giving consent
- Processing ceases within 48 hours of withdrawal
- Records of consent (including withdrawal) are retained for 3 years for accountability
- Withdrawal does not affect lawfulness of processing prior to withdrawal

---

## 8. Legal Basis Review Triggers

The legal basis for each processing activity must be reviewed when:

| Trigger                           | Action                                                              |
| --------------------------------- | ------------------------------------------------------------------- |
| **New processing activity**       | Determine legal basis before processing begins                      |
| **Change in processing purpose**  | Re-assess legal basis; may require new consent if basis was consent |
| **Regulatory change**             | Review affected processing activities for continued lawfulness      |
| **Customer complaint or DSAR**    | Verify legal basis for the specific processing in question          |
| **Data breach**                   | Review legal basis and retention for affected data                  |
| **New data category added**       | Assess whether existing legal basis covers the new data             |
| **New recipient/sub-processor**   | Verify legal basis supports sharing with the new recipient          |
| **Annual review**                 | Comprehensive review of all processing activities                   |
| **Legitimate interest challenge** | Re-conduct LIA if a data subject objects under Art. 21              |

---

## 9. Special Category Data

### 9.1 Current Position

Halogate does not intentionally collect or process special category data (Article 9) for its own Controller activities.

**As a Processor:** Halogate's customers may process special category data through the platform as part of their compliance programs. In this case:

- The customer (Controller) is responsible for establishing the legal basis under Article 9
- Halogate processes this data strictly on the customer's instructions under the DPA
- Halogate implements appropriate security measures regardless of data sensitivity
- Multi-tenant isolation (orgProfileId) ensures customer data segregation

### 9.2 If Special Category Data is Identified

If Halogate identifies it is processing special category data unexpectedly:

1. Immediately notify the DPO
2. Assess whether a valid Article 9 condition exists
3. Conduct a DPIA (see GOV-033)
4. Implement additional safeguards if necessary
5. Document the legal basis under both Article 6 and Article 9

---

## 10. Roles and Responsibilities

| Role               | Responsibility                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| **CEO**            | Approve legal basis determinations; sign off on LIAs                                               |
| **DPO**            | Maintain legal basis register; conduct LIAs; review consent mechanisms; handle Art. 21 objections  |
| **Technical Lead** | Implement consent collection mechanisms; ensure PII masking in analytics; maintain consent records |

---

## 11. Related Documents

| Document                         | Reference                 |
| -------------------------------- | ------------------------- |
| DPIA Methodology                 | GOV-033                   |
| Cross-Border Transfer Procedures | GOV-034                   |
| PII Disclosure Register          | GOV-035                   |
| Privacy Policy                   | Published on halogate.com |
| Consent Management System        | Platform feature          |

---

## 12. Document Control

| Version | Date             | Author  | Changes         |
| ------- | ---------------- | ------- | --------------- |
| 1.0     | February 6, 2026 | CEO/DPO | Initial version |

---

## 13. Approval and Signature

This document has been reviewed and approved by:

**CEO / Founder:**

Name: Geoffrey Madu Jr.

Signature: Geoffrey Madu Jr.

Date: February 6, 2026

**Data Protection Officer:**

Name: Geoffrey Madu Jr.

Signature: Geoffrey Madu Jr.

Date: February 6, 2026

---

_This document is classified as **Internal** and forms part of Halogate's GDPR Article 30 records. It shall be made available to supervisory authorities upon request._
