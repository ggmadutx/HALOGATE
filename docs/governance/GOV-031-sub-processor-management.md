# GOV-031: Sub-Processor Management Procedures

| Field                         | Value                                                                                                                                                                                                 |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-031                                                                                                                                                                                               |
| **Title**                     | Sub-Processor Management Procedures                                                                                                                                                                   |
| **Version**                   | 1.0                                                                                                                                                                                                   |
| **Classification**            | Internal                                                                                                                                                                                              |
| **Owner**                     | CEO / Data Protection Officer                                                                                                                                                                         |
| **Approver**                  | CEO                                                                                                                                                                                                   |
| **Effective Date**            | March 10, 2026                                                                                                                                                                                        |
| **Next Review Date**          | March 10, 2027                                                                                                                                                                                        |
| **ISO 27701:2019 References** | 7.3.1 (Determining and Fulfilling Obligations to PII Principals), B.8.5.6 (Disclosure of Sub-contracted PII Processing), B.8.5.7 (Engagement of a Sub-contractor), B.8.5.8 (Change of Sub-contractor) |
| **ISO 27001:2022 References** | A.5.19 (Information Security in Supplier Relationships), A.5.21 (Managing Information Security in the ICT Supply Chain)                                                                               |
| **GDPR References**           | Article 28(2), Article 28(4)                                                                                                                                                                          |

---

## 1. Purpose

This document establishes the procedures for managing sub-processors engaged by Halogate in its capacity as a PII Processor. It defines how Halogate evaluates, authorizes, monitors, and communicates about sub-processors to ensure compliance with data protection obligations owed to customers (PII Controllers) and data subjects (PII Principals).

**Honest Context:** Halogate operates as both a PII Controller (for its own business data) and a PII Processor (for customer data processed through the platform). When acting as a Processor, our customers are the Controllers, and any third party we engage to help process their data is a sub-processor. This document governs those sub-processor relationships.

---

## 2. Scope

This procedure applies to:

- All third parties that process personal data on behalf of Halogate's customers
- All Halogate personnel involved in vendor selection, procurement, and management
- All customer-facing communications regarding sub-processor changes

This procedure does NOT apply to:

- Suppliers who do not process customer PII (covered under GOV-030)
- Halogate's own controller activities (e.g., HR, marketing analytics)

---

## 3. Sub-Processor Register

### 3.1 Current Authorized Sub-Processors

| Sub-Processor                 | Legal Entity              | Category             | Data Processed                                                                      | Processing Location                           | DPA Status                                         | Date Added         |
| ----------------------------- | ------------------------- | -------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------- | ------------------ |
| **Amazon Web Services (AWS)** | Amazon Web Services, Inc. | Cloud Infrastructure | All customer data (compute, storage, encryption, networking)                        | US-East-1 (primary), EU-West-1 (EU customers) | AWS DPA executed                                   | Platform inception |
| **Neon**                      | Neon Inc.                 | Database Hosting     | All structured customer data (PostgreSQL)                                           | US (primary), EU (configurable)               | Neon DPA executed                                  | Platform inception |
| **OpenAI**                    | OpenAI, L.L.C.            | AI Processing        | Sanitized text snippets for compliance analysis (PII minimized before transmission) | US                                            | OpenAI API DPA; no model training on API data      | February 6, 2026   |
| **Anthropic**                 | Anthropic, PBC            | AI Processing        | Sanitized text snippets for compliance analysis (PII minimized before transmission) | US                                            | Anthropic API terms; no model training on API data | February 6, 2026   |
| **Resend**                    | Resend, Inc.              | Email Delivery       | Email addresses, email content for transactional notifications                      | US                                            | Resend DPA executed                                | February 6, 2026   |
| **Replit**                    | Replit, Inc.              | Application Hosting  | Application runtime, code execution environment                                     | US                                            | Replit Terms of Service                            | Platform inception |

### 3.2 Sub-Processor Categories

| Category                 | Description                                                  | Data Sensitivity                              |
| ------------------------ | ------------------------------------------------------------ | --------------------------------------------- |
| **Cloud Infrastructure** | Providers of compute, storage, and networking infrastructure | High - hosts all data                         |
| **Database Hosting**     | Managed database services                                    | High - stores all structured data             |
| **AI Processing**        | AI/ML services for compliance features                       | Medium - receives sanitized/minimized data    |
| **Email Delivery**       | Transactional email services                                 | Medium - receives email addresses and content |
| **Application Hosting**  | Platform hosting and runtime                                 | Medium - application execution environment    |

### 3.3 Data Flow Summary

```
Customer Data → Halogate Platform (Replit hosting)
                    ↓
              AWS Infrastructure (compute, encryption, storage)
                    ↓
              Neon PostgreSQL (structured data storage)
                    ↓
              OpenAI/Anthropic (sanitized snippets for AI features, PII removed)
                    ↓
              Resend (transactional emails only)
```

---

## 4. Due Diligence Requirements

### 4.1 Pre-Engagement Assessment

Before engaging any new sub-processor, Halogate shall complete the following:

**Step 1: Business Justification**

- Document the business need for the sub-processor
- Confirm no existing sub-processor can fulfill the requirement
- Identify what customer data the sub-processor will access
- CEO approval required for any new sub-processor engagement

**Step 2: Security Assessment**

- Complete supplier security questionnaire (see GOV-030, Section 5)
- Review SOC 2 Type II report or equivalent certification
- Evaluate encryption practices (at rest and in transit)
- Review access control and authentication mechanisms
- Assess incident response capabilities

**Step 3: Privacy Assessment**

- Verify GDPR compliance posture
- Confirm data processing is limited to instructed purposes
- Verify no use of data for own purposes (model training, analytics, marketing)
- Assess data retention and deletion capabilities
- Evaluate cross-border transfer mechanisms if applicable
- Review sub-processor's own sub-processor list

**Step 4: Legal Review**

- Execute Data Processing Agreement conforming to GDPR Article 28
- Ensure DPA includes: subject matter, duration, nature and purpose of processing, types of personal data, categories of data subjects, obligations and rights of the controller
- Include standard contractual clauses (SCCs) if international transfers are involved
- Include breach notification obligations (72-hour maximum)
- Include audit rights (direct or via third-party reports)
- Include data return/destruction obligations upon termination

**Step 5: Technical Integration Review**

- Evaluate API security (authentication, rate limiting, encryption)
- Confirm PII minimization controls can be implemented
- Verify audit logging capabilities
- Test data deletion/purge functionality

### 4.2 Assessment Scoring

| Criterion                                  | Weight | Pass Threshold                                  |
| ------------------------------------------ | ------ | ----------------------------------------------- |
| Security certifications (SOC 2, ISO 27001) | 25%    | Must hold at least one recognized certification |
| Encryption practices                       | 20%    | TLS 1.2+ in transit, AES-256 at rest            |
| Data processing limitations                | 20%    | No own-purpose processing confirmed             |
| Breach notification capability             | 15%    | 72 hours or less                                |
| DPA willingness                            | 10%    | Must sign DPA                                   |
| Data deletion capability                   | 10%    | Must support deletion within 30 days            |

Minimum passing score: All criteria must meet pass threshold. Any single failure is a blocker.

---

## 5. Customer Notification Procedures

### 5.1 Advance Notification

Halogate shall provide customers with **30 days advance written notice** before engaging a new sub-processor or replacing an existing sub-processor that processes customer PII.

Notification shall include:

- Name and legal entity of the proposed sub-processor
- Category of processing to be performed
- Types of personal data to be processed
- Processing location(s)
- Date the sub-processor engagement will take effect
- Summary of due diligence performed
- Link to updated sub-processor list

### 5.2 Notification Channels

| Channel                   | Method                                                         | Timing                    |
| ------------------------- | -------------------------------------------------------------- | ------------------------- |
| **Email notification**    | Direct email to customer's designated privacy/security contact | 30 days before engagement |
| **Platform notification** | In-app notification in customer dashboard                      | 30 days before engagement |
| **Sub-processor list**    | Updated list published on Halogate Trust Center                | 30 days before engagement |
| **DPA Amendment**         | Updated DPA annex if contractually required                    | Before engagement         |

### 5.3 Emergency Sub-Processor Changes

In exceptional circumstances where a sub-processor change is required urgently (e.g., existing sub-processor suffers a critical security incident, service discontinuation):

1. Change may be implemented with less than 30 days notice
2. Customers must be notified within 48 hours of the change
3. Customers retain objection rights (see Section 6)
4. CEO must approve any emergency sub-processor change
5. Full due diligence must still be completed, even if conducted in parallel with engagement

---

## 6. Customer Objection Handling

### 6.1 Objection Process

Customers have the right to object to a proposed sub-processor change. The objection process is:

**Step 1: Receipt of Objection**

- Customer submits objection in writing within 15 days of notification
- Objection must state specific, reasonable grounds (security concerns, regulatory requirements, contractual restrictions)
- DPO acknowledges receipt within 2 business days

**Step 2: Review and Discussion**

- DPO reviews the objection grounds
- Halogate schedules a discussion with the customer within 5 business days
- Halogate provides additional information about the sub-processor's security controls, certifications, and safeguards

**Step 3: Resolution**

- Halogate attempts to resolve the objection through one of the following:
  - Providing additional safeguards or contractual protections
  - Offering an alternative sub-processor
  - Modifying the scope of data shared with the sub-processor
  - Implementing technical controls to address specific concerns (e.g., additional encryption, data minimization)

**Step 4: Escalation**

- If the objection cannot be resolved, the customer may:
  - Accept the sub-processor with documented additional safeguards
  - Terminate the affected processing activity (if severable from the main service)
  - Terminate the agreement with a reasonable wind-down period (as per the DPA)

### 6.2 Objection Register

All objections are recorded in the Objection Register:

| Field           | Description                         |
| --------------- | ----------------------------------- |
| Objection ID    | Unique identifier                   |
| Customer        | Customer name/ID                    |
| Sub-Processor   | Proposed sub-processor              |
| Date Received   | Date of objection                   |
| Grounds         | Stated objection grounds            |
| Resolution      | How resolved                        |
| Resolution Date | Date resolved                       |
| Outcome         | Accepted / Alternative / Terminated |

---

## 7. Data Processing Agreement (DPA) Requirements

### 7.1 Mandatory DPA Provisions

Every sub-processor DPA must include:

| Provision                         | GDPR Reference | Detail                                           |
| --------------------------------- | -------------- | ------------------------------------------------ |
| Subject matter and duration       | Art. 28(3)     | Clear description of processing scope            |
| Nature and purpose                | Art. 28(3)     | Specific processing activities authorized        |
| Types of personal data            | Art. 28(3)     | Categories of data processed                     |
| Categories of data subjects       | Art. 28(3)     | Who the data belongs to                          |
| Controller obligations and rights | Art. 28(3)     | Halogate's rights as processor to the controller |
| Processing only on instructions   | Art. 28(3)(a)  | No own-purpose processing                        |
| Confidentiality                   | Art. 28(3)(b)  | Personnel confidentiality obligations            |
| Security measures                 | Art. 28(3)(c)  | Technical and organizational measures            |
| Sub-processor restrictions        | Art. 28(3)(d)  | Prior authorization for further sub-processing   |
| Data subject rights assistance    | Art. 28(3)(e)  | Support for DSAR fulfillment                     |
| Deletion or return                | Art. 28(3)(g)  | Post-processing data handling                    |
| Audit rights                      | Art. 28(3)(h)  | Right to audit compliance                        |
| Breach notification               | Art. 33        | 72-hour notification requirement                 |

### 7.2 Flow-Down Requirements

Sub-processor DPAs must include equivalent protections to those in Halogate's DPA with its customers, specifically:

- Same or higher security standards
- Same breach notification timeframes
- Same data deletion/return obligations
- Same restrictions on own-purpose processing
- Same audit rights (direct or via certification reports)

---

## 8. Monitoring and Review Schedule

### 8.1 Regular Reviews

| Activity                           | Frequency     | Responsible    | Output                   |
| ---------------------------------- | ------------- | -------------- | ------------------------ |
| Sub-processor register review      | Quarterly     | DPO            | Updated register         |
| SOC 2 / certification verification | Annually      | DPO            | Certification log        |
| DPA compliance review              | Annually      | DPO            | Compliance assessment    |
| Security incident review           | Per incident  | CEO + DPO      | Incident assessment      |
| Data flow validation               | Semi-annually | Technical Lead | Data flow diagram update |
| Customer notification log review   | Quarterly     | DPO            | Notification log         |
| Sub-processor performance review   | Annually      | CEO            | Performance report       |

### 8.2 Monitoring Activities

- Monitor public breach disclosure databases for sub-processor incidents
- Track sub-processor certification renewal dates
- Review sub-processor security advisories and changelogs
- Monitor sub-processor Terms of Service and DPA changes
- Verify sub-processor data processing locations remain as agreed

---

## 9. Sub-Processor Change Management

### 9.1 Change Types

| Change Type                       | Description                                                     | Process                                                                     |
| --------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **New Sub-Processor**             | Engaging a sub-processor not previously used                    | Full due diligence + 30-day customer notification                           |
| **Replacement Sub-Processor**     | Replacing one sub-processor with another for the same function  | Full due diligence + 30-day customer notification                           |
| **Sub-Processor Removal**         | Discontinuing use of a sub-processor                            | Data deletion verification + customer notification                          |
| **Scope Change**                  | Changing the data or processing scope of existing sub-processor | Impact assessment + customer notification if material                       |
| **Sub-Processor's Sub-Processor** | Sub-processor adds its own sub-processor                        | Review + assess impact on Halogate data + customer notification if material |

### 9.2 Change Process

```
1. Change Request (CEO or Technical Lead)
        ↓
2. Due Diligence Assessment (see Section 4)
        ↓
3. DPA Negotiation and Execution
        ↓
4. CEO Approval
        ↓
5. Customer Notification (30 days advance)
        ↓
6. Objection Period (15 days)
        ↓
7. Implementation (if no unresolved objections)
        ↓
8. Register Update
        ↓
9. Documentation Archive
```

---

## 10. Flow-Down of Security and Privacy Requirements

### 10.1 Minimum Requirements for All Sub-Processors

All sub-processors must contractually agree to:

1. Process data only on Halogate's documented instructions
2. Not process data for own purposes (including model training, analytics, advertising)
3. Implement appropriate technical and organizational security measures
4. Ensure personnel processing data are bound by confidentiality
5. Notify Halogate of security incidents within 72 hours
6. Assist Halogate with data subject rights requests
7. Delete or return all data upon termination of services
8. Make available information necessary to demonstrate compliance
9. Not engage further sub-processors without Halogate's authorization

### 10.2 AI-Specific Requirements (OpenAI, Anthropic)

Given the nature of AI processing:

- Data sent for AI processing must be sanitized to remove/minimize PII before transmission
- AI providers must confirm no use of API data for model training or improvement
- Responses from AI services must not be stored by the AI provider beyond the processing session (or per documented API data retention policy)
- Halogate implements technical controls to minimize data sent to AI providers

---

## 11. Roles and Responsibilities

| Role               | Responsibility                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| **CEO**            | Approve new sub-processor engagements; sign DPAs; approve emergency changes                            |
| **DPO**            | Conduct due diligence assessments; manage customer notifications; maintain register; handle objections |
| **Technical Lead** | Evaluate technical security controls; implement PII minimization; monitor integration security         |

---

## 12. Related Documents

| Document                              | Reference |
| ------------------------------------- | --------- |
| Supplier Security Requirements        | GOV-030   |
| Cross-Border Data Transfer Procedures | GOV-034   |
| PII Disclosure Register               | GOV-035   |
| Processor-Specific Privacy Controls   | GOV-036   |
| Vendor Management Policy              | POL-006   |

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

_This document is classified as **Internal** and shall be made available to customers upon request as evidence of sub-processor management practices._
