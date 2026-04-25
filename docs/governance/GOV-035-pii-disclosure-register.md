# GOV-035: PII Disclosure Register

| Field                         | Value                                                                                                                                                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Document ID**               | GOV-035                                                                                                                                                                                                                                          |
| **Title**                     | PII Disclosure Register                                                                                                                                                                                                                          |
| **Version**                   | 1.0                                                                                                                                                                                                                                              |
| **Classification**            | Confidential                                                                                                                                                                                                                                     |
| **Owner**                     | CEO / Data Protection Officer                                                                                                                                                                                                                    |
| **Approver**                  | CEO                                                                                                                                                                                                                                              |
| **Effective Date**            | March 10, 2026                                                                                                                                                                                                                                   |
| **Next Review Date**          | March 10, 2027                                                                                                                                                                                                                                   |
| **ISO 27701:2019 References** | A.7.5.3 (Records of PII Disclosure to Third Parties), A.7.5.4 (Recording Disclosures of PII), B.8.5.3 (Records of PII Disclosure to Third Parties), B.8.5.4 (Notification of PII Disclosure Requests), B.8.5.5 (Legally Binding PII Disclosures) |
| **GDPR References**           | Article 6 (Lawfulness of Processing), Article 15 (Right of Access - includes disclosure information), Article 30 (Records of Processing Activities)                                                                                              |

---

## 1. Purpose

This document establishes Halogate's PII Disclosure Register, which records all disclosures of personal data to third parties. It defines the procedures for authorizing, documenting, and reviewing PII disclosures in both Halogate's Controller and Processor capacities.

**Honest Context:** As a 3-person startup, Halogate's PII disclosures are currently limited in scope. Most disclosures are to our sub-processors as documented in GOV-031 (routine processing under DPAs) or in response to customer instructions. We have not yet received government data requests or legal process requiring disclosure. This register is established proactively to ensure we are prepared and compliant from day one.

---

## 2. Scope

This register covers all disclosures of personal data by Halogate to third parties, including:

- Disclosures to sub-processors (routine, documented in GOV-031)
- Disclosures to regulatory or supervisory authorities
- Disclosures pursuant to legal process (subpoenas, court orders)
- Disclosures to customers (data controllers) when acting as processor
- Voluntary disclosures with data subject consent
- Disclosures during due diligence (e.g., corporate transactions)

This register does NOT cover:

- Internal access to data by Halogate team members (covered by access control logs)
- Anonymized or aggregated data sharing (no PII involved)

---

## 3. Disclosure Categories

### 3.1 Category Definitions

| Category                          | Description                                                                                                  | Examples                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| **Contractual Disclosures**       | Disclosures to sub-processors or partners under existing contractual arrangements (DPAs, service agreements) | Data transfer to AWS, Neon, OpenAI, Anthropic, Resend for service delivery          |
| **Regulatory Disclosures**        | Disclosures required by regulatory or supervisory authorities                                                | Response to DPA (Data Protection Authority) inquiry; mandatory breach notifications |
| **Legal Disclosures**             | Disclosures required by law or legal process                                                                 | Court orders, subpoenas, warrants, statutory reporting obligations                  |
| **Customer-Directed Disclosures** | Disclosures made at the instruction of the data controller (when Halogate acts as Processor)                 | Customer requests Halogate to share data with their auditor                         |
| **Consent-Based Disclosures**     | Voluntary disclosures based on explicit data subject consent                                                 | Data subject requests their data be shared with a third party                       |
| **Emergency Disclosures**         | Disclosures necessary to protect vital interests                                                             | Imminent threat to life or safety                                                   |

### 3.2 Authorization Requirements by Category

| Category          | Authorization Required                 | Authorized By                               |
| ----------------- | -------------------------------------- | ------------------------------------------- |
| Contractual       | DPA / service agreement in place       | CEO (at contract signing)                   |
| Regulatory        | DPO assessment + CEO approval          | CEO + DPO                                   |
| Legal             | Legal review + CEO approval            | CEO (with legal counsel if available)       |
| Customer-Directed | Verification of controller instruction | DPO                                         |
| Consent-Based     | Verified data subject consent          | DPO                                         |
| Emergency         | Immediate action; documented post-hoc  | Any team member; CEO review within 24 hours |

---

## 4. Disclosure Register Template

### 4.1 Register Fields

Each disclosure entry in the register contains:

| Field                          | Description                                                                                | Required      |
| ------------------------------ | ------------------------------------------------------------------------------------------ | ------------- |
| **Disclosure ID**              | Unique identifier (DISC-YYYY-NNN)                                                          | Yes           |
| **Date of Disclosure**         | Date the disclosure was made                                                               | Yes           |
| **Disclosure Category**        | Contractual / Regulatory / Legal / Customer-Directed / Consent-Based / Emergency           | Yes           |
| **Halogate Capacity**          | Controller or Processor                                                                    | Yes           |
| **Recipient**                  | Name and legal entity of the recipient                                                     | Yes           |
| **Recipient Type**             | Sub-processor / Supervisory Authority / Court / Customer / Data Subject's Designee / Other | Yes           |
| **Purpose of Disclosure**      | Specific reason for the disclosure                                                         | Yes           |
| **Legal Basis**                | GDPR Article 6 basis (or controller instruction if Processor)                              | Yes           |
| **Data Categories Disclosed**  | Types of personal data disclosed                                                           | Yes           |
| **Data Subject Categories**    | Whose data was disclosed                                                                   | Yes           |
| **Volume**                     | Approximate number of records/data subjects affected                                       | Yes           |
| **Authorized By**              | Name and role of person authorizing disclosure                                             | Yes           |
| **Authorization Evidence**     | Reference to authorization document (DPA, court order, consent record, etc.)               | Yes           |
| **Customer Notified**          | If acting as Processor, was the Controller notified? (Yes/No/N/A)                          | Yes           |
| **Customer Notification Date** | Date the Controller was notified                                                           | If applicable |
| **Transfer Mechanism**         | If international transfer, which mechanism (SCCs, DPF, adequacy)                           | If applicable |
| **Restrictions/Conditions**    | Any conditions or restrictions on the disclosure                                           | If applicable |
| **Return/Destruction Date**    | Date disclosed data was returned or destroyed by recipient                                 | If applicable |
| **Notes**                      | Additional relevant information                                                            | Optional      |

### 4.2 Register Entries

#### Standing Contractual Disclosures (Routine Sub-Processor Transfers)

| Disclosure ID  | Category    | Capacity  | Recipient | Purpose                                  | Legal Basis    | Data Categories                         | Volume           | Authorized By        |
| -------------- | ----------- | --------- | --------- | ---------------------------------------- | -------------- | --------------------------------------- | ---------------- | -------------------- |
| DISC-STAND-001 | Contractual | Processor | AWS       | Infrastructure hosting, compute, storage | Contract (DPA) | All customer data categories per DPA    | All records      | CEO (DPA signing)    |
| DISC-STAND-002 | Contractual | Processor | Neon      | Database storage and management          | Contract (DPA) | All structured customer data            | All records      | CEO (DPA signing)    |
| DISC-STAND-003 | Contractual | Processor | OpenAI    | AI-assisted compliance analysis          | Contract (DPA) | Sanitized text excerpts (PII minimized) | Per-request      | CEO (DPA signing)    |
| DISC-STAND-004 | Contractual | Processor | Anthropic | AI-assisted compliance analysis          | Contract (DPA) | Sanitized text excerpts (PII minimized) | Per-request      | CEO (DPA signing)    |
| DISC-STAND-005 | Contractual | Processor | Resend    | Transactional email delivery             | Contract (DPA) | Email addresses, notification content   | Per-notification | CEO (DPA signing)    |
| DISC-STAND-006 | Contractual | Processor | Replit    | Application hosting                      | Contract (ToS) | Application runtime data                | All records      | CEO (ToS acceptance) |

#### Ad-Hoc Disclosures

| Disclosure ID                            | Date | Category | Capacity | Recipient | Purpose | Legal Basis | Data Categories | Volume | Authorized By | Customer Notified |
| ---------------------------------------- | ---- | -------- | -------- | --------- | ------- | ----------- | --------------- | ------ | ------------- | ----------------- |
| _No ad-hoc disclosures recorded to date_ |      |          |          |           |         |             |                 |        |               |                   |

---

## 5. Notification Procedures to Data Controllers

### 5.1 When Halogate Acts as Processor

When Halogate receives a request to disclose customer PII (other than routine sub-processor transfers covered by the DPA), the following procedure applies:

**Step 1: Receipt and Assessment**

1. Log the disclosure request immediately
2. DPO assesses the request: Who is requesting? What is the legal basis? What data is requested?
3. Determine if the request is legally binding (see Section 7)

**Step 2: Customer (Controller) Notification**

1. **Before disclosure:** Notify the customer (Controller) of the request unless legally prohibited from doing so
2. Notification includes: requesting party, data requested, legal basis cited, Halogate's assessment
3. Allow the customer reasonable time to respond (minimum 5 business days unless urgency dictates otherwise)
4. The customer may wish to challenge the request or handle it directly

**Step 3: Customer Direction**

1. If the customer instructs Halogate to comply: proceed with disclosure and document the instruction
2. If the customer objects: Halogate will not disclose unless legally compelled to do so
3. If legally prohibited from notifying the customer (e.g., gag order): proceed per Section 7 and document the prohibition

**Step 4: Documentation**

1. Record all details in the Disclosure Register
2. Retain copies of the request, customer notification, customer response, and disclosure records
3. Note the legal basis for the disclosure and any restrictions

### 5.2 Notification Timeline

| Scenario                                      | Notification Timing                                                  |
| --------------------------------------------- | -------------------------------------------------------------------- |
| Non-urgent third-party request                | Within 2 business days of receipt                                    |
| Government/regulatory request (no gag order)  | Within 1 business day of receipt                                     |
| Court order (no gag order)                    | Within 1 business day of receipt                                     |
| Emergency disclosure (vital interests)        | As soon as practicable after disclosure, within 24 hours             |
| Gag order / legal prohibition on notification | Document the prohibition; notify customer when prohibition is lifted |

---

## 6. Authority Disclosure Request Handling

### 6.1 Procedure for Government/Regulatory Requests

When Halogate receives a request from a government authority, law enforcement, or regulatory body for access to personal data:

**Step 1: Validate the Request**

- Verify the identity of the requesting authority
- Confirm the request is from a legitimate authority with jurisdiction
- Obtain the request in writing (refuse verbal requests unless emergency)
- Identify the specific legal basis cited for the request

**Step 2: Assess the Request**

- DPO reviews the request for validity and scope
- Determine if the request is lawful and proportionate
- Assess whether the request is overly broad (request narrowing if so)
- Consult legal counsel if available (especially for complex or high-impact requests)

**Step 3: Notification**

- Notify the data controller (customer) unless legally prohibited
- For Halogate's own controller data: no external notification required (but log internally)

**Step 4: Response**

| Request Type                            | Response                                             | Timeline                        |
| --------------------------------------- | ---------------------------------------------------- | ------------------------------- |
| Voluntary request (no legal compulsion) | May decline; assess on merits; notify customer       | Respond within 10 business days |
| Subpoena / formal request               | Comply unless valid basis to object; notify customer | Per legal deadline              |
| Court order                             | Comply (unless appealed); notify customer            | Per court deadline              |
| Warrant                                 | Comply; notify customer when legally permitted       | Immediately upon service        |
| National security request               | Assess legal obligations; comply if legally required | Per legal requirements          |

**Step 5: Minimize Disclosure**

- Disclose only the minimum data necessary to satisfy the legal requirement
- Redact data not covered by the request
- Do not provide more data than specifically requested

**Step 6: Document**

- Record all details in the Disclosure Register
- Retain copies of the request, response, legal advice (if any), and disclosure evidence
- Record the legal basis for compliance or refusal

### 6.2 Transparency Reporting

**Current Status:** Halogate has received zero government data requests to date. As volume grows, Halogate intends to publish an annual transparency report summarizing:

- Number of government requests received (by type)
- Number of requests complied with
- Number of requests challenged or narrowed
- Number of data subjects affected

---

## 7. Legally Binding Disclosure Procedures

### 7.1 Assessment of Legal Obligation

When Halogate receives a disclosure request claimed to be legally binding:

1. **Verify the legal instrument:** Is it a valid court order, warrant, subpoena, or statutory requirement?
2. **Verify jurisdiction:** Does the requesting authority have jurisdiction over Halogate and/or the data?
3. **Assess scope:** Is the request specific and limited, or overly broad?
4. **Assess conflict of laws:** Does compliance conflict with GDPR or other data protection obligations?
5. **Document the assessment:** Record the analysis and conclusion

### 7.2 Conflict of Laws

If a disclosure request from a non-EU authority conflicts with GDPR:

1. Assess whether an international agreement (e.g., MLAT) provides a lawful mechanism
2. Consult with DPO and legal counsel
3. If no lawful mechanism exists, inform the requesting authority of the legal conflict
4. Halogate will not voluntarily comply with requests that violate GDPR without a valid legal basis
5. Document the conflict and resolution in the Disclosure Register

### 7.3 Challenging Requests

Halogate may challenge a disclosure request when:

- The request is overly broad or disproportionate
- The legal basis is unclear or insufficient
- Compliance would violate GDPR or other applicable laws
- The request does not relate to data Halogate holds

Challenges are documented in the Disclosure Register regardless of outcome.

---

## 8. Retention of Disclosure Records

| Record Type                   | Retention Period               | Basis                                    |
| ----------------------------- | ------------------------------ | ---------------------------------------- |
| Disclosure Register entries   | 7 years from disclosure date   | Accountability principle; audit evidence |
| Copies of disclosure requests | 7 years from disclosure date   | Legal defense; regulatory compliance     |
| Copies of disclosures made    | 7 years from disclosure date   | Accountability; audit trail              |
| Customer notification records | 7 years from notification date | Processor accountability                 |
| Legal assessments             | 7 years from assessment date   | Legal privilege; compliance evidence     |
| Transparency reports          | Indefinitely                   | Public accountability                    |

Records are stored securely with access limited to the CEO and DPO.

---

## 9. Roles and Responsibilities

| Role               | Responsibility                                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **CEO**            | Authorize non-routine disclosures; approve responses to government requests; sign off on transparency reports                                  |
| **DPO**            | Assess disclosure requests; manage customer notifications; maintain Disclosure Register; conduct legal assessments; consult with legal counsel |
| **Technical Lead** | Prepare data extracts for authorized disclosures; ensure minimization of disclosed data; implement technical safeguards                        |

---

## 10. Review and Audit

### 10.1 Review Schedule

| Activity                                | Frequency                                    | Responsible |
| --------------------------------------- | -------------------------------------------- | ----------- |
| Disclosure Register review              | Quarterly                                    | DPO         |
| Standing contractual disclosures review | Annually (aligned with sub-processor review) | DPO         |
| Procedure review                        | Annually                                     | CEO + DPO   |
| Transparency report preparation         | Annually (when applicable)                   | DPO         |

### 10.2 Audit Trail

All disclosure register entries and supporting documentation are maintained as audit evidence for:

- ISO 27701 certification audits
- SOC 2 Type II audits
- GDPR accountability compliance
- Customer audits (upon request, subject to confidentiality)

---

## 11. Related Documents

| Document                         | Reference                                   |
| -------------------------------- | ------------------------------------------- |
| Sub-Processor Management         | GOV-031                                     |
| Cross-Border Transfer Procedures | GOV-034                                     |
| Legal Basis Register             | GOV-032                                     |
| Supplier Security Requirements   | GOV-030                                     |
| Processor-Specific Controls      | GOV-036                                     |
| Incident Response Plan           | PIRP (Privacy-First Incident Response Plan) |

---

## 12. Document Control

| Version | Date           | Author  | Changes         |
| ------- | -------------- | ------- | --------------- |
| 1.0     | March 10, 2026 | CEO/DPO | Initial version |

---

## 13. Approval and Signature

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

_This document is classified as **Confidential** due to the sensitive nature of disclosure records. Individual disclosure records may be shared with affected customers (Controllers) as required by the DPA. The Disclosure Register shall be made available to supervisory authorities upon lawful request._
