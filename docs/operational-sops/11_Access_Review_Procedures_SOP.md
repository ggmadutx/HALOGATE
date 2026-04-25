# Access Review Procedures SOP

**Document ID:** ACCESS-SOP-011
**Version:** 1.0
**Last Updated:** February 22, 2026
**Owner:** CEO / Founder / DPO (Geoffrey Madu Jr.)
**Review Frequency:** Annually
**SOC 2 Criteria:** CC6.1 (Logical and Physical Access Controls), CC6.2 (Prior to Issuing System Credentials), CC6.3 (Removal of Access)
**ISO 27001 Reference:** A.5.15 (Access control), A.5.18 (Access rights), A.8.2 (Privileged access rights)
**Operationalizes:** Access Control Policy (POL-003)

---

## 1. Purpose

This Standard Operating Procedure (SOP) establishes the detailed procedures for conducting access reviews across all Halogate systems. It operationalizes the Access Control Policy (POL-003) by defining step-by-step processes for periodic access reviews, privileged access audits, Joiner-Mover-Leaver (JML) workflows, service account reviews, and access certification to ensure least privilege, prevent unauthorized access, and maintain compliance with SOC 2 and ISO 27001 requirements.

---

## 2. Scope

### 2.1 Systems In Scope

| System                                    | Type           | Access Level                             | Review Frequency |
| ----------------------------------------- | -------------- | ---------------------------------------- | ---------------- |
| Production Database (PostgreSQL/Neon)     | Data Store     | Admin, Read/Write, Read-Only             | Quarterly        |
| Cloud Infrastructure (AWS)                | IaaS           | Root, Admin, Developer, Read-Only        | Quarterly        |
| Code Repositories (GitHub)                | Source Control | Owner, Admin, Write, Read                | Quarterly        |
| Halogate Admin Portal                     | Application    | Super Admin, Admin, Operator             | Quarterly        |
| Customer Data Access                      | Data           | Direct access, API access, Report access | Quarterly        |
| Email & Communication (Google Workspace)  | SaaS           | Admin, User                              | Semi-annual      |
| CI/CD Pipeline                            | DevOps         | Admin, Deploy, Read                      | Semi-annual      |
| Monitoring & Logging (CloudWatch, Sentry) | Observability  | Admin, Read                              | Semi-annual      |
| DNS & Domain Management                   | Infrastructure | Admin                                    | Semi-annual      |
| Payment Processing (Stripe)               | Financial      | Admin, Read-Only                         | Quarterly        |

### 2.2 Personnel In Scope

- All employees (CEO/Founder, CTO, Engineer)
- Contractors and consultants with system access
- Third-party vendors with integration access
- Service accounts and API keys
- Automated system accounts

---

## 3. Access Review Types

### 3.1 Review Schedule

| Review Type                              | Frequency                          | Scope                                | Lead Reviewer | SLA                                                          |
| ---------------------------------------- | ---------------------------------- | ------------------------------------ | ------------- | ------------------------------------------------------------ |
| **Quarterly User Access Review**         | Every 90 days (Jan, Apr, Jul, Oct) | All user accounts across all systems | CEO / DPO     | Complete within 5 business days                              |
| **Semi-Annual Privileged Access Review** | Every 180 days (Jan, Jul)          | All admin/root/privileged accounts   | CEO / DPO     | Complete within 5 business days                              |
| **Event-Triggered Review**               | As needed                          | Affected systems and accounts        | CEO / DPO     | Within 24 hours (termination), 5 business days (role change) |
| **Service Account Review**               | Quarterly                          | All service accounts and API keys    | CTO           | Complete within 5 business days                              |
| **Annual Comprehensive Review**          | Annually (January)                 | All access across all systems        | CEO / DPO     | Complete within 10 business days                             |

### 3.2 Event Triggers for Immediate Review

| Event                                   | Review Scope                       | Timeframe                 |
| --------------------------------------- | ---------------------------------- | ------------------------- |
| Employee termination (involuntary)      | All access for terminated employee | Immediate (within 1 hour) |
| Employee termination (voluntary)        | All access for departing employee  | Same business day         |
| Role change or promotion                | Access for affected employee       | Within 5 business days    |
| Security incident                       | All access for affected systems    | Within 24 hours           |
| Compliance finding or audit observation | Affected access controls           | Within 5 business days    |
| New system onboarded                    | Access provisioning for new system | Before go-live            |
| Third-party vendor engagement ends      | Vendor access                      | Same day as contract end  |

---

## 4. Quarterly User Access Review Procedure

### 4.1 Preparation (Day 1)

**Step 1: Extract Current Access Lists**

For each system in scope, generate a current access report:

| System              | Export Method                         | Data Required                                 |
| ------------------- | ------------------------------------- | --------------------------------------------- |
| AWS IAM             | AWS Console → IAM → Credential Report | Users, groups, policies, last activity        |
| GitHub              | Organization → People → Export        | Members, roles, repository access, 2FA status |
| Production Database | Query `pg_roles` and connection logs  | Roles, privileges, last login                 |
| Admin Portal        | Admin → Users → Export                | Users, roles, permissions, last login         |
| Google Workspace    | Admin Console → Users → Export        | Users, status, last login, 2FA status         |
| Stripe              | Dashboard → Team → Members            | Users, roles, last activity                   |

**Step 2: Obtain Approved Access Matrix**

- Retrieve the current Approved Access Matrix (maintained by CEO/DPO)
- The matrix defines approved access for each role:

| Role            | AWS                | GitHub | Prod DB    | Admin Portal | Stripe    |
| --------------- | ------------------ | ------ | ---------- | ------------ | --------- |
| CEO/Founder/DPO | Admin              | Owner  | Admin      | Super Admin  | Admin     |
| CTO             | Developer + Deploy | Admin  | Read/Write | Admin        | Read-Only |
| Engineer        | Developer          | Write  | Read/Write | Operator     | Read-Only |

### 4.2 Review Execution (Days 2-3)

**Step 3: Compare Actual vs. Approved Access**

For each user on each system:

- [ ] Verify the user is a current, active employee or authorized contractor
- [ ] Verify the user's access level matches the Approved Access Matrix for their role
- [ ] Verify no excessive permissions beyond what their role requires
- [ ] Check last login date — flag accounts inactive >90 days

**Step 4: Identify Anomalies**

Document any findings in the Access Review Findings Log:

| Finding Type          | Description                                               | Priority                                     |
| --------------------- | --------------------------------------------------------- | -------------------------------------------- |
| **Orphaned Account**  | Account belongs to person no longer with the organization | Critical — revoke immediately                |
| **Excessive Access**  | User has more access than their role requires             | High — remediate within 5 business days      |
| **Inactive Account**  | No login activity in >90 days                             | Medium — investigate and disable if unneeded |
| **Missing MFA**       | Account does not have MFA enabled                         | Critical — enforce MFA within 24 hours       |
| **Shared Account**    | Multiple people using same credentials                    | High — create individual accounts            |
| **Unapproved Access** | Access granted without documented approval                | High — obtain approval or revoke             |

**Step 5: Verify Least Privilege**

For each user, confirm:

- [ ] Access is limited to systems required for their current role
- [ ] No standing admin/root access unless specifically justified and documented
- [ ] Temporary elevated access has been revoked after the defined expiration
- [ ] Read-only access is used where write access is not required

### 4.3 Remediation (Days 4-5)

**Step 6: Remediate Findings**

| Finding           | Action                                             | Deadline               |
| ----------------- | -------------------------------------------------- | ---------------------- |
| Orphaned accounts | Immediately disable and revoke all access          | Same day as discovery  |
| Excessive access  | Reduce to approved level                           | Within 5 business days |
| Inactive accounts | Contact account owner; disable if no justification | Within 5 business days |
| Missing MFA       | Enforce MFA enrollment                             | Within 24 hours        |
| Shared accounts   | Create individual accounts, disable shared account | Within 5 business days |
| Unapproved access | Obtain retroactive approval from CEO or revoke     | Within 5 business days |

**Step 7: Document Results**

Complete the Quarterly Access Review Report:

- [ ] Review period and date completed
- [ ] Total accounts reviewed (by system)
- [ ] Findings identified (by type and severity)
- [ ] Remediation actions taken
- [ ] Outstanding items with target dates
- [ ] Reviewer sign-off

---

## 5. Privileged Access Review Procedure

### 5.1 Scope

Privileged access includes:

- AWS root account and IAM admin users
- Database superuser/admin roles
- GitHub organization owner accounts
- Halogate Admin Portal super admin accounts
- CI/CD pipeline admin access
- DNS and domain registrar admin access

### 5.2 Semi-Annual Review Steps

**Step 1: Enumerate All Privileged Accounts**

| System              | Privileged Roles          | Expected Count        |
| ------------------- | ------------------------- | --------------------- |
| AWS                 | Root, AdministratorAccess | 1 (CEO only for root) |
| Production Database | Superuser, Admin          | 1-2                   |
| GitHub              | Organization Owner        | 1-2                   |
| Admin Portal        | Super Admin               | 1-2                   |
| CI/CD               | Admin/Deploy              | 2-3                   |

**Step 2: Verify Business Justification**

For each privileged account:

- [ ] Document the business justification for privileged access
- [ ] Confirm the person still requires this level of access
- [ ] Verify no alternative with lower privileges would suffice
- [ ] CEO sign-off on each privileged account's continued authorization

**Step 3: Check MFA Enrollment**

- [ ] Verify MFA is enabled on every privileged account (no exceptions)
- [ ] Confirm MFA method is hardware key or authenticator app (not SMS)
- [ ] Verify MFA was used for recent logins (check authentication logs)
- [ ] Flag any privileged account without MFA for immediate remediation

**Step 4: Review Privileged Session Logs**

For each privileged account, review activity logs for the review period:

- [ ] Review AWS CloudTrail logs for admin actions
- [ ] Review database admin query logs
- [ ] Review GitHub audit log for owner/admin actions
- [ ] Check for unusual activity patterns (off-hours access, bulk operations, new IP addresses)
- [ ] Flag any suspicious or unexplained activity for investigation

**Step 5: Credential Rotation Assessment**

| Credential Type               | Rotation Policy | Last Rotated | Next Due     | Status      |
| ----------------------------- | --------------- | ------------ | ------------ | ----------- |
| AWS root password             | Annually        | ****\_\_**** | ****\_\_**** | ☐ Compliant |
| AWS access keys               | Every 90 days   | ****\_\_**** | ****\_\_**** | ☐ Compliant |
| Database admin password       | Every 90 days   | ****\_\_**** | ****\_\_**** | ☐ Compliant |
| GitHub personal access tokens | Every 90 days   | ****\_\_**** | ****\_\_**** | ☐ Compliant |
| Service account keys          | Every 90 days   | ****\_\_**** | ****\_\_**** | ☐ Compliant |

- [ ] Rotate any credentials that are overdue
- [ ] Revoke any credentials that are no longer needed
- [ ] Document all rotation actions

---

## 6. Joiner-Mover-Leaver (JML) Process

### 6.1 Joiner (New Hire Access Provisioning)

**Trigger:** New employee or contractor start date confirmed

**Pre-Start Checklist (completed by CEO/DPO before start date):**

| Step | Action                                              | System            | Responsible      | Completed |
| ---- | --------------------------------------------------- | ----------------- | ---------------- | --------- |
| 1    | Determine role-based access requirements            | Access Matrix     | CEO              | ☐         |
| 2    | Create Google Workspace account                     | Google Admin      | CEO              | ☐         |
| 3    | Create GitHub account and add to organization       | GitHub            | CTO              | ☐         |
| 4    | Provision AWS IAM user with role-appropriate policy | AWS Console       | CTO              | ☐         |
| 5    | Create database user with appropriate privileges    | Production DB     | CTO              | ☐         |
| 6    | Create Admin Portal account                         | Admin Portal      | CEO              | ☐         |
| 7    | Configure MFA on all accounts                       | All systems       | New hire (Day 1) | ☐         |
| 8    | Provide security training materials                 | Training platform | CEO              | ☐         |
| 9    | Obtain signed Acceptable Use Policy acknowledgment  | HR records        | CEO              | ☐         |
| 10   | Document all access granted in Access Log           | Access Log        | CEO              | ☐         |

**Day 1 Verification:**

- [ ] All accounts created and accessible
- [ ] MFA configured on all accounts
- [ ] Acceptable Use Policy signed
- [ ] Security training scheduled
- [ ] Access documented in Access Log

### 6.2 Mover (Role Change Access Modification)

**Trigger:** Employee role change, promotion, or project reassignment

**Procedure:**

| Step | Action                                              | Responsible | Timeframe              |
| ---- | --------------------------------------------------- | ----------- | ---------------------- |
| 1    | CEO approves new role and access requirements       | CEO         | Before effective date  |
| 2    | Review current access against new role requirements | CEO/CTO     | Within 1 business day  |
| 3    | Grant new access required for new role              | CTO         | Within 2 business days |
| 4    | Revoke access no longer needed for new role         | CTO         | Within 2 business days |
| 5    | Update Approved Access Matrix                       | CEO         | Within 2 business days |
| 6    | Verify changes — compare actual to approved         | CEO         | Within 5 business days |
| 7    | Document all changes in Access Log                  | CEO         | Same day as changes    |

**Key Principle:** Access from the previous role that is not required for the new role must be explicitly revoked. Access does not accumulate across role changes.

### 6.3 Leaver (Termination Access Revocation)

#### 6.3.1 Voluntary Departure (Resignation)

**Trigger:** Employee submits resignation

**Same-Day Revocation Procedure:**

| Step | Action                                                 | System           | Responsible | Timeframe              |
| ---- | ------------------------------------------------------ | ---------------- | ----------- | ---------------------- |
| 1    | Disable Google Workspace account                       | Google Admin     | CEO         | Last day of employment |
| 2    | Remove from GitHub organization                        | GitHub           | CTO         | Last day of employment |
| 3    | Delete/disable AWS IAM user                            | AWS Console      | CTO         | Last day of employment |
| 4    | Revoke database access                                 | Production DB    | CTO         | Last day of employment |
| 5    | Disable Admin Portal account                           | Admin Portal     | CEO         | Last day of employment |
| 6    | Revoke Stripe access                                   | Stripe Dashboard | CEO         | Last day of employment |
| 7    | Revoke CI/CD access                                    | CI/CD platform   | CTO         | Last day of employment |
| 8    | Collect company devices                                | Physical         | CEO         | Last day of employment |
| 9    | Rotate any shared credentials the person had access to | All systems      | CTO         | Within 24 hours        |
| 10   | Verify all access revoked                              | All systems      | CEO         | Within 24 hours        |
| 11   | Document in Access Log                                 | Access Log       | CEO         | Same day               |

#### 6.3.2 Involuntary Departure (Termination)

**Trigger:** CEO decides to terminate employment

**Immediate Revocation Procedure:**

| Step | Action                                    | Responsible      | Timeframe                             |
| ---- | ----------------------------------------- | ---------------- | ------------------------------------- |
| 1    | Disable all accounts simultaneously       | CTO (pre-staged) | Within 1 hour of termination decision |
| 2    | Revoke VPN and remote access              | CTO              | Immediate                             |
| 3    | Change/rotate all shared credentials      | CTO              | Within 1 hour                         |
| 4    | Review recent activity logs for anomalies | CTO              | Within 4 hours                        |
| 5    | Collect company devices                   | CEO              | Same day                              |
| 6    | Verify complete access revocation         | CEO              | Within 4 hours                        |
| 7    | Document in Access Log                    | CEO              | Same day                              |

**Post-Termination Monitoring:**

- [ ] Monitor authentication logs for access attempts (30 days)
- [ ] Review data access logs for any pre-termination bulk downloads
- [ ] Verify no backdoor accounts or unauthorized access paths remain

---

## 7. Access Certification

### 7.1 Quarterly Access Attestation

Each quarter, every team member's access must be formally attested:

**Access Certification Form:**

| Field                   | Value                      |
| ----------------------- | -------------------------- |
| Certification Period    | Q*** 20***                 |
| Employee Name           | ************\_************ |
| Employee Role           | ************\_************ |
| Certifier (Manager/CEO) | ************\_************ |
| Certification Date      | ************\_************ |

**Systems Access Attestation:**

| System           | Current Access Level | Access Justified? | Action Required          |
| ---------------- | -------------------- | ----------------- | ------------------------ |
| AWS              | ******\_\_\_\_****** | ☐ Yes ☐ No        | ☐ None ☐ Modify ☐ Revoke |
| GitHub           | ******\_\_\_\_****** | ☐ Yes ☐ No        | ☐ None ☐ Modify ☐ Revoke |
| Production DB    | ******\_\_\_\_****** | ☐ Yes ☐ No        | ☐ None ☐ Modify ☐ Revoke |
| Admin Portal     | ******\_\_\_\_****** | ☐ Yes ☐ No        | ☐ None ☐ Modify ☐ Revoke |
| Google Workspace | ******\_\_\_\_****** | ☐ Yes ☐ No        | ☐ None ☐ Modify ☐ Revoke |
| Stripe           | ******\_\_\_\_****** | ☐ Yes ☐ No        | ☐ None ☐ Modify ☐ Revoke |
| CI/CD            | ******\_\_\_\_****** | ☐ Yes ☐ No        | ☐ None ☐ Modify ☐ Revoke |

**Certifier Sign-off:**

> I, ************\_************, certify that I have reviewed the above access and confirm that:
>
> - [ ] All listed access is required for the employee's current role
> - [ ] No excessive or unnecessary access has been identified
> - [ ] MFA is enabled on all applicable accounts
> - [ ] Any required modifications have been noted and will be actioned within 5 business days

**Signature:** ************\_************
**Date:** ************\_************

### 7.2 CEO Attestation

The CEO (Geoffrey Madu Jr.) provides quarterly attestation that:

- [ ] All user access reviews have been completed on schedule
- [ ] All findings have been remediated or have documented remediation plans
- [ ] The Approved Access Matrix is current and accurate
- [ ] Privileged access is limited to authorized personnel with documented justification
- [ ] Service account access is appropriate and credentials are rotated per policy

---

## 8. Service Account Review

### 8.1 Service Account Inventory

Maintain a current inventory of all service accounts and API keys:

| Account/Key      | System   | Purpose      | Owner    | Created      | Last Rotated     | Rotation Due     | Status              |
| ---------------- | -------- | ------------ | -------- | ------------ | ---------------- | ---------------- | ------------------- |
| ****\_\_\_\_**** | AWS      | **\_\_\_\_** | **\_\_** | **\_\_\_\_** | ****\_\_\_\_**** | ****\_\_\_\_**** | ☐ Active ☐ Inactive |
| ****\_\_\_\_**** | GitHub   | **\_\_\_\_** | **\_\_** | **\_\_\_\_** | ****\_\_\_\_**** | ****\_\_\_\_**** | ☐ Active ☐ Inactive |
| ****\_\_\_\_**** | Stripe   | **\_\_\_\_** | **\_\_** | **\_\_\_\_** | ****\_\_\_\_**** | ****\_\_\_\_**** | ☐ Active ☐ Inactive |
| ****\_\_\_\_**** | Database | **\_\_\_\_** | **\_\_** | **\_\_\_\_** | ****\_\_\_\_**** | ****\_\_\_\_**** | ☐ Active ☐ Inactive |

### 8.2 Quarterly Service Account Review Steps

| Step | Action                                                            | Responsible             |
| ---- | ----------------------------------------------------------------- | ----------------------- |
| 1    | Export list of all service accounts and API keys from each system | CTO                     |
| 2    | Compare against Service Account Inventory                         | CTO                     |
| 3    | Identify any unregistered service accounts                        | CTO                     |
| 4    | Verify each account has a documented owner                        | CTO                     |
| 5    | Verify each account has a documented business purpose             | CTO                     |
| 6    | Check key rotation compliance (every 90 days)                     | CTO                     |
| 7    | Rotate any overdue credentials                                    | CTO                     |
| 8    | Disable/delete any unused service accounts                        | CTO (with CEO approval) |
| 9    | Verify service accounts have minimum required permissions         | CTO                     |
| 10   | Update Service Account Inventory                                  | CTO                     |
| 11   | CEO reviews and approves findings                                 | CEO                     |

### 8.3 Service Account Security Requirements

- [ ] Service accounts must not have interactive login capability
- [ ] Service account credentials must be stored in secrets management (environment variables, AWS Secrets Manager)
- [ ] Service accounts must have minimum required permissions (no admin/root access)
- [ ] Service account activity must be logged
- [ ] Unused service accounts must be disabled within 30 days of last use

---

## 9. Metrics and Reporting

### 9.1 Key Performance Indicators

| Metric                                          | Target | Measurement Frequency |
| ----------------------------------------------- | ------ | --------------------- |
| **Quarterly reviews completed on time**         | 100%   | Quarterly             |
| **Privileged access reviews completed on time** | 100%   | Semi-annually         |
| **Orphaned accounts found**                     | 0      | Quarterly             |
| **Access violations detected**                  | 0      | Quarterly             |
| **MFA compliance rate**                         | 100%   | Quarterly             |
| **Credential rotation compliance**              | 100%   | Quarterly             |
| **Access certification completion rate**        | 100%   | Quarterly             |
| **Remediation within SLA**                      | 100%   | Quarterly             |
| **JML provisioning within SLA**                 | 100%   | Per event             |
| **JML deprovisioning within SLA**               | 100%   | Per event             |
| **Inactive accounts (>90 days)**                | 0      | Quarterly             |

### 9.2 Quarterly Access Review Report

Generate after each quarterly review:

| Section           | Contents                                                            |
| ----------------- | ------------------------------------------------------------------- |
| Executive Summary | Review period, overall compliance status, key findings              |
| Scope             | Systems reviewed, accounts reviewed (count)                         |
| Findings          | Orphaned accounts, excessive access, missing MFA, inactive accounts |
| Remediation       | Actions taken, outstanding items, target dates                      |
| Metrics           | KPI dashboard for the quarter                                       |
| Trends            | Comparison with previous quarters                                   |
| Recommendations   | Process improvements, tool enhancements                             |
| Sign-off          | CEO/DPO approval                                                    |

### 9.3 Annual Access Review Summary

Compile annually for audit evidence:

- All quarterly review reports
- Privileged access review results
- JML activity log
- Service account review results
- Access certification records
- Remediation tracking
- Year-over-year trend analysis

---

## 10. Integration with Halogate Platform

### 10.1 Access Management Module

Halogate's platform provides:

- **Access Inventory Dashboard:** Real-time view of all user and service account access
- **Automated Access Reviews:** Scheduled reminders and workflow for quarterly reviews
- **Access Request Workflow:** Formalized request, approval, and provisioning tracking
- **JML Automation:** Checklists and tracking for joiner, mover, and leaver events
- **Certification Portal:** Digital access certification and sign-off

### 10.2 Audit Logging

All access management activities are logged:

| Event                       | Logged Data                                      | Retention |
| --------------------------- | ------------------------------------------------ | --------- |
| Access Granted              | User, system, access level, approver, timestamp  | 7 years   |
| Access Revoked              | User, system, reason, executor, timestamp        | 7 years   |
| Access Review Completed     | Review period, reviewer, findings, timestamp     | 7 years   |
| Access Certification Signed | Certifier, employee, systems attested, timestamp | 7 years   |
| Credential Rotated          | Account, system, rotator, timestamp              | 7 years   |
| Failed Access Attempt       | User, system, source IP, timestamp               | 7 years   |
| Privileged Action           | User, system, action performed, timestamp        | 7 years   |

### 10.3 Evidence Collection for Audits

The platform automatically generates audit evidence packages:

- Access review completion records with reviewer sign-off
- Access certification forms (signed)
- JML activity logs with timestamps
- Service account inventory and rotation records
- Remediation tracking with closure evidence
- Metric dashboards and trend reports

---

## 11. Roles and Responsibilities

| Role                                        | Responsibilities                                                                                                                                            |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CEO / Founder / DPO (Geoffrey Madu Jr.)** | Access review lead; approval authority for access changes; access certification sign-off; Approved Access Matrix owner; quarterly attestation; JML approval |
| **CTO**                                     | Technical execution of access provisioning/revocation; privileged access management; service account management; credential rotation; security log review   |
| **Engineer**                                | Self-review of own access; report access anomalies; comply with MFA requirements; participate in access certification                                       |

---

## 12. Related Documents

| Document                        | Reference        |
| ------------------------------- | ---------------- |
| Access Control Policy           | POL-003          |
| Information Security Policy     | POL-001          |
| Acceptable Use Policy           | POL-002          |
| Vendor Management Policy        | POL-006          |
| Security Awareness Training SOP | SECURITY-SOP-006 |
| Incident Response Policy        | POL-005          |

---

## 13. Document Control

| Version | Date              | Author            | Changes         |
| ------- | ----------------- | ----------------- | --------------- |
| 1.0     | February 22, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review Date:** February 2027
**Document Classification:** Internal - Confidential
