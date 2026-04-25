# Security Exception Management Policy

| Field                         | Detail                                                                                                                                                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-006                                                                                                                                                                                                                                                             |
| **Version**                   | 1.0                                                                                                                                                                                                                                                                 |
| **Classification**            | Internal                                                                                                                                                                                                                                                            |
| **Effective Date**            | March 10, 2026                                                                                                                                                                                                                                                      |
| **Next Review Date**          | March 10, 2027                                                                                                                                                                                                                                                      |
| **Author**                    | CEO / Founder                                                                                                                                                                                                                                                       |
| **Approver**                  | CEO / Founder                                                                                                                                                                                                                                                       |
| **Owner**                     | Security Governance Committee                                                                                                                                                                                                                                       |
| **ISO 27001:2022 References** | Clause 5.1 (Leadership and commitment), Clause 6.1 (Actions to address risks and opportunities), Clause 8.1 (Operational planning and control), Clause 10.1 (Continual improvement), A.5.1 (Policies for information security), A.5.4 (Management responsibilities) |
| **ISO 27701:2019 References** | Clause 5.3.1 (Leadership and commitment), Clause 5.4.1 (Actions to address risks and opportunities), Clause 5.6.1 (Monitoring, measurement, analysis and evaluation)                                                                                                |

---

## 1. Purpose

This policy establishes a formal, controlled process for requesting, evaluating, approving, documenting, and tracking exceptions to Halogate's information security and privacy policies. Security exceptions are deviations from established security controls or policies that are granted under specific circumstances when strict compliance is not immediately feasible and when compensating controls adequately mitigate the associated risk.

A well-managed exception process is essential to maintaining the integrity of the Information Security Management System (ISMS) and Privacy Information Management System (PIMS) while accommodating the operational realities of a growing startup. Without a formal exception process, teams may silently bypass controls, creating untracked risk. This policy ensures that all deviations are visible, risk-assessed, time-bounded, and approved by the appropriate authority.

## 2. Scope

This policy applies to:

- All information security and privacy policies maintained by Halogate
- All technical, operational, and administrative security controls within the ISMS and PIMS
- All personnel (employees, contractors, and temporary staff) with access to Halogate systems
- All environments: production, staging, and development
- All third-party and vendor-related security requirements

This policy does not apply to:

- Planned policy changes or updates (these follow the standard policy governance process)
- Incident response activities requiring emergency deviation from normal procedures (covered by the Incident Response Plan)
- Regulatory requirements that cannot be subject to exception (see Section 5.2 - Non-Exceptionable Controls)

## 3. Key Definitions

| Term                     | Definition                                                                                                                             |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Security Exception**   | A formal, documented, time-bounded approval to deviate from an established security policy, standard, or control requirement           |
| **Compensating Control** | An alternative control measure that provides equivalent or acceptable risk mitigation when the primary control cannot be implemented   |
| **Exception Owner**      | The team member responsible for the activity or system requiring the exception, and accountable for implementing compensating controls |
| **Approval Authority**   | The individual or body authorized to approve exceptions based on the risk rating (see Section 6)                                       |
| **Exception Register**   | The centralized log of all active, expired, and revoked security exceptions                                                            |
| **Residual Risk**        | The level of risk remaining after compensating controls are applied                                                                    |

## 4. Exception Request Process

### 4.1 Process Overview

The security exception management process follows five stages:

1. **Request** — Exception Owner submits formal request with justification
2. **Risk Assessment** — Risk associated with the exception is evaluated and scored
3. **Review and Approval** — Appropriate authority reviews and approves, rejects, or requests modifications
4. **Implementation** — Compensating controls are deployed and documented
5. **Monitoring and Closure** — Exception is monitored through its lifecycle and closed at expiration or when the underlying issue is resolved

### 4.2 Exception Request Submission

Any team member may submit a security exception request. Requests must be submitted using the Security Exception Request Form (Section 10) and include:

1. **Requestor identification** — Name, role, and date of request
2. **Policy or control reference** — Specific policy, standard, or control from which deviation is requested, including document ID and section number
3. **Description of the exception** — Clear description of the proposed deviation and the systems, data, or processes affected
4. **Business justification** — Explanation of why the exception is necessary, including business impact of strict compliance
5. **Duration requested** — Proposed start and end dates (maximum 90 calendar days per Section 7)
6. **Scope and boundaries** — Systems, environments, data types, and personnel affected by the exception
7. **Proposed compensating controls** — Specific alternative measures that will be implemented to mitigate the risk introduced by the exception
8. **Remediation plan** — Timeline and actions planned to achieve full compliance and eliminate the need for the exception

### 4.3 Exception Request Review Timeline

| Action                                       | Timeline                             |
| -------------------------------------------- | ------------------------------------ |
| Initial review and acknowledgment of request | Within 2 business days of submission |
| Risk assessment completed                    | Within 5 business days of submission |
| Approval decision communicated               | Within 7 business days of submission |
| Compensating controls implemented            | Before exception becomes active      |
| Exception registered in Exception Register   | Within 1 business day of approval    |

For urgent exceptions (related to active business-critical needs), the Committee Chair (CEO) may authorize an expedited review within 24 hours, provided that the full risk assessment is completed within 5 business days retroactively.

## 5. Risk Assessment for Exceptions

### 5.1 Risk Assessment Process

Every security exception request must undergo a risk assessment before approval. The assessment evaluates:

1. **Inherent risk** — What is the risk posed by the deviation without any compensating controls?
2. **Compensating control effectiveness** — How effectively do the proposed compensating controls mitigate the inherent risk?
3. **Residual risk** — What risk remains after compensating controls are applied?
4. **Aggregation risk** — Does this exception, combined with other active exceptions, create an unacceptable cumulative risk exposure?
5. **Customer impact** — Could this exception affect the confidentiality, integrity, or availability of customer data or the Halogate platform?
6. **Compliance impact** — Does this exception create exposure to regulatory non-compliance or jeopardize certification objectives?

Risk scoring follows the 5x5 Risk Assessment Matrix defined in the Risk Appetite Statement (GOV-002), producing a residual risk rating of Low, Medium, High, or Critical.

### 5.2 Non-Exceptionable Controls

The following controls and requirements cannot be subject to exception under any circumstances:

| Control Area                                          | Rationale                                                                                                                                  |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Multi-tenant data isolation**                       | Cross-tenant data access is an existential risk; the architectural boundary protecting customer data from other tenants cannot be weakened |
| **Encryption of customer data at rest**               | Customer data must always be encrypted at rest using AES-256 or equivalent; no exception can remove this protection                        |
| **BYOK key management integrity**                     | Customer-managed encryption keys (AWS KMS) must remain under customer control; no exception can compromise key sovereignty                 |
| **Audit log integrity**                               | Security and compliance audit logs must be tamper-resistant and cannot be disabled, deleted, or modified                                   |
| **Regulatory breach notification obligations**        | Legal requirements for breach notification (GDPR Article 33/34, CCPA, etc.) cannot be excepted                                             |
| **Authentication for production systems**             | All access to production systems must require authentication; anonymous or unauthenticated access is not exceptionable                     |
| **Intentional misrepresentation of security posture** | Exceptions cannot authorize the misrepresentation of certifications, audit results, or control effectiveness                               |

### 5.3 Risk Assessment Documentation

The risk assessment must be documented using the Exception Risk Assessment section of the Exception Request Form (Section 10) and must include:

- Risk category and description
- Likelihood and impact scores (per GOV-002 methodology)
- Calculated risk rating
- Compensating control description and assessed effectiveness
- Residual risk rating after compensating controls
- Assessment of aggregation risk with other active exceptions
- Assessor name and date

## 6. Approval Authority

### 6.1 Authority Matrix

Approval authority is determined by the residual risk rating of the exception after compensating controls are considered:

| Residual Risk Rating | Approval Authority                                                         | Additional Requirements                                                                                                                                                                           |
| -------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Critical (20-25)** | Not approvable                                                             | Exceptions resulting in Critical residual risk are not permitted. The exception must be redesigned to reduce residual risk, or the request must be denied.                                        |
| **High (10-16)**     | Committee Chair (CEO) only                                                 | Full Committee notification required. Compensating controls must be independently verified. Maximum duration: 30 days (shorter than standard 90-day maximum). Mandatory 14-day review checkpoint. |
| **Medium (5-9)**     | Committee Chair (CEO) or designated Committee member with CEO notification | Compensating controls documented and implemented before exception activation. Standard 90-day maximum duration.                                                                                   |
| **Low (1-4)**        | Any Committee member                                                       | Documented in Exception Register. Standard 90-day maximum duration. CEO notification within 5 business days.                                                                                      |

### 6.2 Approval Decision Options

The Approval Authority may:

1. **Approve** — Exception granted as requested with documented conditions
2. **Approve with modifications** — Exception granted with modified scope, duration, or additional compensating control requirements
3. **Defer** — Request additional information, revised risk assessment, or enhanced compensating controls before deciding
4. **Deny** — Exception rejected with documented rationale

All decisions must be documented in the Exception Register with the decision rationale.

### 6.3 Conflict of Interest

If the Exception Owner is also the Approval Authority (which may occur in a three-person organization), the approval must include:

- Documented acknowledgment of the dual role
- Review by at least one other Committee member who confirms they have reviewed the risk assessment and compensating controls
- This review is documented in the Exception Register

## 7. Exception Duration and Renewal

### 7.1 Maximum Duration

- **Standard exceptions:** Maximum 90 calendar days from activation date
- **High residual risk exceptions:** Maximum 30 calendar days from activation date
- **All exceptions** must include a defined expiration date; open-ended exceptions are not permitted

### 7.2 Renewal Process

If an exception cannot be resolved before its expiration date, the Exception Owner must submit a renewal request at least 14 calendar days before expiration. The renewal request must include:

1. Updated risk assessment reflecting current conditions
2. Progress report on the remediation plan
3. Explanation of why full compliance has not yet been achieved
4. Updated timeline for achieving full compliance
5. Confirmation that compensating controls remain effective

Renewal requests undergo the same approval process as initial requests (Section 6).

### 7.3 Renewal Limits

- **First renewal:** Approved through standard process
- **Second renewal:** Requires Committee Chair (CEO) approval regardless of risk rating, with documented escalation noting the extended duration
- **Third and subsequent renewals:** Requires full Security Governance Committee review. The Committee must determine whether the exception has become a de facto policy change and should be addressed through the formal policy amendment process instead.

### 7.4 Expiration

Upon expiration:

1. The exception is automatically revoked unless a renewal has been approved
2. The Exception Owner is notified 14 days, 7 days, and 1 day before expiration
3. If the underlying issue has been resolved, the Exception Owner confirms closure and the exception is marked "Closed — Resolved" in the Register
4. If the issue is unresolved and no renewal is approved, the Exception Owner must immediately implement the original control requirement. Non-compliance after expiration is treated as a policy violation.

## 8. Monitoring and Review

### 8.1 Active Exception Monitoring

All active exceptions are subject to ongoing monitoring:

| Activity                                                      | Frequency                                       | Responsible Party             |
| ------------------------------------------------------------- | ----------------------------------------------- | ----------------------------- |
| Verify compensating controls remain effective                 | Monthly                                         | Exception Owner               |
| Review active exceptions for continued business justification | Monthly                                         | Security Governance Committee |
| Assess aggregation risk across all active exceptions          | Monthly                                         | Committee Chair (CEO)         |
| Confirm remediation plan progress                             | At each renewal or monthly, whichever is sooner | Exception Owner               |

### 8.2 Exception Metrics

The following metrics are tracked and reported as part of the Security Metrics & KPI Framework (GOV-003):

| Metric                             | Target                                                       | Reporting Frequency |
| ---------------------------------- | ------------------------------------------------------------ | ------------------- |
| Total active exceptions            | Minimize; target < 5 at any time for current team size       | Monthly             |
| Exceptions expired without renewal | ≥ 80% of total exceptions (indicates successful remediation) | Quarterly           |
| Average exception duration         | < 60 days (indicates proactive remediation)                  | Quarterly           |
| Exceptions renewed more than once  | < 10% of total exceptions                                    | Quarterly           |
| High-risk exceptions active        | 0 preferred; maximum 1 at any time                           | Monthly             |

### 8.3 Annual Exception Review

The Security Governance Committee conducts an annual review of:

- All exceptions granted during the review period
- Exception trends (volume, duration, risk ratings, categories)
- Effectiveness of compensating controls
- Whether recurring exceptions indicate the need for policy revision
- Lessons learned and process improvement opportunities

## 9. Documentation and Record Retention

### 9.1 Documentation Requirements

Every security exception must have the following documentation retained in the governance document repository:

- Completed Exception Request Form
- Risk assessment documentation
- Approval decision with rationale
- Compensating control description and implementation evidence
- Monitoring records (compensating control verification)
- Renewal documentation (if applicable)
- Closure record with resolution details

### 9.2 Exception Register

The Exception Register is the centralized record of all security exceptions. It contains:

| Field                    | Description                                                                     |
| ------------------------ | ------------------------------------------------------------------------------- |
| Exception ID             | Unique identifier (format: EXC-YYYY-NNN, e.g., EXC-2026-001)                    |
| Request Date             | Date the exception was formally submitted                                       |
| Requestor                | Name and role of the person requesting the exception                            |
| Policy/Control Reference | Specific policy, standard, or control excepted                                  |
| Description              | Brief description of the deviation                                              |
| Business Justification   | Summary of the business need                                                    |
| Risk Rating (Inherent)   | Risk rating before compensating controls                                        |
| Compensating Controls    | Summary of compensating controls implemented                                    |
| Risk Rating (Residual)   | Risk rating after compensating controls                                         |
| Approval Authority       | Name and role of the approver                                                   |
| Approval Date            | Date the exception was approved                                                 |
| Activation Date          | Date the exception becomes effective                                            |
| Expiration Date          | Date the exception expires                                                      |
| Status                   | Active, Expired, Closed — Resolved, Closed — Denied, Revoked                    |
| Renewal Count            | Number of times the exception has been renewed                                  |
| Last Review Date         | Date of the most recent compensating control verification                       |
| Closure Date             | Date the exception was closed                                                   |
| Closure Reason           | Resolution details (remediation completed, risk accepted, policy changed, etc.) |

### 9.3 Record Retention

All exception documentation is retained for a minimum of 3 years after the exception closure date. This ensures availability for audit evidence and historical trend analysis.

## 10. Security Exception Request Form Template

### Section A: Request Information

| Field              | Detail                                      |
| ------------------ | ------------------------------------------- |
| **Exception ID**   | EXC-****\_\_**** (assigned upon submission) |
| **Request Date**   | ****************\_****************          |
| **Requestor Name** | ****************\_****************          |
| **Requestor Role** | ****************\_****************          |

### Section B: Exception Details

| Field                             | Detail                                          |
| --------------------------------- | ----------------------------------------------- |
| **Policy/Control Reference**      | Document ID: ****\_\_**** Section: ****\_\_**** |
| **Control Description**           | ****************\_****************              |
| **Exception Description**         | ****************\_****************              |
| **Systems/Environments Affected** | ****************\_****************              |
| **Data Types Affected**           | ****************\_****************              |
| **Personnel Affected**            | ****************\_****************              |

### Section C: Business Justification

| Field                         | Detail                                              |
| ----------------------------- | --------------------------------------------------- |
| **Business Need**             | ****************\_****************                  |
| **Impact of Full Compliance** | ****************\_****************                  |
| **Duration Requested**        | Start: ****\_\_**** End: ****\_\_**** (max 90 days) |

### Section D: Compensating Controls

| Control # | Compensating Control Description   | Implementation Date | Verified By  |
| --------- | ---------------------------------- | ------------------- | ------------ |
| CC-1      | ****************\_**************** | ****\_\_****        | ****\_\_**** |
| CC-2      | ****************\_**************** | ****\_\_****        | ****\_\_**** |
| CC-3      | ****************\_**************** | ****\_\_****        | ****\_\_**** |

### Section E: Remediation Plan

| Milestone | Description                        | Target Date  | Owner        |
| --------- | ---------------------------------- | ------------ | ------------ |
| 1         | ****************\_**************** | ****\_\_**** | ****\_\_**** |
| 2         | ****************\_**************** | ****\_\_**** | ****\_\_**** |
| 3         | ****************\_**************** | ****\_\_**** | ****\_\_**** |

### Section F: Risk Assessment

| Field                                  | Detail                                                          |
| -------------------------------------- | --------------------------------------------------------------- |
| **Risk Category**                      | ****************\_****************                              |
| **Likelihood Score (1-5)**             | ****\_\_****                                                    |
| **Impact Score (1-5)**                 | ****\_\_****                                                    |
| **Inherent Risk Rating**               | ****\_\_**** (Likelihood x Impact)                              |
| **Compensating Control Effectiveness** | Full / Substantial / Partial / Minimal                          |
| **Residual Risk Rating**               | ****\_\_****                                                    |
| **Aggregation Risk Assessment**        | ****************\_****************                              |
| **Customer Data Impact**               | Yes / No — If yes, describe: ****************\_**************** |
| **Compliance Impact**                  | Yes / No — If yes, describe: ****************\_**************** |
| **Assessed By**                        | ****************\_****************                              |
| **Assessment Date**                    | ****************\_****************                              |

### Section G: Approval Decision

| Field                          | Detail                                                     |
| ------------------------------ | ---------------------------------------------------------- |
| **Decision**                   | Approved / Approved with Modifications / Deferred / Denied |
| **Conditions (if applicable)** | ****************\_****************                         |
| **Decision Rationale**         | ****************\_****************                         |
| **Approval Authority Name**    | ****************\_****************                         |
| **Approval Authority Title**   | ****************\_****************                         |
| **Signature**                  | ****************\_****************                         |
| **Date**                       | ****************\_****************                         |

### Section H: Closure

| Field                  | Detail                                                               |
| ---------------------- | -------------------------------------------------------------------- |
| **Closure Date**       | ****************\_****************                                   |
| **Closure Reason**     | Remediation completed / Exception expired / Policy changed / Revoked |
| **Resolution Summary** | ****************\_****************                                   |
| **Closed By**          | ****************\_****************                                   |
| **Verified By**        | ****************\_****************                                   |

## 11. Related Documents

| Document ID | Document Title                             |
| ----------- | ------------------------------------------ |
| GOV-001     | Security Governance Committee Charter      |
| GOV-002     | Risk Appetite Statement                    |
| GOV-003     | Security Metrics & KPI Framework           |
| GOV-004     | Security Budget Allocation                 |
| GOV-005     | Management Responsibilities Acknowledgment |
| POL-001     | Information Security Policy                |

---

## Document Approval

### CEO / Founder Approval

I, the undersigned, as CEO and Founder of Halogate, hereby approve this Security Exception Management Policy. I affirm my commitment to maintaining a controlled, transparent process for managing deviations from established security and privacy controls, and I accept responsibility for ensuring that all exceptions are risk-assessed, time-bounded, and properly documented.

| Field         | Detail                  |
| ------------- | ----------------------- |
| **Name**      | Geoffrey Madu Jr.       |
| **Title**     | CEO / Founder, Halogate |
| **Signature** | Geoffrey Madu Jr.       |
| **Date**      | March 10, 2026          |

---

## Version History

| Version | Date           | Author        | Changes                                      |
| ------- | -------------- | ------------- | -------------------------------------------- |
| 1.0     | March 10, 2026 | CEO / Founder | Initial security exception management policy |
