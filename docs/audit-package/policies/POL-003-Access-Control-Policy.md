# POL-003: Access Control Policy

**Version:** 1.0  
**Effective Date:** February 1, 2026  
**Last Reviewed:** February 5, 2026  
**Policy Owner:** Geoffrey Madu Jr., Founder/CEO  
**Classification:** Internal

---

## 1. Purpose

This policy establishes requirements for controlling access to Halogate's information systems, applications, and data to ensure only authorized users have appropriate access.

## 2. Scope

This policy applies to:

- All systems, applications, and data owned or managed by Halogate
- All users including employees, contractors, and third parties
- All environments: development, staging, and production

## 3. Access Control Principles

### 3.1 Least Privilege

- Users receive minimum access necessary to perform job functions
- Elevated privileges granted only when required and time-limited
- Access removed immediately upon role change or termination

### 3.2 Separation of Duties

- Critical functions require multiple approvals
- No single user can complete high-risk transactions alone
- Code deployment requires separate reviewer and deployer

### 3.3 Need-to-Know

- Access to data based on business need
- Customer data accessed only for support or authorized purposes
- Access requests must include business justification

## 4. Authentication Requirements

### 4.1 Password Policy

| Requirement    | Standard                                  |
| -------------- | ----------------------------------------- |
| Minimum Length | 12 characters                             |
| Complexity     | Upper, lower, number, special character   |
| Expiration     | 90 days (privileged), 180 days (standard) |
| History        | Last 12 passwords prohibited              |
| Lockout        | 5 failed attempts, 30-minute lockout      |

### 4.2 Multi-Factor Authentication (MFA)

MFA is **required** for:

- All production system access
- All administrative/privileged access
- All cloud console access (AWS, Replit, etc.)
- All source code repository access
- All customer data access

### 4.3 Session Management

- Automatic timeout after 15 minutes of inactivity
- Maximum session duration: 8 hours
- Single session enforcement for privileged accounts

## 5. Access Provisioning

### 5.1 New User Access

1. Manager submits access request with business justification
2. Security reviews and approves based on role requirements
3. Access provisioned following least privilege
4. MFA enrolled before access granted
5. User acknowledges acceptable use policy

### 5.2 Role Changes

- Access reviewed within 24 hours of role change
- Previous role access revoked
- New role access provisioned per standard process

### 5.3 Third-Party Access

- Formal agreement required (NDA, DPA)
- Access limited to specific systems and time period
- Sponsored by internal employee
- Logged and monitored

## 6. Privileged Access Management

### 6.1 Administrative Accounts

- Separate accounts for administrative functions
- Just-in-time access where possible
- All actions logged and auditable
- Quarterly review of privileged users

### 6.2 Service Accounts

- Unique account per service/application
- Strong, randomly generated credentials
- Credentials stored in secrets manager
- Regular rotation (90 days)

## 7. Access Reviews

| Review Type        | Frequency     | Scope                       |
| ------------------ | ------------- | --------------------------- |
| Privileged Access  | Quarterly     | All admin/elevated accounts |
| General Access     | Semi-annually | All user accounts           |
| Third-Party Access | Quarterly     | All external accounts       |
| Service Accounts   | Annually      | All service/system accounts |

## 8. Access Revocation

### 8.1 Termination

- Access revoked within 4 hours of termination
- All credentials rotated for shared accounts
- Exit checklist completed
- Devices returned and wiped

### 8.2 Immediate Revocation

Access revoked immediately for:

- Security incidents
- Policy violations
- Involuntary termination
- Suspected compromise

## 9. Logging and Monitoring

All access events logged including:

- Authentication attempts (success/failure)
- Privilege escalation
- Access to customer data
- Administrative actions

Logs retained for 2 years per POL-014.

## 10. Customer Access Control

### 10.1 Multi-Tenant Isolation

- Tenant data strictly isolated by organization ID
- Cross-tenant access technically prevented
- All queries scoped to tenant context
- Regular isolation testing

### 10.2 Customer RBAC

10 compliance roles supported:

- Privacy Officer, DPO, Compliance Manager
- Security Lead, Legal Counsel, IT Administrator
- Risk Manager, Data Steward, Auditor, Executive

---

**Approval:**

| Name              | Title       | Signature             | Date             |
| ----------------- | ----------- | --------------------- | ---------------- |
| Geoffrey Madu Jr. | Founder/CEO | /s/ Geoffrey Madu Jr. | February 1, 2026 |
