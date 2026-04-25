# Access Control Policy

**Document ID:** POL-003  
**Version:** 1.0  
**Effective Date:** January 10, 2026  
**Owner:** Founder/CEO  
**Classification:** Internal  
**Review Cycle:** Annual

---

## 1. Purpose

This policy establishes requirements for controlling access to Halogate's information systems, applications, and data to ensure only authorized individuals have appropriate access.

## 2. Scope

This policy applies to all access to:

- Production and development infrastructure
- Source code repositories
- Customer data and databases
- Administrative consoles and dashboards
- Third-party SaaS applications
- Physical facilities (if applicable)

## 3. Access Control Principles

### 3.1 Least Privilege

- Users receive minimum access needed for their role
- Elevated access is granted only when required
- Access is reviewed and adjusted as roles change

### 3.2 Need to Know

- Access to sensitive data requires business justification
- Customer data access is logged and auditable
- Access scope matches job responsibilities

### 3.3 Separation of Duties

- Critical actions require multiple approvals where feasible
- Production deployment and code review are separated
- Financial transactions have appropriate controls

## 4. Authentication Requirements

### 4.1 Password Standards

| Requirement    | Standard                                |
| -------------- | --------------------------------------- |
| Minimum Length | 12 characters (16+ recommended)         |
| Complexity     | Mix of upper, lower, numbers, symbols   |
| Reuse          | No reuse of last 10 passwords           |
| Expiration     | Annual rotation (unless using passkeys) |

### 4.2 Multi-Factor Authentication (MFA)

**MFA Required For:**

- All production system access
- Source code repositories (GitHub)
- Cloud provider consoles
- Database access
- Admin dashboards
- Email and communication tools

**Acceptable MFA Methods:**

- Hardware security keys (preferred)
- Authenticator apps (TOTP)
- Push notifications from trusted apps

**Not Acceptable:**

- SMS-based codes (SIM swap risk)
- Email-based codes for sensitive systems

## 5. Access Provisioning

### 5.1 New Team Members

1. Founder/CEO approves access requirements
2. Accounts created with minimum necessary access
3. MFA configured before access granted
4. Team member acknowledges Acceptable Use Policy

### 5.2 Access Changes

- Role changes trigger access review
- New access requires justification
- Temporary elevated access has expiration date

### 5.3 Offboarding

- Access revoked within 24 hours of departure
- All accounts disabled or transferred
- Company devices returned
- Access removal documented

## 6. Privileged Access

### 6.1 Administrative Access

- Admin access limited to essential personnel
- Admin actions are logged
- Regular review of admin account usage

### 6.2 Production Database Access

- Direct database access is restricted
- All queries are logged
- Read-only access where possible
- Write access requires justification

### 6.3 Customer Data Access

- Customer data accessed only for support/operations
- Access is logged with reason
- Data exports require approval

## 7. Access Reviews

| Review Type       | Frequency     | Scope                         |
| ----------------- | ------------- | ----------------------------- |
| Privileged Access | Quarterly     | All admin accounts            |
| All Access        | Semi-annually | All user accounts             |
| Service Accounts  | Annually      | API keys, service credentials |

## 8. Service Accounts and API Keys

- Service accounts have specific owners
- API keys are rotated regularly
- Unused credentials are revoked
- Keys are never committed to code

## 9. Third-Party Access

- Vendor access is time-limited
- Access logged and monitored
- MFA required for remote access
- Access reviewed after engagement ends

## 10. Related Documents

- Information Security Policy (POL-001)
- Acceptable Use Policy (POL-002)
- Vendor Management Policy (POL-006)

---

**Approval:**

| Role        | Name              | Date      |
| ----------- | ----------------- | --------- |
| Founder/CEO | GEOFFREY MADU JR. | 1/10/2026 |

## Contact

For questions about this policy:

- **Policy Owner:** Founder/CEO
- **Email:** security@halogate.io
- **Location:** Dallas, Texas 75228
- **Governing Law:** State of Texas, USA

---

_Document Control: This policy was generated for Halogate's internal compliance program._
