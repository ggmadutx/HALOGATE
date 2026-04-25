# Data Protection Policy

**Document ID:** POL-004  
**Version:** 1.0  
**Effective Date:** January 10, 2026  
**Owner:** Founder/CEO  
**Classification:** Internal  
**Review Cycle:** Annual

---

## 1. Purpose

This policy establishes requirements for protecting personal data and sensitive information processed by Halogate, ensuring compliance with applicable privacy regulations and customer expectations.

## 2. Scope

This policy applies to:

- All personal data processed by Halogate
- Customer data stored in the platform
- Employee and contractor personal data
- Data processed by third-party service providers

## 3. Data Protection Principles

Halogate adheres to privacy principles aligned with GDPR and global standards:

| Principle                       | Application                            |
| ------------------------------- | -------------------------------------- |
| **Lawfulness**                  | Process data with valid legal basis    |
| **Purpose Limitation**          | Use data only for specified purposes   |
| **Data Minimization**           | Collect only necessary data            |
| **Accuracy**                    | Keep data accurate and current         |
| **Storage Limitation**          | Retain data only as long as needed     |
| **Integrity & Confidentiality** | Protect data with appropriate security |
| **Accountability**              | Demonstrate compliance                 |

## 4. Data Classification

### 4.1 Classification Levels

| Level            | Description                  | Examples                         | Handling Requirements                           |
| ---------------- | ---------------------------- | -------------------------------- | ----------------------------------------------- |
| **Public**       | Approved for public release  | Marketing materials, public docs | No restrictions                                 |
| **Internal**     | General business information | Internal processes, policies     | Access control                                  |
| **Confidential** | Sensitive business data      | Financial data, contracts        | Encryption, need-to-know                        |
| **Restricted**   | Highly sensitive/regulated   | Customer PII, credentials        | Strong encryption, strict access, audit logging |

### 4.2 Default Classification

- Customer data defaults to **Restricted**
- Internal documents default to **Internal**
- When uncertain, classify higher

## 5. Data Processing

### 5.1 Customer Data

- Halogate acts as **Data Processor** on behalf of customers
- Processing governed by Data Processing Agreements
- No secondary use without authorization
- Customers retain ownership of their data

### 5.2 Legal Basis for Processing

| Data Category          | Legal Basis           | Purpose                  |
| ---------------------- | --------------------- | ------------------------ |
| Customer platform data | Contractual necessity | Service delivery         |
| Account information    | Contractual necessity | Account management       |
| Usage analytics        | Legitimate interest   | Service improvement      |
| Marketing contacts     | Consent               | Marketing communications |

## 6. Data Security

### 6.1 Encryption

| Data State  | Encryption Standard             |
| ----------- | ------------------------------- |
| In Transit  | TLS 1.2 or higher               |
| At Rest     | AES-256                         |
| Backups     | AES-256, separate keys          |
| BYOK Option | Customer-managed keys available |

### 6.2 Access Controls

- Role-based access to customer data
- All access logged with timestamp and user
- Access reviews conducted quarterly
- Privileged access requires MFA

### 6.3 Data Isolation

- Customer data is logically separated (multi-tenant)
- Database queries scoped to tenant context
- Cross-tenant access blocked at application layer

## 7. Data Subject Rights

Halogate supports customer compliance with data subject rights:

| Right         | Support Provided              |
| ------------- | ----------------------------- |
| Access        | Data export functionality     |
| Rectification | Customer-managed data editing |
| Erasure       | Crypto-shredding capability   |
| Portability   | Standard format exports       |
| Restriction   | Processing controls           |

## 8. Data Retention

### 8.1 Retention Periods

| Data Category         | Retention Period                  | Deletion Method      |
| --------------------- | --------------------------------- | -------------------- |
| Active customer data  | Duration of contract              | N/A                  |
| Post-termination data | 7 business days after termination | Secure deletion      |
| Backups               | 90 days rolling                   | Automatic expiration |
| Audit logs            | 2 years                           | Secure archival      |
| Financial records     | 7 years                           | Secure archival      |

### 8.2 Data Deletion

- Customer data deleted within 7 business days of contract end
- Crypto-shredding available for immediate deletion
- Deletion confirmed and documented

## 9. Data Breach Response

In the event of a personal data breach:

1. **Detection:** Immediate investigation upon discovery
2. **Assessment:** Evaluate scope and impact within 24 hours
3. **Notification:** Notify affected customers within 72 hours
4. **Regulatory:** Support customer regulatory notifications
5. **Remediation:** Implement corrective measures
6. **Documentation:** Document incident and response

## 10. Third-Party Processing

### 10.1 Subprocessor Management

- Subprocessors vetted for security and privacy
- DPAs in place with all subprocessors
- Subprocessor list maintained and disclosed
- Customers notified of subprocessor changes

### 10.2 Current Subprocessors

Maintained at: https://halogate.io/trust-center/subprocessors

## 11. International Transfers

- Standard Contractual Clauses for EU data transfers
- Transfer Impact Assessments conducted as needed
- Data residency options for enterprise customers

## 12. Related Documents

- Information Security Policy (POL-001)
- Incident Response Policy (POL-005)
- Vendor Management Policy (POL-006)

---

**Approval:**

| Role        | Name              | Date      |
| ----------- | ----------------- | --------- |
| Founder/CEO | GEOFFREY MADU JR. | 1/10/2026 |

## Contact

For questions about this policy:

- **Policy Owner:** Founder/CEO
- **Email:** privacy@halogate.io
- **Location:** Dallas, Texas 75228
- **Governing Law:** State of Texas, USA

---

_Document Control: This policy was generated for Halogate's internal compliance program._
