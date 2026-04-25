# Contractor Security Management Policy

| Field                         | Detail                                    |
| ----------------------------- | ----------------------------------------- |
| **Document ID**               | GOV-020                                   |
| **Version**                   | 1.0                                       |
| **Classification**            | Internal                                  |
| **Effective Date**            | March 10, 2026                            |
| **Next Review Date**          | March 10, 2027                            |
| **Author**                    | CEO / Founder                             |
| **Approver**                  | CEO / Founder                             |
| **Owner**                     | CEO / Founder                             |
| **ISO 27001:2022 References** | EXT-6.11 (Contractor security management) |

---

## Table of Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Contractor Categories](#3-contractor-categories)
4. [Pre-Engagement Requirements](#4-pre-engagement-requirements)
5. [During Engagement](#5-during-engagement)
6. [Post-Engagement](#6-post-engagement)
7. [Contractor vs. Employee Security Requirements](#7-contractor-vs-employee-security-requirements)
8. [Third-Party Access Review Schedule](#8-third-party-access-review-schedule)
9. [Incident Reporting Obligations](#9-incident-reporting-obligations)
10. [Compliance and Monitoring](#10-compliance-and-monitoring)
11. [Related Documents](#11-related-documents)
12. [Document Approval](#12-document-approval)
13. [Version History](#13-version-history)

---

## 1. Purpose

This policy establishes the security requirements for all contractors, consultants, freelancers, managed service providers, and other third-party personnel engaged by Halogate It ensures that non-employee personnel who access Halogate systems or data are subject to security controls proportionate to the risk they represent.

As a small team of three (3) persons, Halogate relies on contractors for specialized skills and surge capacity. This reliance makes contractor security management a critical control. Every contractor with system access represents an extension of Halogate's attack surface, and their access must be managed with the same rigor applied to employees.

## 2. Scope

This policy applies to all non-employee personnel who:

- Access any Halogate information system, network, or application
- Process, store, or handle Halogate data or customer data
- Provide services that involve interaction with Halogate's security infrastructure
- Work on Halogate premises (if applicable) or remotely on Halogate projects

## 3. Contractor Categories

| Category                             | Description                                                                 | Examples                                                                             | Typical Access Level                                                                             |
| ------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| **Consultants**                      | Individuals or firms providing expert advice or project-based services      | Security consultants, compliance advisors, legal counsel, business strategy advisors | Varies: may include access to sensitive strategic, compliance, or security information           |
| **Freelancers**                      | Individual contractors providing specialized technical or creative services | Software developers, designers, technical writers, data analysts                     | Typically includes access to source code, development environments, and potentially staging data |
| **Managed Service Providers (MSPs)** | Organizations providing ongoing managed services                            | Cloud infrastructure management, security monitoring, IT support                     | May include privileged access to infrastructure, monitoring systems, and administrative tools    |
| **Auditors**                         | External auditors and assessors                                             | ISO 27001 auditors, SOC 2 assessors, penetration testers                             | Temporary access to compliance evidence, security configurations, and audit logs                 |

## 4. Pre-Engagement Requirements

### 4.1 Mandatory Pre-Engagement Checklist

| #    | Requirement                                                                         | Applies To                                                         | Owner         | Status       |
| ---- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------- | ------------ |
| PE-1 | Mutual NDA executed (GOV-016)                                                       | All contractors                                                    | CEO / Founder | [ ] Complete |
| PE-2 | Background screening completed at appropriate level (GOV-014)                       | Contractors with data access (Elevated) or admin access (Enhanced) | CEO / Founder | [ ] Complete |
| PE-3 | Security requirements included in engagement contract (see Section 4.2)             | All contractors                                                    | CEO / Founder | [ ] Complete |
| PE-4 | Contractor's own security practices assessed (see Section 4.3)                      | MSPs and contractors with privileged access                        | CEO / Founder | [ ] Complete |
| PE-5 | Data Processing Agreement (DPA) executed (if contractor will process personal data) | Contractors processing personal data                               | CEO / Founder | [ ] Complete |
| PE-6 | Insurance verification (professional liability, cyber liability)                    | MSPs and contractors with significant data access                  | CEO / Founder | [ ] Complete |
| PE-7 | Access requirements defined (principle of least privilege)                          | All contractors                                                    | CEO / Founder | [ ] Complete |

**Gate:** No contractor may be granted access to any Halogate system until items PE-1 and PE-3 are completed. For contractors with data access, PE-2 must also be completed.

### 4.2 Security Clauses in Engagement Contracts

All contractor engagement contracts must include the following security provisions:

1. **Acceptable Use:** Contractor agrees to use Halogate systems and data solely for the purpose of the engagement
2. **Confidentiality:** Contractor agrees to maintain the confidentiality of all information accessed during the engagement (reinforced by the NDA)
3. **Data Protection:** Contractor agrees to comply with all applicable data protection laws and Halogate's data handling policies
4. **Security Controls:** Contractor agrees to maintain security controls on their own devices and networks, including endpoint protection, disk encryption, and strong authentication
5. **Incident Reporting:** Contractor agrees to report any security incident or suspected breach immediately (see Section 9)
6. **Access Restrictions:** Contractor agrees not to share credentials, not to access systems or data beyond what is authorized, and not to subcontract work without prior written approval
7. **Audit Rights:** Halogate reserves the right to audit the contractor's compliance with security requirements
8. **Return of Information:** Contractor agrees to return or destroy all Halogate data and materials upon engagement termination
9. **Termination for Security Breach:** Halogate reserves the right to immediately terminate the engagement for any security breach

### 4.3 Security Assessment of Contractors

For managed service providers and contractors with privileged access:

| Assessment Area         | Minimum Requirement                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------- |
| Security certifications | SOC 2 Type II or ISO 27001 certification (or equivalent)                            |
| Employee screening      | Evidence of background screening for personnel who will work on Halogate engagement |
| Incident response       | Documented incident response capability                                             |
| Data protection         | GDPR compliance (if handling personal data of EU residents)                         |
| Technical controls      | Encrypted communications, MFA, endpoint protection                                  |
| Insurance               | Professional liability and cyber liability insurance                                |

For individual freelancers and consultants, a simplified self-assessment questionnaire may be used.

## 5. During Engagement

### 5.1 Access Management

| Principle                         | Implementation                                                                                                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Least Privilege**               | Contractors receive only the minimum access necessary for their specific tasks. Access is scoped to specific systems, repositories, environments, and data sets.       |
| **Time-Limited Access**           | All contractor access has an explicit expiration date aligned with the engagement end date. Access is automatically revoked on expiration unless explicitly renewed.   |
| **Separate Accounts**             | Contractors use individually assigned accounts (never shared or generic accounts). Contractor accounts are clearly identifiable as contractor accounts in IAM systems. |
| **No Production Data by Default** | Contractors use staging or anonymized data unless production access is explicitly justified and approved by the CEO / Founder.                                         |
| **No Admin Access by Default**    | Administrative or privileged access requires explicit approval and enhanced monitoring.                                                                                |

### 5.2 Monitoring

| Control                                                             | Frequency |
| ------------------------------------------------------------------- | --------- |
| Access log review for contractor accounts                           | Weekly    |
| Verification that contractor access scope remains appropriate       | Monthly   |
| Review of contractor activity in production systems (if applicable) | Weekly    |
| Verification of contractor device security posture (if using MDM)   | Monthly   |

### 5.3 Ongoing Obligations

- Contractors must complete security awareness training relevant to their role before accessing systems
- Contractors must comply with all Halogate security policies, including but not limited to the Acceptable Use Policy, Data Classification Policy, and Incident Response Plan
- Contractors must use Company-approved tools and communication channels for work-related activities
- Contractors must not store Halogate data on personal devices or unapproved cloud services
- Contractors must report any changes in their own security posture (e.g., device compromise, credential theft) immediately

### 5.4 Regular Review

Access and engagement terms are reviewed at the following intervals:

| Review Type                   | Frequency                | Owner         |
| ----------------------------- | ------------------------ | ------------- |
| Access appropriateness review | Quarterly                | CEO / Founder |
| Engagement renewal assessment | At each contract renewal | CEO / Founder |
| Security performance review   | Quarterly                | CEO / Founder |
| NDA and DPA currency check    | Annually                 | CEO / Founder |

## 6. Post-Engagement

### 6.1 Post-Engagement Checklist

| #    | Action                                                                    | Owner         | Timeline                         | Status       |
| ---- | ------------------------------------------------------------------------- | ------------- | -------------------------------- | ------------ |
| PO-1 | Revoke all system access (follows GOV-019 Immediate Actions)              | CEO / Founder | Within 4 hours of engagement end | [ ] Complete |
| PO-2 | Collect or confirm destruction of all Company assets and data             | CEO / Founder | Day of departure                 | [ ] Complete |
| PO-3 | Rotate any shared credentials or API keys the contractor had knowledge of | CEO / Founder | Within 24 hours                  | [ ] Complete |
| PO-4 | Obtain written confirmation of data deletion from contractor's systems    | CEO / Founder | Within 15 business days          | [ ] Complete |
| PO-5 | Remove contractor from communication channels and distribution lists      | CEO / Founder | Day of departure                 | [ ] Complete |
| PO-6 | Conduct post-engagement access audit                                      | CEO / Founder | Within 5 business days           | [ ] Complete |
| PO-7 | Document engagement evaluation (performance, security compliance)         | CEO / Founder | Within 10 business days          | [ ] Complete |
| PO-8 | Send NDA obligations reminder                                             | CEO / Founder | Day of departure                 | [ ] Complete |

### 6.2 Data Deletion

- Contractors must delete all Halogate data from their devices, cloud storage, and backups within five (5) business days of engagement end
- Contractors must provide a signed Certificate of Data Destruction confirming deletion
- Halogate reserves the right to verify deletion through audit or attestation

## 7. Contractor vs. Employee Security Requirements

| Security Requirement        | Employee                              | Contractor                                                                         |
| --------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------- |
| Background screening        | Required (per GOV-014)                | Required for data/admin access roles; organizational attestation accepted for MSPs |
| NDA                         | Signed as part of onboarding          | Signed before any system access                                                    |
| Security awareness training | Full program                          | Role-relevant modules                                                              |
| MFA                         | Required on all accounts              | Required on all accounts                                                           |
| Endpoint protection         | Company-managed device required       | Required on contractor device (verified)                                           |
| Disk encryption             | Enforced via MDM                      | Required and verified                                                              |
| Access duration             | Indefinite (until termination)        | Time-limited with explicit expiration                                              |
| Access scope                | Role-based (RBAC)                     | Task-based (minimum necessary)                                                     |
| Production data access      | Role-dependent                        | Restricted; requires explicit approval                                             |
| Administrative access       | Role-dependent                        | Exceptional; requires enhanced monitoring                                          |
| Monitoring intensity        | Standard                              | Enhanced for privileged access                                                     |
| Incident reporting          | Required (immediate)                  | Required (immediate)                                                               |
| Post-termination NDA        | 3 years (perpetual for trade secrets) | 3 years (perpetual for trade secrets)                                              |
| Disciplinary process        | Progressive discipline (GOV-017)      | Contract termination                                                               |
| Access review frequency     | Quarterly                             | Quarterly                                                                          |
| Security briefing           | Full onboarding (GOV-018)             | Abbreviated security briefing                                                      |

## 8. Third-Party Access Review Schedule

All third-party access is reviewed quarterly by the CEO / Founder (or designated security function as the team grows).

### 8.1 Quarterly Review Checklist

| #    | Review Item                                                                                      | Status       |
| ---- | ------------------------------------------------------------------------------------------------ | ------------ |
| QR-1 | List all active contractors and third parties with system access                                 | [ ] Complete |
| QR-2 | Verify each contractor's engagement is still active and authorized                               | [ ] Complete |
| QR-3 | Verify each contractor's access scope is still appropriate and follows least privilege           | [ ] Complete |
| QR-4 | Verify each contractor's NDA and DPA are current and valid                                       | [ ] Complete |
| QR-5 | Review access logs for any anomalous contractor activity                                         | [ ] Complete |
| QR-6 | Revoke access for any contractors whose engagement has ended or whose access is no longer needed | [ ] Complete |
| QR-7 | Update the contractor register with review results                                               | [ ] Complete |

### 8.2 Contractor Register

A register of all active contractors with system access is maintained, including:

- Contractor name and organization
- Engagement purpose and scope
- Start date and expected end date
- NDA execution date and expiration
- Background screening status
- Systems and data accessible
- Access level (standard / elevated / privileged)
- Last quarterly review date
- Responsible Halogate contact

## 9. Incident Reporting Obligations

### 9.1 Contractor Reporting Requirements

Contractors must report the following to the CEO / Founder immediately (and in no event later than four (4) hours after discovery):

- Any unauthorized access to Halogate systems or data
- Any loss, theft, or compromise of devices containing Halogate data
- Any suspected or confirmed data breach
- Any compromise of credentials used to access Halogate systems
- Any security vulnerability discovered in Halogate systems
- Any legal or regulatory action that may affect the contractor's ability to meet security obligations

### 9.2 Reporting Channel

Reports should be submitted to:

- **Primary:** CEO / Founder via the designated incident reporting channel (email or secure messaging)
- **Secondary:** If the primary contact is unavailable, via the Company's general security contact

### 9.3 Cooperation

Contractors must cooperate fully with any Halogate security incident investigation, including providing evidence, logs, and access to relevant systems.

## 10. Compliance and Monitoring

### 10.1 Non-Compliance Consequences

Non-compliance with this policy may result in:

- Immediate suspension of system access
- Formal warning issued to the contractor and/or their organization
- Immediate termination of the engagement
- Legal action for breach of contract or NDA
- Reporting to relevant authorities if criminal activity is suspected

### 10.2 Audit Rights

Halogate reserves the right to:

- Audit contractor compliance with this policy at any time during and after the engagement
- Request evidence of security controls on contractor-owned devices
- Review contractor access logs and activity records
- Require contractors to complete additional security training or assessments

---

## 11. Related Documents

| Document                                     | Reference |
| -------------------------------------------- | --------- |
| Background Screening Policy                  | GOV-014   |
| Employment Security Terms Template           | GOV-015   |
| Confidentiality & NDA Agreement              | GOV-016   |
| Disciplinary Process for Security Violations | GOV-017   |
| Security Onboarding Checklist & Process      | GOV-018   |
| Security Exit/Offboarding Process            | GOV-019   |
| Insider Threat Program                       | GOV-021   |

---

## 12. Document Approval

| Role         | Name          | Signature         | Date           |
| ------------ | ------------- | ----------------- | -------------- |
| **Author**   | CEO / Founder | Geoffrey Madu Jr. | March 10, 2026 |
| **Approver** | CEO / Founder | Geoffrey Madu Jr. | March 10, 2026 |

By signing above, the approver confirms that this policy has been reviewed and is approved for implementation across all Halogate contractor engagements.

---

## 13. Version History

| Version | Date           | Author        | Changes                 |
| ------- | -------------- | ------------- | ----------------------- |
| 1.0     | March 10, 2026 | CEO / Founder | Initial policy creation |
