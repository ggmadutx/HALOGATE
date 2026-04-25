# Vendor Management Policy

**Document ID:** POL-006  
**Version:** 1.0  
**Effective Date:** January 10, 2026  
**Owner:** Founder/CEO  
**Classification:** Internal  
**Review Cycle:** Annual

---

## 1. Purpose

This policy establishes requirements for selecting, assessing, and managing third-party vendors to ensure they meet Halogate's security and privacy standards.

## 2. Scope

This policy applies to all third parties that:

- Access Halogate systems or data
- Process customer data on Halogate's behalf
- Provide critical infrastructure or services
- Have access to confidential business information

## 3. Vendor Classification

### 3.1 Risk-Based Classification

| Tier         | Criteria                                             | Assessment Rigor                |
| ------------ | ---------------------------------------------------- | ------------------------------- |
| **Critical** | Processes customer data, production infrastructure   | Full security assessment        |
| **High**     | Accesses internal systems, business-critical service | Security questionnaire + review |
| **Medium**   | Limited system access, non-critical service          | Basic security review           |
| **Low**      | No data access, commodity service                    | Terms review only               |

### 3.2 Classification Factors

- Type and volume of data accessed
- System access level required
- Business criticality
- Replaceability
- Regulatory implications

## 4. Vendor Selection

### 4.1 Due Diligence Requirements

**Critical Tier:**

- Security certifications (SOC 2, ISO 27001, or equivalent)
- Security questionnaire completion
- Review of incident history
- DPA negotiation and execution

**High Tier:**

- Security questionnaire or self-assessment
- Review of security practices
- DPA execution if data processing

**Medium Tier:**

- Basic security review
- Terms and privacy policy review

**Low Tier:**

- Standard terms acceptance

### 4.2 Minimum Security Requirements

All vendors accessing sensitive data must demonstrate:

- Encryption in transit (TLS 1.2+)
- Access controls and authentication
- Incident response capabilities
- Employee security awareness
- Subprocessor management (if applicable)

## 5. Contractual Requirements

### 5.1 Required Contract Terms

| Requirement               | Critical/High | Medium             | Low       |
| ------------------------- | ------------- | ------------------ | --------- |
| Data Processing Agreement | Required      | If data processing | No        |
| Security requirements     | Required      | Required           | No        |
| Audit rights              | Required      | Preferred          | No        |
| Incident notification     | Required      | Required           | No        |
| Confidentiality           | Required      | Required           | Preferred |
| Insurance                 | Required      | Preferred          | No        |

### 5.2 Data Processing Agreements

For vendors processing customer data:

- GDPR-compliant DPA terms
- Subprocessor disclosure requirements
- Data deletion upon termination
- Audit cooperation provisions

## 6. Ongoing Monitoring

### 6.1 Periodic Review

| Tier     | Review Frequency | Review Scope                  |
| -------- | ---------------- | ----------------------------- |
| Critical | Annual           | Full reassessment             |
| High     | Annual           | Security questionnaire update |
| Medium   | Every 2 years    | Basic review                  |
| Low      | As needed        | N/A                           |

### 6.2 Continuous Monitoring

For critical vendors:

- Monitor security news and breach disclosures
- Track service uptime and performance
- Review access logs periodically
- Assess security posture changes

## 7. Subprocessor Management

### 7.1 Subprocessor List

Current subprocessors (vendors processing customer data):

| Vendor | Service             | Data Processed                            | Location |
| ------ | ------------------- | ----------------------------------------- | -------- |
| Replit | Application hosting | Customer data                             | USA      |
| Neon   | Database hosting    | Customer data                             | USA      |
| OpenAI | AI features         | Template generation (no training per DPA) | USA      |
| Resend | Email delivery      | Email addresses                           | USA      |

_Full list maintained at: Trust Center > Subprocessors_

### 7.2 Customer Notification

- Customers notified of subprocessor changes
- Minimum 30 days notice for new subprocessors
- Objection process available per DPA

## 8. Vendor Offboarding

When vendor relationship ends:

- Revoke all access immediately
- Confirm data deletion/return
- Update subprocessor list
- Archive vendor documentation
- Document lessons learned

## 9. Exceptions

Vendor policy exceptions require:

- Written justification
- Risk assessment
- Founder/CEO approval
- Documented compensating controls
- Defined expiration date

## 10. Related Documents

- Information Security Policy (POL-001)
- Access Control Policy (POL-003)
- Data Protection Policy (POL-004)

---

**Approval:**

| Role        | Name              | Date      |
| ----------- | ----------------- | --------- |
| Founder/CEO | GEOFFREY MADU JR. | 1/10/2026 |

## Contact

For questions about this policy:

- **Policy Owner:** Founder/CEO
- **Email:** compliance@halogate.io
- **Location:** Dallas, Texas 75228
- **Governing Law:** State of Texas, USA

---

_Document Control: This policy was generated for Halogate's internal compliance program._
