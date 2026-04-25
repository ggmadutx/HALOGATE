# POL-006: Vendor Management Policy

**Version:** 1.0  
**Effective Date:** February 1, 2026  
**Last Reviewed:** February 5, 2026  
**Policy Owner:** Geoffrey Madu Jr., Founder/CEO  
**Classification:** Internal

---

## 1. Purpose

This policy establishes requirements for assessing, onboarding, and managing third-party vendors to ensure they meet Halogate's security and compliance standards.

## 2. Scope

This policy applies to:

- All third-party vendors providing services to Halogate
- All vendors with access to Halogate systems or data
- All vendor relationships involving customer data

## 3. Vendor Classification

### 3.1 Risk Tiers

| Tier         | Criteria                                    | Due Diligence       | Review Frequency |
| ------------ | ------------------------------------------- | ------------------- | ---------------- |
| **Critical** | Access to customer data, production systems | Full assessment     | Annually         |
| **High**     | Access to internal systems, sensitive data  | Standard assessment | Annually         |
| **Medium**   | Limited system access, business data        | Basic assessment    | Every 2 years    |
| **Low**      | No data/system access                       | Minimal review      | As needed        |

### 3.2 Current Critical Vendors

| Vendor | Service              | Data Access      | Last Review |
| ------ | -------------------- | ---------------- | ----------- |
| Replit | Hosting platform     | Full             | Feb 2026    |
| Neon   | PostgreSQL database  | Customer data    | Feb 2026    |
| OpenAI | AI services          | Processed data   | Feb 2026    |
| AWS    | Cloud infrastructure | Backups, storage | Feb 2026    |

## 4. Vendor Assessment

### 4.1 Pre-Engagement Due Diligence

Before engaging a new vendor:

1. **Security Assessment**
   - SOC 2 report review (Type II preferred)
   - Security questionnaire completion
   - Penetration test results (if applicable)
   - Incident history review

2. **Compliance Assessment**
   - Regulatory compliance verification
   - Data protection capabilities
   - Geographic considerations

3. **Business Assessment**
   - Financial stability
   - Business continuity plans
   - References

### 4.2 Required Documentation

| Tier          | Required Documents                                 |
| ------------- | -------------------------------------------------- |
| Critical/High | SOC 2, DPA, NDA, Security questionnaire, Insurance |
| Medium        | DPA (if data access), NDA, Basic questionnaire     |
| Low           | NDA (if applicable)                                |

## 5. Contractual Requirements

### 5.1 Security Clauses

All vendor contracts must include:

- Security requirements and standards
- Breach notification obligations (24-48 hours)
- Right to audit
- Data handling and return/destruction
- Subcontractor approval requirements

### 5.2 Data Protection Agreements

For vendors processing personal data:

- Data Processing Agreement (DPA)
- GDPR Standard Contractual Clauses (if applicable)
- Data residency requirements
- Subprocessor disclosure

## 6. Ongoing Monitoring

### 6.1 Review Schedule

| Activity               | Frequency           | Responsibility |
| ---------------------- | ------------------- | -------------- |
| SOC 2 report review    | Annually            | Security       |
| Security questionnaire | Annually (Critical) | Security       |
| Contract review        | At renewal          | Legal/Security |
| Performance review     | Quarterly           | Business owner |

### 6.2 Continuous Monitoring

- Track vendor security incidents
- Monitor vendor news/reputation
- Review service level performance
- Assess vendor financial health

## 7. Subcontractor Management

- Vendors must disclose subcontractors processing data
- Subcontractors must meet same security standards
- Approval required for new subcontractors
- Customer notification for material changes

## 8. Access Management

### 8.1 Vendor Access Controls

- Dedicated accounts for vendor personnel
- MFA required for all vendor access
- Access limited to minimum necessary
- Access reviewed quarterly
- Access revoked upon engagement end

### 8.2 Access Logging

All vendor access logged including:

- Authentication events
- Data access
- Configuration changes
- Support activities

## 9. Incident Response

### 9.1 Vendor Breach Notification

Vendors must notify Halogate:

- Within 24 hours of confirmed breach
- Within 48 hours of suspected breach
- Including scope, impact, and remediation

### 9.2 Response Coordination

- Halogate coordinates customer notification
- Joint investigation as needed
- Remediation verification required

## 10. Termination

### 10.1 Exit Planning

- Data return in standard format
- Secure data destruction certification
- Access revocation verification
- Knowledge transfer completion

### 10.2 Post-Termination

- Verify data destruction within 30 days
- Update vendor inventory
- Archive documentation

---

**Approval:**

| Name              | Title       | Signature             | Date             |
| ----------------- | ----------- | --------------------- | ---------------- |
| Geoffrey Madu Jr. | Founder/CEO | /s/ Geoffrey Madu Jr. | February 1, 2026 |
