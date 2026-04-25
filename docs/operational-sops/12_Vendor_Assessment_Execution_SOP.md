# Vendor Assessment Execution SOP

**Document ID:** VENDOR-SOP-012
**Version:** 1.0
**Last Updated:** February 22, 2026
**Owner:** CEO / DPO (Geoffrey Madu Jr.)
**Review Frequency:** Annually
**SOC 2 Criteria:** CC9.2 (Risk Assessment and Management)
**ISO 27001 Reference:** A.5.19-A.5.23 (Supplier relationships)
**ISO 27701 Reference:** Clause 6.12 (Supplier relationships), A.8.5.7 (Sub-contracted PII processing)
**Operationalizes:** Vendor Management Policy (POL-006)

---

## 1. Purpose

This Standard Operating Procedure operationalizes Halogate's Vendor Management Policy (POL-006) by defining the step-by-step procedures for assessing, onboarding, monitoring, and offboarding third-party vendors. It ensures that all vendors meet Halogate's security, privacy, and compliance standards before being granted access to systems or data.

---

## 2. Scope

This SOP applies to all third-party vendors, service providers, sub-processors, and contractors that:

- Access Halogate infrastructure or customer environments
- Process, store, or transmit personally identifiable information (PII)
- Provide critical business services or infrastructure components
- Integrate with the Halogate privacy compliance platform
- Provide services to Halogate's Web3/blockchain customers on Halogate's behalf

---

## 3. Roles and Responsibilities

| Role                           | Person                  | Responsibilities                                                                          |
| ------------------------------ | ----------------------- | ----------------------------------------------------------------------------------------- |
| DPO / Assessment Lead          | Geoffrey Madu Jr. (CEO) | Conducts assessments, reviews DPAs, approves Critical/High vendors                        |
| CTO / Technical Reviewer       | CTO                     | Evaluates technical security controls, reviews architecture, approves High/Medium vendors |
| Engineer / Implementation Lead | Engineer                | Validates integrations, tests access controls, approves Medium/Low vendors                |

---

## 4. Vendor Risk Tier Classification

### 4.1 Risk Tier Definitions

| Tier         | Definition                                                                           | Examples                                                                       | Assessment Rigor                              |
| ------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | --------------------------------------------- |
| **Critical** | Processes PII on behalf of Halogate or customers; provides core infrastructure       | Cloud hosting (Replit), database (Neon), AI processing (OpenAI/Anthropic)      | Full security + privacy assessment            |
| **High**     | Has access to internal systems or sensitive business data; business-critical service | Email delivery (Resend), authentication providers, monitoring tools            | Security questionnaire + documentation review |
| **Medium**   | Provides business services with limited/no data access; not directly customer-facing | Analytics tools, development tools, project management, payment processing     | Basic security review + terms review          |
| **Low**      | No access to data or systems; commodity services easily replaced                     | Office supplies, general SaaS subscriptions, marketing tools (no data sharing) | Terms and privacy policy review only          |

### 4.2 Risk Tier Determination Matrix

| Factor                                       | Weight | Critical                | High             | Medium        | Low  |
| -------------------------------------------- | ------ | ----------------------- | ---------------- | ------------- | ---- |
| Processes customer PII                       | 30%    | Yes                     | No               | No            | No   |
| Access to production systems                 | 25%    | Yes                     | Yes              | No            | No   |
| Business continuity impact if unavailable    | 20%    | >24hr outage = critical | Degraded service | Inconvenience | None |
| Regulatory implications (GDPR sub-processor) | 15%    | Sub-processor           | Potential        | Minimal       | None |
| Data residency requirements                  | 10%    | Cross-border transfers  | Regional         | N/A           | N/A  |

**Risk Score Calculation:**

- Each factor scored 1-5 based on tier alignment
- Weighted score = Factor Score x Weight
- Total Score: 4.0-5.0 = Critical | 3.0-3.9 = High | 2.0-2.9 = Medium | 1.0-1.9 = Low

---

## 5. New Vendor Assessment Process

### 5.1 Process Overview

```
Business Need Identified
    ↓
Vendor Shortlist Created
    ↓
Risk Tier Determined (Section 4)
    ↓
Due Diligence Initiated (Section 5.2)
    ↓
Security Assessment (Section 5.3)
    ↓
Privacy Assessment (Section 5.4)
    ↓
Risk Scoring (Section 5.5)
    ↓
Approval Authority Review (Section 5.6)
    ↓
Contract Execution (Section 6)
    ↓
Onboarding & Integration (Section 6.5)
    ↓
Ongoing Monitoring (Section 7)
```

### 5.2 Initial Due Diligence

**Step 1:** Identify business need and document justification

- What service/capability is required?
- Are there existing vendors that could fulfill this need?
- What data will the vendor access or process?

**Step 2:** Research vendor background

- Company registration and legal standing
- Financial stability indicators (funding, revenue, years in operation)
- Industry reputation and references
- History of security incidents or breaches
- Regulatory actions or sanctions

**Step 3:** Send Initial Due Diligence Questionnaire

- Issue the Vendor Assessment Questionnaire (Section 8)
- Set response deadline: 10 business days for Critical/High, 15 business days for Medium/Low
- Track response in the Halogate platform vendor management module

### 5.3 Security Assessment

**For Critical Vendors:**

1. Request and review SOC 2 Type II report (or SOC 2 Type I if Type II unavailable)
2. Request ISO 27001 certificate (if applicable)
3. Review most recent penetration test results (must be within 12 months)
4. Evaluate vulnerability management program documentation
5. Review encryption standards (at rest and in transit)
6. Assess access control architecture
7. Review incident response plan and recent incident history
8. Evaluate business continuity and disaster recovery plans

**For High Vendors:**

1. Request SOC 2 Type II report or equivalent certification
2. Review security questionnaire responses in detail
3. Evaluate encryption and access control practices
4. Review incident response capabilities
5. Assess sub-processor management (if applicable)

**For Medium Vendors:**

1. Review security questionnaire responses
2. Verify TLS 1.2+ for data in transit
3. Confirm basic access control practices
4. Review privacy policy and terms of service

**For Low Vendors:**

1. Review terms of service and privacy policy
2. Confirm no data sharing or processing requirements

### 5.4 Privacy Assessment

**For vendors processing PII (Critical and High tiers):**

1. **DPA Review**
   - [ ] DPA includes GDPR Article 28 required clauses
   - [ ] Data processing purposes clearly defined and limited
   - [ ] Technical and organizational measures documented
   - [ ] Sub-processor disclosure and notification requirements
   - [ ] Data deletion/return upon termination
   - [ ] Audit cooperation provisions
   - [ ] Breach notification timeline (must be ≤48 hours to Halogate)
   - [ ] Cross-border transfer mechanisms (SCCs, adequacy decisions)

2. **Sub-Processor List Review**
   - [ ] Complete list of sub-processors provided
   - [ ] Data processed by each sub-processor identified
   - [ ] Geographic location of processing documented
   - [ ] Sub-processor change notification mechanism defined
   - [ ] Customer objection right preserved

3. **Data Flow Mapping**
   - [ ] Data types processed identified (PII categories)
   - [ ] Data flow diagram reviewed (ingress, processing, storage, egress)
   - [ ] Data residency confirmed (geographic locations)
   - [ ] Data retention periods aligned with Halogate requirements
   - [ ] Data minimization practices verified
   - [ ] Encryption applied at all stages

### 5.5 Risk Scoring Methodology

| Assessment Area         | Weight | Score Range | Criteria                                                                       |
| ----------------------- | ------ | ----------- | ------------------------------------------------------------------------------ |
| Security Certifications | 20%    | 0-5         | 5=SOC2+ISO27001, 4=SOC2 only, 3=Equivalent, 2=Self-attested, 1=Partial, 0=None |
| Technical Controls      | 20%    | 0-5         | Based on encryption, access control, monitoring, vulnerability management      |
| Privacy Practices       | 20%    | 0-5         | DPA quality, data minimization, retention, rights fulfillment                  |
| Incident Response       | 15%    | 0-5         | Plan maturity, notification timeline, testing frequency                        |
| Business Continuity     | 10%    | 0-5         | DR plan, RTO/RPO, backup procedures, geographic redundancy                     |
| Financial Stability     | 5%     | 0-5         | Years in operation, funding, revenue indicators                                |
| References & Reputation | 10%    | 0-5         | Customer references, industry reputation, breach history                       |

**Overall Risk Rating:**

- **4.0-5.0 (Low Risk):** Vendor meets or exceeds all requirements
- **3.0-3.9 (Moderate Risk):** Vendor meets most requirements; document accepted risks
- **2.0-2.9 (High Risk):** Significant gaps; require remediation plan before approval
- **0.0-1.9 (Unacceptable Risk):** Vendor does not meet minimum requirements; do not engage

### 5.6 Approval Authority

| Vendor Tier | Minimum Risk Rating | Approval Authority          | Escalation                                     |
| ----------- | ------------------- | --------------------------- | ---------------------------------------------- |
| Critical    | 3.5 (Low-Moderate)  | CEO/DPO (Geoffrey Madu Jr.) | Board advisor consultation for ratings 3.0-3.4 |
| High        | 3.0 (Moderate)      | CEO/DPO or CTO              | CEO/DPO for ratings 2.5-2.9                    |
| Medium      | 2.5 (Moderate-High) | CTO or Engineer             | CTO for ratings 2.0-2.4                        |
| Low         | 2.0 (High)          | Any team member             | CTO for ratings below 2.0                      |

**Conditional Approval:**

- Vendors scoring below minimum thresholds may receive conditional approval with:
  - Documented risk acceptance signed by CEO/DPO
  - Remediation plan with specific milestones and deadlines
  - Enhanced monitoring requirements
  - Maximum conditional approval period: 90 days

---

## 6. Contract Requirements by Tier

### 6.1 Contractual Requirements Matrix

| Requirement                            | Critical                     | High                     | Medium             | Low          |
| -------------------------------------- | ---------------------------- | ------------------------ | ------------------ | ------------ |
| Data Processing Agreement (DPA)        | Required                     | Required (if PII)        | If data processing | Not required |
| Service Level Agreement (SLA)          | Required (99.9%+ uptime)     | Required (99.5%+ uptime) | Preferred          | Not required |
| Right to Audit                         | Required (annual)            | Required (upon request)  | Preferred          | Not required |
| Breach Notification Timeline           | ≤24 hours                    | ≤48 hours                | ≤72 hours          | N/A          |
| Sub-Processor Restrictions             | Prior written approval       | 30-day advance notice    | Notification only  | N/A          |
| Data Residency Requirements            | Specified regions only       | Documented locations     | Documented         | N/A          |
| Confidentiality / NDA                  | Required                     | Required                 | Required           | Preferred    |
| Cyber Insurance                        | Required ($5M+)              | Required ($1M+)          | Preferred          | Not required |
| Data Return/Destruction on Termination | Required + Certificate       | Required                 | Required           | N/A          |
| Security Incident Cooperation          | Required (dedicated contact) | Required                 | Best effort        | N/A          |
| Background Checks (personnel)          | Required                     | Preferred                | N/A                | N/A          |
| Indemnification                        | Required                     | Required                 | Preferred          | N/A          |

### 6.2 DPA Required Clauses (Critical/High Vendors)

1. Purpose limitation and processing instructions
2. Confidentiality obligations for personnel
3. Technical and organizational security measures (Annex)
4. Sub-processor management and notification
5. Data subject rights assistance
6. Deletion or return of data upon termination
7. Audit and inspection rights
8. Breach notification obligations and timelines
9. Cross-border transfer mechanisms (SCCs where applicable)
10. Liability and indemnification

### 6.3 SLA Requirements (Critical Vendors)

| Metric                    | Target        | Measurement           | Remediation           |
| ------------------------- | ------------- | --------------------- | --------------------- |
| Service Availability      | 99.9% monthly | Monitoring dashboards | Service credits       |
| Incident Response Time    | ≤1 hour (P1)  | Ticket timestamps     | Escalation procedures |
| Data Recovery (RPO)       | ≤1 hour       | Backup verification   | DR plan activation    |
| Service Restoration (RTO) | ≤4 hours      | Incident records      | Failover procedures   |

### 6.4 Contract Review Procedure

1. CTO or Engineer drafts vendor requirements document
2. CEO/DPO reviews contract terms against requirements matrix
3. Negotiate any missing or insufficient clauses
4. Execute contract with appropriate signatures
5. Upload executed contract to Halogate platform document management
6. Set contract renewal/review reminders

### 6.5 Vendor Onboarding

1. Create vendor profile in Halogate platform vendor management module
2. Configure access permissions per principle of least privilege
3. Issue credentials using Halogate access control procedures
4. Document all access points and integration details
5. Verify data flow matches approved data flow diagram
6. Conduct initial monitoring baseline establishment
7. Add vendor to ongoing monitoring schedule

---

## 7. Ongoing Monitoring

### 7.1 Annual Reassessment Schedule

| Vendor Tier | Reassessment Frequency            | Reassessment Scope                                   | Owner           |
| ----------- | --------------------------------- | ---------------------------------------------------- | --------------- |
| Critical    | Annually (by anniversary date)    | Full reassessment (repeat Sections 5.3-5.5)          | CEO/DPO         |
| High        | Annually                          | Security questionnaire update + documentation review | CTO             |
| Medium      | Every 2 years                     | Basic review + terms/policy check                    | Engineer        |
| Low         | As needed (upon contract renewal) | Terms review                                         | Any team member |

### 7.2 Continuous Monitoring Indicators

| Indicator                                            | Source                                | Frequency      | Action Trigger                                             |
| ---------------------------------------------------- | ------------------------------------- | -------------- | ---------------------------------------------------------- |
| Security ratings (e.g., SecurityScorecard, BitSight) | External rating service               | Monthly review | Score drops below B rating                                 |
| Breach notifications (public)                        | News monitoring, vendor notifications | Continuous     | Any vendor breach involving similar data types             |
| Financial health indicators                          | Public filings, news                  | Quarterly      | Significant negative change (layoffs >30%, funding issues) |
| Service uptime/performance                           | SLA monitoring dashboards             | Continuous     | SLA breach (availability <99.5% for Critical)              |
| Certificate/compliance expiration                    | Halogate platform alerts              | Monthly        | Certificate expiring within 90 days                        |
| Sub-processor changes                                | Vendor notifications                  | As received    | New sub-processor added                                    |
| Regulatory actions                                   | Regulatory body publications          | Quarterly      | Any enforcement action against vendor                      |

### 7.3 Event-Triggered Reassessment

Immediate reassessment is required when any of the following events occur:

| Trigger Event                                | Reassessment Scope                          | Timeline                       | Authority |
| -------------------------------------------- | ------------------------------------------- | ------------------------------ | --------- |
| Vendor data breach (confirmed)               | Full security + privacy reassessment        | Initiate within 24 hours       | CEO/DPO   |
| Vendor acquisition or merger                 | Full reassessment including new entity      | Within 30 days of announcement | CEO/DPO   |
| Material service change                      | Scope-specific assessment                   | Within 15 business days        | CTO       |
| Vendor adds new sub-processor                | Sub-processor assessment + data flow review | Within 15 business days        | CEO/DPO   |
| Vendor loses security certification          | Full security reassessment                  | Within 10 business days        | CTO       |
| Regulatory enforcement action against vendor | Full compliance reassessment                | Within 10 business days        | CEO/DPO   |
| Significant service outage (>4 hours)        | Business continuity assessment              | Within 5 business days         | CTO       |
| Halogate expands data shared with vendor     | Privacy impact + data flow assessment       | Before expansion               | CEO/DPO   |

---

## 8. Vendor Assessment Questionnaire Template

### Section A: Company Information (Questions 1-6)

1. Legal entity name, registration number, and jurisdiction of incorporation
2. Primary contact for security/privacy inquiries (name, title, email, phone)
3. Number of employees and contractors with access to client data
4. Company history (years in operation, major ownership changes in last 3 years)
5. Current customer count and industry verticals served
6. Annual revenue range and funding status (if privately held)

### Section B: Security Governance (Questions 7-14)

7. Do you maintain a formal Information Security Management System (ISMS)? Describe.
8. List all current security certifications and their validity dates (SOC 2, ISO 27001, PCI DSS, etc.)
9. Provide your most recent SOC 2 Type II report or equivalent audit report.
10. Do you have a dedicated security team? Provide team size and reporting structure.
11. How frequently do you conduct internal security audits?
12. Do you maintain a risk register? How frequently is it reviewed?
13. Describe your security policy review and update cycle.
14. Do you carry cyber liability insurance? Provide coverage amount.

### Section C: Access Control (Questions 15-21)

15. Describe your access control model (RBAC, ABAC, etc.)
16. Do you enforce multi-factor authentication (MFA) for all administrative access?
17. How do you manage privileged access accounts?
18. Describe your employee onboarding and offboarding access procedures.
19. How frequently do you conduct access reviews?
20. Do you implement the principle of least privilege? Describe enforcement.
21. Describe your remote access security controls.

### Section D: Data Protection (Questions 22-30)

22. What encryption standards do you use for data at rest? (Algorithm, key length)
23. What encryption standards do you use for data in transit? (TLS version, cipher suites)
24. Describe your encryption key management practices.
25. Where is customer data stored geographically? List all locations.
26. Do you support data residency requirements? Which regions?
27. Describe your data backup procedures (frequency, retention, encryption, testing).
28. How do you ensure data segregation in multi-tenant environments?
29. Describe your data retention and disposal procedures.
30. Do you support crypto-shredding or equivalent data destruction methods?

### Section E: Privacy Practices (Questions 31-38)

31. Do you have a designated Data Protection Officer (DPO)? Provide contact information.
32. Describe how you process personal data and the legal bases relied upon.
33. Provide your current sub-processor list with data processed and locations.
34. How do you notify customers of sub-processor changes? What is the notice period?
35. Describe your process for handling Data Subject Access Requests (DSARs).
36. Do you conduct Data Protection Impact Assessments (DPIAs)? Under what circumstances?
37. How do you ensure data minimization in your processing activities?
38. Describe your cross-border data transfer mechanisms (SCCs, BCRs, adequacy decisions).

### Section F: Incident Response (Questions 39-43)

39. Do you have a documented Incident Response Plan? When was it last tested?
40. What is your breach notification timeline to affected customers?
41. Describe your incident classification and escalation procedures.
42. How do you preserve forensic evidence during an incident?
43. Provide a summary of any security incidents in the past 24 months affecting customer data.

### Section G: Business Continuity (Questions 44-48)

44. Do you have a documented Business Continuity Plan (BCP)? When was it last tested?
45. What is your Recovery Time Objective (RTO) and Recovery Point Objective (RPO)?
46. Describe your disaster recovery infrastructure (failover, geographic redundancy).
47. How do you ensure service availability during provider outages?
48. Have you experienced any significant service outages in the past 12 months? Describe.

### Section H: Vulnerability Management (Questions 49-53)

49. Describe your vulnerability scanning program (tools, frequency, scope).
50. How frequently do you conduct penetration testing? Provide most recent report date.
51. Describe your patch management process and SLA for critical vulnerabilities.
52. Do you have a responsible disclosure / bug bounty program?
53. How do you manage third-party library and dependency vulnerabilities?

### Section I: Compliance & Legal (Questions 54-58)

54. List all regulatory frameworks you comply with (GDPR, CCPA, SOX, HIPAA, etc.)
55. Have you been subject to any regulatory enforcement actions? Describe.
56. Are you willing to execute a Data Processing Agreement (DPA)?
57. Do you agree to audit rights for your customers? Describe any limitations.
58. Describe any pending litigation related to data protection or security.

---

## 9. Due Diligence Checklists

### 9.1 Critical Vendor Due Diligence Checklist

- [ ] Vendor Assessment Questionnaire completed (all sections)
- [ ] SOC 2 Type II report reviewed (or Type I with remediation plan for Type II)
- [ ] ISO 27001 certificate verified (if claimed)
- [ ] Penetration test report reviewed (within last 12 months)
- [ ] DPA negotiated and executed with all required clauses (Section 6.2)
- [ ] Sub-processor list reviewed and approved
- [ ] Data flow diagram reviewed and approved
- [ ] Data residency requirements confirmed
- [ ] SLA negotiated meeting Critical tier requirements
- [ ] Cyber insurance certificate verified ($5M+ coverage)
- [ ] Financial stability assessment completed
- [ ] References checked (minimum 2 similar-industry customers)
- [ ] Background check policy for personnel with data access confirmed
- [ ] Incident response plan reviewed
- [ ] Business continuity / DR plan reviewed
- [ ] Risk score calculated (minimum 3.5 required)
- [ ] CEO/DPO approval obtained
- [ ] Contract executed and filed in platform
- [ ] Vendor added to risk register

### 9.2 High Vendor Due Diligence Checklist

- [ ] Vendor Assessment Questionnaire completed (Sections A-F, H-I required; G recommended)
- [ ] SOC 2 report reviewed (Type I acceptable) OR equivalent security documentation
- [ ] DPA executed (if vendor processes PII)
- [ ] Sub-processor list reviewed (if applicable)
- [ ] Data flow documentation reviewed
- [ ] SLA negotiated meeting High tier requirements
- [ ] Cyber insurance verified ($1M+ coverage)
- [ ] Incident response capabilities confirmed
- [ ] Risk score calculated (minimum 3.0 required)
- [ ] CEO/DPO or CTO approval obtained
- [ ] Contract executed and filed in platform
- [ ] Vendor added to risk register

### 9.3 Medium Vendor Due Diligence Checklist

- [ ] Vendor Assessment Questionnaire completed (Sections A-D, I required)
- [ ] Privacy policy and terms of service reviewed
- [ ] TLS 1.2+ encryption confirmed
- [ ] Basic access control practices verified
- [ ] Data handling practices reviewed
- [ ] Risk score calculated (minimum 2.5 required)
- [ ] CTO or Engineer approval obtained
- [ ] Contract or agreement executed and filed

### 9.4 Low Vendor Due Diligence Checklist

- [ ] Terms of service reviewed
- [ ] Privacy policy reviewed (confirm no unexpected data sharing)
- [ ] Confirm vendor does not require access to Halogate data or systems
- [ ] Any team member approval documented
- [ ] Agreement accepted and documented

---

## 10. Vendor Offboarding

### 10.1 Offboarding Trigger Events

- Contract expiration or non-renewal
- Vendor replacement decision
- Vendor fails reassessment with no remediation path
- Security incident requiring vendor termination
- Business relationship end

### 10.2 Offboarding Procedure

**Step 1: Access Revocation (Day 1)**

- [ ] Revoke all vendor access credentials immediately
- [ ] Remove vendor IP addresses from allowlists
- [ ] Disable API keys and integrations
- [ ] Remove vendor personnel from communication channels
- [ ] Update firewall and access control rules
- [ ] Confirm revocation with vendor in writing

**Step 2: Data Return/Destruction (Days 1-30)**

- [ ] Issue formal data return or destruction request per DPA terms
- [ ] Specify data destruction method required (crypto-shredding preferred)
- [ ] Specify deadline for completion (maximum 30 days per DPA)
- [ ] Request written confirmation of data destruction/return
- [ ] Verify data return completeness (if data returned)
- [ ] Verify data destruction completeness (if data destroyed)

**Step 3: Certificate of Destruction (Days 15-45)**

- [ ] Request Certificate of Destruction from vendor
- [ ] Certificate must include:
  - Data types destroyed
  - Destruction method used
  - Date of destruction
  - Confirmation that no copies retained
  - Authorized signatory
- [ ] CEO/DPO reviews and files Certificate of Destruction

**Step 4: Documentation and Close-Out (Days 30-60)**

- [ ] Update vendor register to reflect terminated status
- [ ] Update sub-processor list (if vendor was a sub-processor)
- [ ] Notify affected customers of sub-processor removal (if applicable)
- [ ] Archive all vendor documentation (assessments, contracts, correspondence)
- [ ] Document lessons learned
- [ ] Remove vendor from monitoring schedule
- [ ] Conduct final access audit to confirm complete revocation

---

## 11. Sub-Processor Management

### 11.1 Halogate's Current Sub-Processors

| Sub-Processor         | Service                           | Data Processed                             | Location | Last Assessment | Next Assessment |
| --------------------- | --------------------------------- | ------------------------------------------ | -------- | --------------- | --------------- |
| Replit                | Application hosting               | Customer data (encrypted)                  | USA      | February 2026   | February 2027   |
| Neon                  | Database hosting (PostgreSQL)     | Customer data (encrypted)                  | USA      | February 2026   | February 2027   |
| OpenAI                | AI features (template generation) | Template prompts (no PII training per DPA) | USA      | February 2026   | February 2027   |
| Anthropic             | AI features (compliance analysis) | Template prompts (no PII training per DPA) | USA      | February 2026   | February 2027   |
| Resend                | Email delivery                    | Email addresses, notification content      | USA      | February 2026   | February 2027   |
| Replit Object Storage | File storage                      | Uploaded documents (encrypted)             | USA      | February 2026   | February 2027   |

### 11.2 Customer Notification Requirements

| Event                           | Notice Period          | Method                                   | Customer Action            |
| ------------------------------- | ---------------------- | ---------------------------------------- | -------------------------- |
| New sub-processor added         | 30 days advance notice | Email notification + Trust Center update | May object within 15 days  |
| Sub-processor removed           | Prompt notification    | Email notification + Trust Center update | Informational only         |
| Sub-processor material change   | 30 days advance notice | Email notification                       | May object within 15 days  |
| Sub-processor security incident | As soon as practicable | Direct notification per DPA              | Per incident response plan |

### 11.3 Customer Objection Mechanism

1. Customer submits written objection within 15 days of notification
2. CEO/DPO reviews objection and schedules discussion within 5 business days
3. Halogate attempts to resolve concerns through:
   - Alternative sub-processor selection
   - Additional contractual safeguards
   - Technical controls to address specific concerns
4. If concerns cannot be resolved:
   - Customer may terminate affected services per DPA terms
   - No penalty for termination based on legitimate sub-processor objection
5. Document objection, resolution attempts, and outcome in vendor management module

### 11.4 Transfer Impact Assessment

Before engaging a new sub-processor that involves cross-border data transfers:

1. **Identify transfer mechanism:** SCCs, adequacy decision, or other GDPR Chapter V mechanism
2. **Assess destination country:** Data protection laws, government surveillance practices, rule of law
3. **Evaluate supplementary measures:** Additional technical (encryption), contractual, or organizational measures
4. **Document assessment:** Record findings in Transfer Impact Assessment template
5. **CEO/DPO approval:** Required before proceeding with cross-border sub-processor engagement
6. **Customer notification:** Include transfer details in sub-processor change notification

---

## 12. Metrics and Reporting

### 12.1 Key Performance Indicators

| Metric                                                | Target                                                        | Measurement Frequency | Owner   |
| ----------------------------------------------------- | ------------------------------------------------------------- | --------------------- | ------- |
| Vendor assessment completion rate                     | 100% of new vendors assessed before engagement                | Per vendor onboarding | CEO/DPO |
| Average assessment completion time                    | Critical: ≤20 business days; High: ≤15 days; Medium: ≤10 days | Per assessment        | CTO     |
| Critical vendor coverage (assessments current)        | 100%                                                          | Monthly review        | CEO/DPO |
| High vendor coverage (assessments current)            | 100%                                                          | Quarterly review      | CTO     |
| Overdue reassessments                                 | 0                                                             | Monthly review        | CEO/DPO |
| Vendor risk ratings improved or maintained            | ≥90% of vendors                                               | Annual review         | CEO/DPO |
| Average risk score across Critical vendors            | ≥4.0                                                          | Annual review         | CEO/DPO |
| DPA execution rate (for PII-processing vendors)       | 100%                                                          | Per vendor onboarding | CEO/DPO |
| Certificate of Destruction receipt rate (offboarding) | 100% within 45 days                                           | Per offboarding       | CEO/DPO |
| Sub-processor notification compliance                 | 100% within required timeline                                 | Per change            | CEO/DPO |

### 12.2 Quarterly Vendor Report

Each quarter, the CEO/DPO produces a vendor management summary including:

1. Total active vendors by tier
2. New vendors assessed in the period
3. Reassessments completed vs. due
4. Risk rating changes (improvements and deteriorations)
5. Vendor incidents or concerns noted
6. Sub-processor changes and customer notifications issued
7. Offboarded vendors and destruction confirmations received
8. Overdue items requiring attention

---

## 13. Integration with Halogate Platform

### 13.1 Vendor Management Module

All vendor assessments and lifecycle activities are tracked in the Halogate platform:

- **Vendor Registry:** Centralized inventory of all vendors with tier, status, and key dates
- **Assessment Tracking:** Questionnaire responses, scores, approval status, and next review dates
- **Document Repository:** Contracts, DPAs, SOC 2 reports, certificates stored securely
- **Reminder System:** Automated alerts for upcoming reassessments, contract renewals, certificate expirations

### 13.2 Risk Register Integration

- Each Critical and High vendor is listed as a risk item in the Halogate risk register
- Risk scores from vendor assessments feed into the overall organizational risk profile
- Event-triggered reassessments generate risk register updates automatically
- Vendor-related risks are included in quarterly risk review reporting

### 13.3 Audit Trail

- All vendor assessment activities are logged with timestamps and user attribution
- Assessment approvals, rejections, and conditional approvals recorded
- Document uploads and changes tracked
- Sub-processor change notifications and customer responses logged
- Offboarding actions and destruction confirmations recorded

---

## 14. Exceptions

Vendor assessment exceptions require:

1. Written justification documenting business need and risk acceptance rationale
2. Compensating controls identified and documented
3. CEO/DPO approval (for all tiers)
4. Maximum exception period: 90 days
5. Review and renewal required if exception extends beyond initial period
6. Exception logged in vendor management module and risk register

---

## 15. Related Documents

| Document                        | ID               | Relationship                           |
| ------------------------------- | ---------------- | -------------------------------------- |
| Vendor Management Policy        | POL-006          | Parent policy                          |
| Information Security Policy     | POL-001          | Security requirements                  |
| Access Control Policy           | POL-003          | Access provisioning/deprovisioning     |
| Data Protection Policy          | POL-004          | Data handling requirements             |
| Incident Response Policy        | POL-005          | Vendor incident handling               |
| Security Awareness Training SOP | SECURITY-SOP-006 | Vendor personnel training expectations |
| Incident Response Execution SOP | INCIDENT-SOP-013 | Vendor incident response coordination  |

---

## Document Control

| Version | Date              | Author            | Changes         |
| ------- | ----------------- | ----------------- | --------------- |
| 1.0     | February 22, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review:** February 2027
**Document Classification:** Internal - Confidential
