# Change Management Execution SOP

**Document ID:** CHANGE-SOP-010
**Version:** 1.0
**Last Updated:** February 22, 2026
**Owner:** CEO / Founder (Geoffrey Madu Jr.)
**Review Frequency:** Annually
**SOC 2 Criteria:** CC8.1 (Changes to Infrastructure, Data, Software, and Procedures)
**ISO 27001 Reference:** A.8.32 (Change management)
**Operationalizes:** Change Management Policy (POL-007)

---

## 1. Purpose

This Standard Operating Procedure (SOP) establishes the detailed execution procedures for managing changes to Halogate's systems, applications, infrastructure, and data. It operationalizes the Change Management Policy (POL-007) by defining step-by-step workflows, approval gates, testing requirements, and rollback procedures to ensure all changes are controlled, documented, and traceable.

---

## 2. Scope

This SOP applies to all changes affecting:

- Production application code and configuration
- Database schemas, data migrations, and stored procedures
- Cloud infrastructure (AWS) and hosting configuration
- Security controls, access permissions, and encryption keys
- Third-party integrations and API connections
- Network and firewall rules
- Operational procedures and documentation

**Exclusions:**

- Content-only updates (marketing copy, blog posts) that do not affect application behavior
- Development/sandbox environment changes (though best practices still apply)

---

## 3. Change Categories

### 3.1 Category Definitions

| Category      | Risk Level | Definition                                                                            | Examples                                                                                               | Approval                     | SLA             |
| ------------- | ---------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------- | --------------- |
| **Standard**  | Low        | Pre-approved, routine changes with well-understood impact                             | Dependency version updates, minor UI fixes, documentation updates, log rotation config                 | Pre-approved (no CAB review) | 1 business day  |
| **Normal**    | Medium     | Planned changes requiring review and testing                                          | New features, API changes, database schema changes, infrastructure scaling, new integrations           | CAB review required          | 3 business days |
| **Emergency** | Critical   | Urgent fixes for active incidents, security vulnerabilities, or compliance violations | Security patches, production outage fixes, data breach containment, zero-day vulnerability remediation | CEO expedited approval       | 2 hours         |

### 3.2 Category Decision Matrix

| Question                                                                     | Yes →     | No →     |
| ---------------------------------------------------------------------------- | --------- | -------- |
| Is production currently impacted or at imminent risk?                        | Emergency | Continue |
| Is this a pre-approved change type (see Standard Change Catalog)?            | Standard  | Continue |
| Does this change affect customer data, security controls, or infrastructure? | Normal    | Continue |
| Has this exact change been performed successfully 3+ times before?           | Standard  | Normal   |

---

## 4. Change Request Process

### 4.1 Change Request Submission

All changes (except Standard) must be submitted via a Change Request (CR) containing the following fields:

| Field                  | Required       | Description                                                   |
| ---------------------- | -------------- | ------------------------------------------------------------- |
| CR ID                  | Auto-generated | Format: `CR-YYYY-MMDD-####`                                   |
| Requestor              | Yes            | Name and role of person requesting the change                 |
| Date Submitted         | Yes            | Timestamp of submission                                       |
| Change Category        | Yes            | Standard / Normal / Emergency                                 |
| Change Title           | Yes            | Brief descriptive title                                       |
| Description            | Yes            | Detailed description of what is being changed and why         |
| Business Justification | Yes            | Why this change is needed                                     |
| Systems Affected       | Yes            | List of all systems, services, and components impacted        |
| Impact Assessment      | Yes            | Customer impact, data impact, availability impact (see §4.2)  |
| Risk Assessment        | Yes            | Risk level and mitigations (see §4.3)                         |
| Rollback Plan          | Yes            | Step-by-step rollback procedure (see §8)                      |
| Implementation Window  | Yes            | Proposed date, time, and duration                             |
| Testing Evidence       | Yes            | Test results, screenshots, or links to CI/CD pipeline results |
| Dependencies           | If applicable  | Other changes, releases, or external factors                  |
| Communication Plan     | If applicable  | Who needs to be notified before, during, and after            |

### 4.2 Impact Assessment

Complete the following impact assessment for each change request:

| Impact Dimension        | Low                        | Medium                               | High                                                     |
| ----------------------- | -------------------------- | ------------------------------------ | -------------------------------------------------------- |
| **Customer Impact**     | No customer-facing changes | Minimal UX change, no data impact    | Feature changes, data format changes, downtime           |
| **Data Impact**         | No data changes            | Read-only queries, reporting changes | Schema changes, data migrations, encryption changes      |
| **Availability Impact** | No downtime expected       | Brief degradation (<5 min)           | Planned downtime or risk of unplanned downtime           |
| **Security Impact**     | No security changes        | Configuration hardening              | Access control changes, encryption changes, auth changes |
| **Compliance Impact**   | No compliance implications | Documentation updates needed         | Audit-relevant controls affected                         |

### 4.3 Risk Assessment

| Risk Factor   | Score (1-5) | Criteria                                             |
| ------------- | ----------- | ---------------------------------------------------- |
| Complexity    | \_          | 1=Simple config, 5=Multi-system architectural change |
| Reversibility | \_          | 1=Easily reversed, 5=Irreversible                    |
| Test Coverage | \_          | 1=Fully tested, 5=Untested/untestable                |
| Blast Radius  | \_          | 1=Single component, 5=Entire platform                |
| Time Pressure | \_          | 1=Flexible timeline, 5=Emergency                     |

**Risk Score Interpretation:**

- **5-10:** Low risk → May qualify as Standard
- **11-17:** Medium risk → Normal change process
- **18-25:** High risk → Normal change with enhanced review and CEO approval

---

## 5. Change Advisory Board (CAB)

### 5.1 CAB Composition

Given Halogate's 3-person team structure, the CAB operates as follows:

| Role                                  | CAB Responsibility                                                      | Voting Authority    |
| ------------------------------------- | ----------------------------------------------------------------------- | ------------------- |
| **CEO / Founder (Geoffrey Madu Jr.)** | Final approval authority, business impact assessment, compliance review | Approval / Veto     |
| **CTO**                               | Technical review, architecture impact, security assessment              | Approval / Veto     |
| **Engineer**                          | Implementation feasibility, testing assessment, operational impact      | Advisory / Approval |

### 5.2 CAB Review Process

**For Normal Changes:**

1. Requestor submits completed Change Request
2. All 3 team members review the CR independently
3. CAB discussion (synchronous or asynchronous via documented channel)
4. Each member provides written approval or rejection with rationale
5. Minimum 2 approvals required (including CEO for high-risk changes)
6. CR status updated to "Approved" or "Rejected" with documented rationale

**For Emergency Changes:**

1. CEO provides verbal or written approval (Slack, phone, or email)
2. Implementation proceeds immediately
3. Retrospective CR documentation completed within 48 hours
4. Full CAB review conducted within 5 business days

### 5.3 CAB Meeting Schedule

| Meeting Type               | Frequency                       | Purpose                                                     |
| -------------------------- | ------------------------------- | ----------------------------------------------------------- |
| Scheduled CAB Review       | Weekly (Monday)                 | Review pending Normal change requests                       |
| Ad-hoc CAB Review          | As needed                       | Urgent Normal changes that cannot wait for scheduled review |
| Emergency CAB              | Immediate                       | Emergency change approval (CEO only required)               |
| Post-Implementation Review | Within 5 days of implementation | Review completed changes                                    |

---

## 6. Approval Workflows

### 6.1 Standard Change Workflow

```
Requestor submits CR → Auto-categorized as Standard
    → Automated CI/CD checks pass
    → Code review by 1 team member
    → Deploy to production
    → 24-hour monitoring period
    → CR auto-closed

SLA: 1 business day from submission to deployment
```

**Standard Change Catalog (Pre-Approved):**

- [ ] NPM/pip dependency minor version updates
- [ ] UI text and copy changes (non-functional)
- [ ] Log level adjustments
- [ ] Monitoring threshold adjustments
- [ ] Documentation updates
- [ ] Development environment configuration changes

### 6.2 Normal Change Workflow

```
Requestor submits CR → Categorized as Normal
    → CAB review (all 3 members)
    → Minimum 2 approvals obtained
    → Testing completed (unit, integration, UAT if applicable)
    → Implementation window scheduled
    → Pre-implementation checklist completed
    → Communication sent to stakeholders
    → Deploy to production
    → Post-implementation verification
    → 48-hour monitoring period
    → Post-implementation review
    → CR closed

SLA: 3 business days from submission to deployment
```

### 6.3 Emergency Change Workflow

```
Incident detected → Emergency CR created
    → CEO approves (verbal/written)
    → Minimal viable fix implemented
    → Deploy immediately
    → Verify resolution
    → Retrospective documentation within 48 hours
    → Full CAB review within 5 business days
    → Lessons learned documented
    → CR closed

SLA: 2 hours from identification to deployment
```

---

## 7. Implementation Procedures

### 7.1 Pre-Implementation Checklist

Complete before any production deployment:

- [ ] Change Request approved and documented
- [ ] All required testing completed and passed (see §7.3)
- [ ] Rollback plan documented and reviewed (see §8)
- [ ] Database backup verified (for database-affecting changes)
- [ ] Monitoring dashboards accessible and baseline metrics recorded
- [ ] Communication sent to affected stakeholders
- [ ] Implementation window confirmed (not during change freeze — see §10)
- [ ] All team members aware of ongoing deployment
- [ ] Emergency contact information confirmed
- [ ] Previous deployment version noted for rollback reference

### 7.2 Implementation Window Scheduling

| Change Category | Preferred Window                    | Restrictions                                                 |
| --------------- | ----------------------------------- | ------------------------------------------------------------ |
| Standard        | Business hours (9 AM - 5 PM CT)     | Avoid Fridays after 3 PM CT                                  |
| Normal          | Tuesday - Thursday, 10 AM - 3 PM CT | No deployments on Fridays, weekends, or holidays             |
| Emergency       | Any time                            | No restrictions; document rationale for off-hours deployment |

**Communication Plan:**

| Timing                   | Action                             | Audience                                             |
| ------------------------ | ---------------------------------- | ---------------------------------------------------- |
| 24 hours before (Normal) | Deployment notification            | All team members                                     |
| 1 hour before            | Final go/no-go confirmation        | All team members                                     |
| During deployment        | Status updates every 15 minutes    | All team members                                     |
| Immediately after        | Deployment completion notification | All team members, affected customers (if applicable) |
| 24-48 hours after        | Post-implementation status         | All team members                                     |

### 7.3 Testing Requirements

| Test Type                             | Standard Changes     | Normal Changes                                             | Emergency Changes                    |
| ------------------------------------- | -------------------- | ---------------------------------------------------------- | ------------------------------------ |
| **Unit Tests**                        | Required (automated) | Required (automated)                                       | Best effort                          |
| **Integration Tests**                 | Required (automated) | Required (automated)                                       | Best effort                          |
| **Regression Tests**                  | Automated suite      | Automated suite                                            | Critical path only                   |
| **User Acceptance Testing (UAT)**     | Not required         | Required for customer-facing changes                       | Post-deployment verification         |
| **Security Testing**                  | Automated scanning   | Automated scanning + manual review for auth/access changes | Post-deployment scan within 24 hours |
| **Performance Testing**               | Not required         | Required for infrastructure or database changes            | Post-deployment verification         |
| **Staging/Pre-production Validation** | Not required         | Required                                                   | Best effort                          |

**Testing Evidence Requirements:**

- Screenshot or link to CI/CD pipeline results
- Test coverage report for new code
- UAT sign-off from product owner (for customer-facing Normal changes)
- Security scan results (for security-related changes)

---

## 8. Rollback Procedures

### 8.1 Rollback Triggers

Initiate rollback when any of the following conditions are met:

| Trigger                                         | Severity | Action                             |
| ----------------------------------------------- | -------- | ---------------------------------- |
| Application errors increase >25% above baseline | Critical | Immediate rollback                 |
| Customer-reported data integrity issues         | Critical | Immediate rollback                 |
| Security vulnerability introduced               | Critical | Immediate rollback                 |
| Performance degradation >50%                    | High     | Rollback within 30 minutes         |
| Feature not functioning as designed             | Medium   | Assess and rollback within 2 hours |
| Non-critical UI issues                          | Low      | Fix forward (no rollback)          |

### 8.2 Rollback Execution Steps

1. **Declare Rollback:** Team member announces rollback decision in #deployments channel
2. **Confirm Rollback Plan:** Verify the documented rollback steps are still valid
3. **Execute Rollback:**
   - **Code Changes:** Revert to previous deployment version via CI/CD pipeline
   - **Database Changes:** Execute rollback migration script (tested pre-deployment)
   - **Infrastructure Changes:** Revert configuration to previous state via IaC
   - **Configuration Changes:** Restore previous configuration from version control
4. **Verify Rollback:**
   - Confirm application is functioning on previous version
   - Verify error rates have returned to baseline
   - Check data integrity for database rollbacks
   - Run smoke tests on critical user flows
5. **Communicate:** Notify all stakeholders of rollback
6. **Document:** Record rollback in CR with:
   - Reason for rollback
   - Steps executed
   - Time to rollback
   - Verification results
   - Root cause (preliminary)

### 8.3 Post-Rollback Verification Checklist

- [ ] Application is serving requests normally
- [ ] Error rates returned to pre-deployment baseline
- [ ] All critical user flows verified (login, data access, DSAR submission)
- [ ] Database integrity confirmed
- [ ] No data loss occurred
- [ ] Monitoring alerts cleared
- [ ] Customer-facing functionality verified
- [ ] Rollback documented in Change Request

---

## 9. Post-Implementation Review

### 9.1 Verification Checklist

Complete within 1 hour of deployment:

- [ ] Application is responding to requests
- [ ] No increase in error rates or alerts
- [ ] New feature/fix functioning as expected
- [ ] Database queries performing within acceptable thresholds
- [ ] Security controls intact (authentication, authorization, encryption)
- [ ] Audit logging capturing new events correctly
- [ ] No degradation in page load times or API response times

### 9.2 Monitoring Period

| Change Category | Monitoring Duration | Monitoring Focus                                        |
| --------------- | ------------------- | ------------------------------------------------------- |
| Standard        | 24 hours            | Error rates, performance metrics                        |
| Normal          | 48 hours            | Error rates, performance, user feedback, data integrity |
| Emergency       | 48 hours            | Incident resolution verified, no regression             |

**Monitoring Checklist (during monitoring period):**

- [ ] Application error rate within normal range
- [ ] API response times within SLA
- [ ] Database connection pool healthy
- [ ] Memory and CPU utilization normal
- [ ] No unusual security events
- [ ] Customer support tickets related to change = 0

### 9.3 Closure Criteria

A Change Request may be closed when:

1. Implementation is verified successful
2. Monitoring period has elapsed with no issues
3. All documentation is updated (if applicable)
4. Post-implementation review is documented
5. Lessons learned are captured (for Normal and Emergency changes)
6. All stakeholders are notified of completion

**Closure Sign-off:**

| Role        | Responsibility                             |
| ----------- | ------------------------------------------ |
| Implementor | Confirms technical implementation complete |
| Reviewer    | Confirms testing and verification complete |
| CEO         | Final sign-off on Normal and Emergency CRs |

---

## 10. Change Freeze Periods

### 10.1 Scheduled Freeze Periods

| Freeze Period              | Duration                          | Rationale                                      |
| -------------------------- | --------------------------------- | ---------------------------------------------- |
| **SOC 2 Audit Window**     | 2 weeks prior to and during audit | Maintain stable environment for auditor review |
| **ISO 27001 Audit Window** | 2 weeks prior to and during audit | Maintain stable environment for auditor review |
| **Major Holidays**         | December 23 - January 2           | Reduced team availability for monitoring       |
| **Thanksgiving Week**      | Wednesday - Sunday                | Reduced team availability                      |
| **Customer Audit Periods** | As scheduled                      | Stable environment for customer due diligence  |

### 10.2 Freeze Period Rules

- **No Normal changes** during freeze periods
- **Standard changes** permitted only with CEO approval
- **Emergency changes** permitted with CEO approval and enhanced documentation
- All freeze exceptions must be documented with business justification
- Post-freeze review of any changes made during the freeze period

---

## 11. Emergency Change Procedures

### 11.1 Emergency Change Criteria

A change qualifies as Emergency when:

- Production system is down or severely degraded
- Active security breach or vulnerability being exploited
- Data loss or corruption is occurring
- Regulatory compliance violation requires immediate remediation
- Customer data is at risk

### 11.2 Emergency Change Process

| Step | Action                                | Responsible              | Timeframe                       |
| ---- | ------------------------------------- | ------------------------ | ------------------------------- |
| 1    | Identify and declare emergency        | Any team member          | Immediate                       |
| 2    | Notify CEO (phone/Slack/email)        | Discoverer               | Within 15 minutes               |
| 3    | CEO provides verbal approval          | CEO                      | Within 30 minutes               |
| 4    | Implement minimal viable fix          | CTO or Engineer          | Within 1-2 hours                |
| 5    | Verify fix resolves issue             | Implementor + 1 reviewer | Within 15 minutes of deployment |
| 6    | Create retrospective CR documentation | Implementor              | Within 48 hours                 |
| 7    | Full CAB review                       | All team members         | Within 5 business days          |
| 8    | Lessons learned documented            | CAB                      | Within 5 business days          |

### 11.3 Retrospective Documentation

All Emergency changes must have complete retrospective documentation within 48 hours, including:

- [ ] Full Change Request form completed
- [ ] Timeline of events (discovery to resolution)
- [ ] Root cause analysis
- [ ] Impact assessment (customers affected, data affected, downtime duration)
- [ ] Fix description and testing performed
- [ ] Verification that fix resolved the issue
- [ ] Permanent fix plan (if emergency fix was temporary)
- [ ] Preventive measures to avoid recurrence
- [ ] Lessons learned

---

## 12. Metrics and Reporting

### 12.1 Key Performance Indicators

| Metric                                     | Target               | Measurement Frequency |
| ------------------------------------------ | -------------------- | --------------------- |
| **Change Success Rate**                    | >95%                 | Monthly               |
| **Emergency Change Ratio**                 | <10% of all changes  | Monthly               |
| **Rollback Frequency**                     | <5% of deployments   | Monthly               |
| **Change SLA Compliance**                  | >90% within SLA      | Monthly               |
| **Failed Change Rate**                     | <5%                  | Monthly               |
| **Mean Time to Implement (Normal)**        | <3 business days     | Monthly               |
| **Mean Time to Implement (Emergency)**     | <2 hours             | Per incident          |
| **Post-Implementation Issues**             | <5% of changes       | Monthly               |
| **Retrospective Documentation Compliance** | 100% within 48 hours | Per emergency change  |

### 12.2 Monthly Change Report

Generate and review monthly:

1. Total changes by category (Standard, Normal, Emergency)
2. Change success/failure rates
3. Rollback incidents and root causes
4. SLA compliance rates
5. Emergency change analysis
6. Trends and patterns
7. Recommendations for process improvement

### 12.3 Quarterly Review

- Review change management effectiveness
- Update Standard Change Catalog
- Assess if change categories need adjustment
- Review and update rollback procedures
- Evaluate testing requirements adequacy

---

## 13. Integration with Halogate Platform

### 13.1 Audit Logging

All change management activities are logged in Halogate's audit system:

| Event                | Logged Data                                      | Retention |
| -------------------- | ------------------------------------------------ | --------- |
| CR Created           | CR ID, requestor, category, timestamp            | 7 years   |
| CR Approved/Rejected | CR ID, approver, decision, rationale, timestamp  | 7 years   |
| Deployment Initiated | CR ID, deployer, version, environment, timestamp | 7 years   |
| Deployment Completed | CR ID, status, verification results, timestamp   | 7 years   |
| Rollback Executed    | CR ID, reason, executor, timestamp               | 7 years   |
| CR Closed            | CR ID, closer, outcome, timestamp                | 7 years   |

### 13.2 Change Management Module

Halogate's platform provides:

- **Change Request Dashboard:** View all pending, approved, and completed CRs
- **Automated Workflow:** Route CRs through approval workflow based on category
- **Audit Trail:** Complete history of all change management activities
- **Reporting:** Automated generation of change metrics and compliance reports
- **Integration with CI/CD:** Link deployments to approved Change Requests
- **Notifications:** Automated alerts for pending approvals, SLA warnings, and freeze periods

### 13.3 Evidence Collection for Audits

The platform automatically generates audit evidence packages including:

- Change Request records with full approval chain
- Testing evidence and results
- Deployment logs with timestamps
- Rollback records (if applicable)
- Post-implementation review documentation
- Monthly and quarterly metrics reports

---

## 14. Roles and Responsibilities

| Role                                  | Responsibilities                                                                                                       |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **CEO / Founder (Geoffrey Madu Jr.)** | Final approval authority for Normal and Emergency changes; CAB chair; change freeze decisions; monthly metrics review  |
| **CTO**                               | Technical review of all changes; architecture and security impact assessment; deployment oversight; rollback decisions |
| **Engineer**                          | Change implementation; testing execution; documentation; monitoring; rollback execution                                |
| **All Team Members**                  | CAB participation; peer code review; post-implementation monitoring                                                    |

---

## 15. Related Documents

| Document                        | Reference        |
| ------------------------------- | ---------------- |
| Change Management Policy        | POL-007          |
| Information Security Policy     | POL-001          |
| Incident Response Policy        | POL-005          |
| Business Continuity Policy      | POL-008          |
| Access Control Policy           | POL-003          |
| Security Awareness Training SOP | SECURITY-SOP-006 |

---

## 16. Document Control

| Version | Date              | Author            | Changes         |
| ------- | ----------------- | ----------------- | --------------- |
| 1.0     | February 22, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review Date:** February 2027
**Document Classification:** Internal - Confidential
