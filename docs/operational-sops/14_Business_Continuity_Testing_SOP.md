# Business Continuity Testing SOP

**Document ID:** BCDR-SOP-014
**Version:** 1.0
**Last Updated:** February 22, 2026
**Owner:** CEO / Founder (Geoffrey Madu Jr.)
**Review Frequency:** Annually
**SOC 2 Criteria:** CC9.1 (Risk Mitigation), A1.2 (Recovery Objectives)
**ISO 27001 Reference:** A.5.29 (Information security during disruption), A.5.30 (ICT readiness for business continuity)
**DORA Reference:** Article 26 (Digital operational resilience testing)

---

## 1. Purpose

This Standard Operating Procedure establishes the testing framework for Halogate's Business Continuity Plan (BCP) and Disaster Recovery (DR) capabilities. It operationalizes the requirements defined in Policy POL-008 (Business Continuity Policy) and GOV-022 (Business Continuity Plan) by prescribing specific test types, schedules, procedures, and documentation requirements to validate that Halogate can maintain and restore critical operations within defined recovery objectives.

---

## 2. Scope

This SOP applies to:

- All systems and services documented in the Business Impact Analysis (GOV-022 §3)
- The Halogate SaaS platform and supporting AWS infrastructure
- PostgreSQL database and all customer data stores
- Authentication, API, email, and monitoring services
- Internal team operations (3-person team: CEO/Founder, CTO, Engineer)
- Third-party service dependencies (AWS, Neon, Replit, Resend, OpenAI)
- Communication channels (internal, customer-facing, regulatory)

---

## 3. Testing Types Overview

| Test Type              | Description                                                 | Frequency                                                   | Participants     | Disruption Level               |
| ---------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- | ---------------- | ------------------------------ |
| Tabletop Exercise      | Discussion-based walkthrough of disaster scenarios          | Quarterly                                                   | All team members | None                           |
| Walkthrough Test       | Step-by-step validation of BCP procedures and contact lists | Semi-annually                                               | All team members | None                           |
| Functional Test        | Live testing of backup restoration, failover, and recovery  | Monthly (backups), Semi-annual (failover), Annual (DR site) | CTO + Engineer   | Minimal (isolated environment) |
| Full Interruption Test | Simulated full disaster with actual service failover        | Annually                                                    | All team members | Controlled production impact   |

---

## 4. Annual Testing Calendar

| Quarter | Month     | Test Activity                                             | Type                  | Lead | Duration  |
| ------- | --------- | --------------------------------------------------------- | --------------------- | ---- | --------- |
| Q1      | January   | Tabletop Exercise: Data Breach Scenario                   | Tabletop              | CEO  | 2 hours   |
| Q1      | January   | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q1      | February  | Walkthrough Test: BCP + Communication Tree                | Walkthrough           | CEO  | 1.5 hours |
| Q1      | February  | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q1      | March     | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q2      | April     | Tabletop Exercise: Cloud Provider Outage                  | Tabletop              | CTO  | 2 hours   |
| Q2      | April     | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q2      | May       | Failover test (semi-annual)                               | Functional            | CTO  | 4 hours   |
| Q2      | May       | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q2      | June      | Key Person Dependency Test (CEO unavailable)              | Tabletop + Functional | CTO  | 4 hours   |
| Q2      | June      | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q3      | July      | Tabletop Exercise: Ransomware Attack                      | Tabletop              | CEO  | 2 hours   |
| Q3      | July      | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q3      | August    | Walkthrough Test: BCP + Contact List Accuracy             | Walkthrough           | CEO  | 1.5 hours |
| Q3      | August    | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q3      | September | Full Interruption Test (annual)                           | Full Interruption     | CEO  | Full day  |
| Q3      | September | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q4      | October   | Tabletop Exercise: Natural Disaster / Key Person Loss     | Tabletop              | CEO  | 2 hours   |
| Q4      | October   | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q4      | November  | Failover test (semi-annual) + DR site activation (annual) | Functional            | CTO  | 6 hours   |
| Q4      | November  | Backup restoration test                                   | Functional            | CTO  | 1 hour    |
| Q4      | December  | Cross-region restore test (quarterly) + Year-end review   | Functional            | CTO  | 4 hours   |
| Q4      | December  | Backup restoration test                                   | Functional            | CTO  | 1 hour    |

---

## 5. Tabletop Exercise Procedure

### 5.1 Scenario Library

The following scenarios are rotated quarterly. Each scenario is tested at least once per year.

| Scenario ID | Scenario                                              | Key Risks Tested                                               | Policy Reference |
| ----------- | ----------------------------------------------------- | -------------------------------------------------------------- | ---------------- |
| TT-001      | Data Breach (customer PII exfiltration)               | Detection, containment, regulatory notification (72-hour GDPR) | GOV-022 §4.6     |
| TT-002      | Cloud Provider Outage (AWS regional failure)          | Failover, cross-region recovery, customer communication        | GOV-022 §4.1     |
| TT-003      | Ransomware Attack (platform encryption)               | Isolation, clean backup restoration, forensics                 | GOV-022 §4.5     |
| TT-004      | Natural Disaster (data center impact)                 | Geographic redundancy, remote operations continuity            | POL-008 §5       |
| TT-005      | Key Person Loss (any team member unavailable >5 days) | Knowledge transfer, role coverage, contractor engagement       | GOV-022 §4.4     |

### 5.2 Pre-Exercise Preparation (1 Week Before)

1. Exercise facilitator (CEO or designated lead) selects scenario from the library
2. Prepare scenario briefing document:
   - Scenario narrative (2-3 paragraphs describing the incident)
   - Timeline of events (discovery, escalation triggers, key decision points)
   - Inject cards (additional complications introduced during the exercise)
   - Expected decisions and actions per role
3. Distribute participant briefing package:
   - Scenario summary (without inject cards)
   - Relevant BCP sections to review
   - Role assignments for the exercise
4. Reserve 2-hour block on all team calendars
5. Prepare documentation template (see §5.5)

### 5.3 Participant Briefing (Exercise Day, First 15 Minutes)

1. State exercise objectives and ground rules:
   - This is a learning exercise, not a performance evaluation
   - All decisions and actions are hypothetical
   - No actual systems will be affected
   - Participants should respond as they would in a real incident
2. Review the scenario narrative
3. Assign roles:
   - Incident Commander (typically CEO)
   - Technical Lead (typically CTO)
   - Operations Lead (typically Engineer)
   - Observer/Scribe (rotate among team; records decisions and gaps)
4. Confirm all participants have access to BCP documentation

### 5.4 Facilitation Guide

| Phase            | Duration | Activity                                         | Facilitator Actions                                                                  |
| ---------------- | -------- | ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Setup            | 15 min   | Briefing and role assignment                     | Present scenario, set expectations                                                   |
| Initial Response | 20 min   | Incident detection and initial actions           | Guide team through first 30 minutes of scenario                                      |
| Escalation       | 20 min   | Inject additional complications                  | Introduce inject cards (e.g., "second AZ also fails," "media inquires about breach") |
| Recovery         | 20 min   | Recovery decision-making and execution           | Walk through recovery procedures step-by-step                                        |
| Communication    | 15 min   | Internal, customer, and regulatory notifications | Test communication templates and decision trees                                      |
| Debrief          | 30 min   | Lessons learned and action items                 | Facilitate discussion; document findings                                             |

### 5.5 Tabletop Exercise Documentation Template

```
TABLETOP EXERCISE REPORT
========================
Exercise ID:        TTE-[YYYY]-[Q#]-[###]
Date:               [Date]
Scenario:           [Scenario ID and Name]
Facilitator:        [Name]
Participants:       [Names and Roles]
Duration:           [Actual Duration]

SCENARIO SUMMARY:
[Brief description of the scenario tested]

DECISIONS MADE:
| # | Decision Point | Decision Made | BCP Reference | Aligned with BCP? |
|---|---------------|---------------|---------------|-------------------|
| 1 | [Decision]    | [Action taken] | [Section]    | Yes / No / Partial |

INJECT CARDS USED:
| # | Inject Description | Team Response | Effectiveness |
|---|-------------------|---------------|---------------|
| 1 | [Complication]    | [Response]    | Effective / Needs Improvement |

GAPS IDENTIFIED:
| # | Gap Description | Severity | Recommended Action | Owner | Due Date |
|---|----------------|----------|-------------------|-------|----------|
| 1 | [Gap]          | High/Med/Low | [Action]       | [Name] | [Date]  |

COMMUNICATION EFFECTIVENESS:
- Internal notification time: [minutes]
- Customer notification drafted: Yes / No
- Regulatory notification considered: Yes / No

OVERALL ASSESSMENT: Pass / Pass with Findings / Fail

SIGN-OFF:
Facilitator: _________________ Date: _________
Incident Commander: _________________ Date: _________
```

---

## 6. Walkthrough Test Procedure

### 6.1 BCP Validation Walkthrough

**Frequency:** Semi-annually (February, August)
**Duration:** 1.5 hours
**Participants:** All team members

**Procedure:**

1. **Document Review (30 minutes)**
   - [ ] Review BCP (GOV-022) section by section
   - [ ] Verify all referenced documents exist and are current
   - [ ] Confirm recovery objectives (RTO/RPO) are still appropriate
   - [ ] Validate disaster scenarios reflect current threat landscape
   - [ ] Check that third-party dependencies are accurately listed

2. **Communication Tree Verification (30 minutes)**
   - [ ] Verify all team member contact details are current:

   | Team Member       | Role            | Primary Phone | Secondary Phone | Email      | Signal/Slack | Verified? |
   | ----------------- | --------------- | ------------- | --------------- | ---------- | ------------ | --------- |
   | Geoffrey Madu Jr. | CEO/Founder/DPO | [Verified]    | [Verified]      | [Verified] | [Verified]   | Y/N       |
   | [CTO Name]        | CTO             | [Verified]    | [Verified]      | [Verified] | [Verified]   | Y/N       |
   | [Engineer Name]   | Engineer        | [Verified]    | [Verified]      | [Verified] | [Verified]   | Y/N       |
   - [ ] Test primary communication channel (Slack/Signal)
   - [ ] Test backup communication channel (phone/SMS)
   - [ ] Verify escalation path: Engineer -> CTO -> CEO
   - [ ] Confirm all members can access emergency contact list independently

3. **Contact List Accuracy Check (30 minutes)**
   - [ ] Verify AWS support contact and account credentials
   - [ ] Verify database provider (Neon) support contact
   - [ ] Verify domain registrar emergency contact
   - [ ] Verify regulatory authority contacts (GOV-029)
   - [ ] Verify cyber insurance carrier contact (if applicable)
   - [ ] Verify legal counsel contact
   - [ ] Verify pre-identified contractor contacts for emergency staffing
   - [ ] Update any outdated information immediately

### 6.2 Walkthrough Documentation

```
WALKTHROUGH TEST REPORT
========================
Test ID:            WLK-[YYYY]-[H#]-[###]
Date:               [Date]
Participants:       [Names]

BCP DOCUMENT REVIEW:
- Document version reviewed: [Version]
- Sections requiring update: [List]
- All referenced documents current: Yes / No

COMMUNICATION TREE:
- All contacts verified: Yes / No
- Primary channel tested: Pass / Fail
- Backup channel tested: Pass / Fail
- Updates required: [List changes made]

EXTERNAL CONTACTS:
- All vendor contacts verified: Yes / No
- All regulatory contacts verified: Yes / No
- Updates required: [List changes made]

FINDINGS:
| # | Finding | Action Required | Owner | Due Date |
|---|---------|----------------|-------|----------|

SIGN-OFF:
CEO: _________________ Date: _________
```

---

## 7. Functional Test Procedure

### 7.1 Backup Restoration Testing (Monthly)

**Lead:** CTO
**Support:** Engineer
**Environment:** Isolated test environment (never production)

**Procedure:**

1. [ ] Select backup to test (rotate between daily, weekly, and monthly backups)
2. [ ] Document backup metadata:
   - Backup timestamp: ****\_\_\_****
   - Backup type (full/incremental/transaction log): ****\_\_\_****
   - Backup size: ****\_\_\_****
   - Source location: ****\_\_\_****
3. [ ] Restore backup to isolated test environment:
   ```
   Restoration start time: ___________
   Restoration end time: ___________
   Restoration duration: ___________
   ```
4. [ ] Verify data integrity post-restoration:
   - [ ] Run checksum verification against source
   - [ ] Verify row counts on critical tables (users, tenants, policies, evidence, audit_logs)
   - [ ] Verify referential integrity (foreign key constraints)
   - [ ] Spot-check 5 random records for data accuracy
   - [ ] Verify encryption keys can decrypt restored data
5. [ ] Validate application functionality against restored data:
   - [ ] Authentication works with restored user records
   - [ ] Tenant isolation maintained
   - [ ] Compliance dashboard loads correctly
   - [ ] Audit trail is continuous (no gaps)
6. [ ] Record results in test log
7. [ ] Destroy test environment data after validation

### 7.2 Failover Testing (Semi-Annual)

**Lead:** CTO
**Support:** Engineer, CEO (observer)
**Frequency:** May, November

**Procedure:**

1. [ ] Notify team of planned failover test (minimum 48 hours notice)
2. [ ] Verify secondary region infrastructure is current:
   - [ ] Cross-region database replica is synchronized
   - [ ] Application deployment artifacts are available in secondary region
   - [ ] DNS TTL settings allow rapid failover
3. [ ] Execute controlled failover:
   - [ ] Initiate database failover to secondary region
   - [ ] Deploy application to secondary region from Git repository
   - [ ] Update DNS records to point to secondary region
   - [ ] Record failover completion time: ****\_\_\_****
4. [ ] Validate service availability in secondary region:
   - [ ] Platform accessible via web browser
   - [ ] Authentication functional
   - [ ] API endpoints responsive
   - [ ] Data integrity verified (spot-check 10 records)
5. [ ] Measure actual RTO against documented RTO (4 hours):
   - Actual RTO: ****\_\_\_****
   - Target RTO met: Yes / No
6. [ ] Measure data loss against documented RPO (1 hour):
   - Last transaction in secondary: ****\_\_\_****
   - RPO gap: ****\_\_\_****
   - Target RPO met: Yes / No
7. [ ] Execute failback to primary region
8. [ ] Verify full service restoration in primary region
9. [ ] Document results

### 7.3 DR Site Activation (Annual)

**Lead:** CTO
**Support:** All team members
**Frequency:** November (combined with semi-annual failover)

**Procedure:**

1. [ ] Activate full DR environment in secondary AWS region
2. [ ] Deploy complete application stack from scratch using Infrastructure-as-Code
3. [ ] Restore database from most recent cross-region replica
4. [ ] Configure all supporting services (monitoring, alerting, logging)
5. [ ] Run full application test suite against DR environment
6. [ ] Simulate customer traffic using load testing tools
7. [ ] Verify all security controls are active:
   - [ ] WAF rules applied
   - [ ] GuardDuty monitoring active
   - [ ] CloudTrail logging enabled
   - [ ] KMS keys accessible
8. [ ] Operate from DR site for minimum 2 hours
9. [ ] Execute controlled failback to primary
10. [ ] Document total activation time and any issues

### 7.4 Data Integrity Verification Post-Restoration

After every restoration or failover test, execute the following verification checklist:

| Verification            | Method                       | Expected Result                | Actual Result | Pass/Fail |
| ----------------------- | ---------------------------- | ------------------------------ | ------------- | --------- |
| Database connectivity   | Connection test              | Successful connection          |               |           |
| Table row counts        | COUNT(\*) on critical tables | Within 0.01% of source         |               |           |
| Checksum validation     | MD5/SHA-256 on sample data   | Exact match                    |               |           |
| Foreign key integrity   | Constraint check             | Zero violations                |               |           |
| Encryption verification | Decrypt sample records       | Successful decryption          |               |           |
| Tenant isolation        | Cross-tenant query test      | Zero cross-tenant data leakage |               |           |
| Audit log continuity    | Timestamp gap analysis       | No gaps > RPO                  |               |           |
| Application smoke test  | Login + dashboard load       | Functional                     |               |           |

---

## 8. Full Interruption Test Procedure

### 8.1 Annual Simulation

**Frequency:** Annually (September)
**Duration:** Full business day (8 hours)
**Participants:** All team members
**Authorization:** CEO must approve scope and timing in writing

### 8.2 Scope Limitations

The following limitations apply to protect production services:

- [ ] Test window must be scheduled during low-traffic period (weekend or after hours)
- [ ] Customer data is never used in test environments; use anonymized test data
- [ ] Production database is never intentionally corrupted; test uses replica
- [ ] Actual DNS failover is performed but rolled back within the test window
- [ ] Maximum acceptable production impact: 30 minutes of degraded service

### 8.3 Safety Protocols

1. **Rollback Plan:** Document step-by-step rollback procedure before test begins
2. **Kill Switch:** Designate CTO as kill switch authority to abort test immediately
3. **Monitoring:** Maintain continuous monitoring of production during test
4. **Customer Notice:** Post maintenance window notice on status page 72 hours in advance
5. **Standby:** All team members must be available for the entire test duration

### 8.4 Success Criteria

| Criterion                         | Target                        | Measurement                       |
| --------------------------------- | ----------------------------- | --------------------------------- |
| Platform recovery within RTO      | < 4 hours                     | Timestamp: failure to recovery    |
| Data loss within RPO              | < 1 hour                      | Last transaction before vs. after |
| All critical services restored    | 100%                          | Recovery validation checklist     |
| Communication plan executed       | All notifications sent        | Notification timestamps           |
| No unplanned production impact    | Zero customer-reported issues | Support ticket review             |
| Team can operate without 1 member | All roles covered             | Role coverage verification        |

### 8.5 Full Interruption Test Procedure

1. [ ] CEO authorizes test execution (written approval)
2. [ ] Post customer maintenance notice (72 hours prior)
3. [ ] Brief all team members on test plan and safety protocols
4. [ ] Verify rollback plan is documented and tested
5. [ ] Begin test: simulate primary region failure
6. [ ] Execute BCP activation procedure (GOV-022 §4.1)
7. [ ] Record all actions, decisions, and timestamps
8. [ ] Execute recovery procedures per BCP
9. [ ] Validate recovery using checklist (§7.4)
10. [ ] Test customer communication procedure (draft notifications)
11. [ ] Test regulatory notification procedure (draft, do not send)
12. [ ] Execute failback to primary region
13. [ ] Verify full service restoration
14. [ ] Conduct immediate debrief (30 minutes)
15. [ ] Complete Full Interruption Test Report within 5 business days

---

## 9. Recovery Objectives Validation

### 9.1 RTO Testing (Recovery Time Objective: 4 Hours)

**Purpose:** Verify that critical services can be restored within the documented 4-hour RTO.

**Procedure:**

1. Record exact timestamp of simulated failure: ****\_\_\_****
2. Execute recovery procedures per BCP
3. Record timestamp when each service is restored:

| Service                       | RTO Target | Recovery Start | Recovery Complete | Actual RTO | Met? |
| ----------------------------- | ---------- | -------------- | ----------------- | ---------- | ---- |
| PostgreSQL Database           | 1 hour     |                |                   |            | Y/N  |
| Authentication System         | 2 hours    |                |                   |            | Y/N  |
| Platform Application (Web UI) | 4 hours    |                |                   |            | Y/N  |
| API Endpoints                 | 4 hours    |                |                   |            | Y/N  |
| Email Services                | 8 hours    |                |                   |            | Y/N  |
| Monitoring & Alerting         | 4 hours    |                |                   |            | Y/N  |

4. If any service exceeds RTO, document root cause and corrective action

### 9.2 RPO Testing (Recovery Point Objective: 1 Hour)

**Purpose:** Verify that data loss does not exceed the documented 1-hour RPO.

**Procedure:**

1. Insert test record with known timestamp into production database: ****\_\_\_****
2. Simulate failure at known time: ****\_\_\_****
3. Execute recovery from backup/replica
4. Query recovered database for test record
5. Identify most recent transaction in recovered database: ****\_\_\_****
6. Calculate RPO gap: ****\_\_\_****
7. RPO target (1 hour) met: Yes / No

### 9.3 Actual vs. Documented Objectives

After each test, complete the following comparison:

| Objective        | Documented Target | Actual Result | Variance | Acceptable? | Action Required |
| ---------------- | ----------------- | ------------- | -------- | ----------- | --------------- |
| Platform RTO     | 4 hours           |               |          | Y/N         |                 |
| Database RTO     | 1 hour            |               |          | Y/N         |                 |
| Database RPO     | 15 minutes        |               |          | Y/N         |                 |
| File Storage RPO | 1 hour            |               |          | Y/N         |                 |
| Auth System RTO  | 2 hours           |               |          | Y/N         |                 |

If actual results exceed documented targets by >20%, escalate to CEO and initiate BCP update.

---

## 10. Test Results Documentation

### 10.1 Test Report Template

```
BUSINESS CONTINUITY TEST REPORT
================================
Report ID:          BCT-[YYYY]-[MM]-[###]
Test Type:          [Tabletop / Walkthrough / Functional / Full Interruption]
Date:               [Date]
Lead:               [Name]
Participants:       [Names and Roles]
Duration:           [Actual Duration]
Scenario:           [Description]

OBJECTIVES:
1. [Objective 1]
2. [Objective 2]

RESULTS SUMMARY:
Overall Result:     Pass / Pass with Findings / Fail

RTO/RPO RESULTS:
| Metric | Target | Actual | Met? |
|--------|--------|--------|------|

DETAILED FINDINGS:
[Narrative description of test execution and results]

FINDINGS LOG:
| ID | Finding | Classification | Corrective Action | Owner | Due Date | Status |
|----|---------|---------------|-------------------|-------|----------|--------|

LESSONS LEARNED:
1. [Lesson]
2. [Lesson]

BCP UPDATES REQUIRED:
- [ ] [Section and change description]

EVIDENCE COLLECTED:
- [ ] Test execution logs
- [ ] Screenshots / recordings
- [ ] Recovery time measurements
- [ ] Data integrity verification results

APPROVALS:
Test Lead: _________________ Date: _________
CEO/Incident Commander: _________________ Date: _________
```

### 10.2 Findings Classification

| Classification | Definition                                         | Response Timeframe                        |
| -------------- | -------------------------------------------------- | ----------------------------------------- |
| Critical       | RTO/RPO not achieved; recovery procedure failed    | Corrective action within 5 business days  |
| High           | Significant gap in procedures; workaround required | Corrective action within 15 business days |
| Medium         | Minor procedural gap; did not impact recovery      | Corrective action within 30 business days |
| Low            | Observation or improvement suggestion              | Address in next BCP review cycle          |

### 10.3 Corrective Action Tracking

All findings are tracked in the Halogate platform's compliance module. Each corrective action must include:

1. Finding description and classification
2. Root cause analysis
3. Corrective action plan
4. Responsible owner
5. Target completion date
6. Verification method
7. Completion evidence

**Monthly Review:** CEO reviews open corrective actions during monthly compliance review.

---

## 11. BCP Update Triggers

The Business Continuity Plan (GOV-022) and this SOP must be reviewed and updated when any of the following triggers occur:

| Trigger                            | Update Scope                                    | Responsible        | Timeline                                    |
| ---------------------------------- | ----------------------------------------------- | ------------------ | ------------------------------------------- |
| After every BCP test               | Procedures, recovery times, contact lists       | Test Lead          | Within 10 business days of test             |
| After organizational changes       | Roles, responsibilities, contact information    | CEO                | Within 5 business days of change            |
| After infrastructure changes       | Dependencies, recovery procedures, architecture | CTO                | Before change goes live                     |
| After security incidents           | Relevant scenario procedures, detection methods | Incident Commander | Within 10 business days of incident closure |
| After adding new critical services | BIA, recovery objectives, test scenarios        | CTO                | Before service goes live                    |
| After vendor changes               | Dependencies, SLAs, contact information         | CEO                | Within 5 business days of change            |
| Annual review                      | Full document review                            | CEO                | January of each year                        |

---

## 12. Key Person Dependency Testing

### 12.1 Purpose

Given Halogate's 3-person team structure, key person dependency testing validates that critical operations can continue when any single team member is unavailable.

### 12.2 Test Rotation

| Quarter        | Unavailable Member | Remaining Team | Focus Areas                                                              |
| -------------- | ------------------ | -------------- | ------------------------------------------------------------------------ |
| Q2 (June)      | CEO/Founder/DPO    | CTO + Engineer | Security decisions, customer escalations, regulatory contact, DPO duties |
| Q3 (September) | CTO                | CEO + Engineer | Infrastructure management, deployment, database administration           |
| Q4 (December)  | Engineer           | CEO + CTO      | Feature development, monitoring, operational tasks                       |

### 12.3 Test Procedure

1. [ ] Designate one team member as "unavailable" for the test duration (4-8 hours)
2. [ ] Unavailable member must not participate or provide guidance
3. [ ] Remaining team members must execute the following tasks:

**If CEO is unavailable:**

- [ ] CTO can access and interpret BCP documentation
- [ ] CTO can draft customer communication
- [ ] CTO can identify regulatory notification requirements
- [ ] CTO or Engineer can make security incident decisions using pre-approved procedures
- [ ] Team can access all necessary credentials via AWS Secrets Manager

**If CTO is unavailable:**

- [ ] CEO or Engineer can deploy application from Git repository
- [ ] CEO or Engineer can execute database backup restoration
- [ ] CEO or Engineer can access AWS console and manage infrastructure
- [ ] CEO or Engineer can interpret monitoring alerts and take action
- [ ] Documented runbooks are sufficient for critical operations

**If Engineer is unavailable:**

- [ ] CEO or CTO can monitor system health dashboards
- [ ] CEO or CTO can execute basic troubleshooting procedures
- [ ] CEO or CTO can escalate to pre-identified contractor if needed
- [ ] Automated alerting systems function without manual intervention

4. [ ] Document all tasks attempted, succeeded, and failed
5. [ ] Identify knowledge gaps and create/update runbooks as needed
6. [ ] Update contractor engagement procedures if gaps cannot be internally covered

---

## 13. Cloud Provider Contingency Testing

### 13.1 AWS Region Failover Test

**Frequency:** Annually (combined with DR site activation in November)
**Lead:** CTO

**Procedure:**

1. [ ] Verify secondary region (e.g., us-west-2 if primary is us-east-1) is provisioned
2. [ ] Confirm cross-region replication is active and current:
   - [ ] PostgreSQL replica lag: ****\_\_\_**** (target: < 15 minutes)
   - [ ] S3 cross-region replication status: ****\_\_\_****
   - [ ] KMS multi-region key status: ****\_\_\_****
3. [ ] Execute region failover procedure:
   - [ ] Deploy application stack in secondary region
   - [ ] Switch database connections to secondary region replica
   - [ ] Update Route 53 / DNS to secondary region endpoints
   - [ ] Verify CloudFront distribution update
4. [ ] Validate all services operational in secondary region
5. [ ] Record failover time: ****\_\_\_****
6. [ ] Execute failback procedure
7. [ ] Verify data consistency between regions post-failback

### 13.2 Multi-Region Data Replication Verification

**Frequency:** Quarterly
**Lead:** CTO

| Verification             | Method                                      | Expected Result                    | Actual Result | Pass/Fail |
| ------------------------ | ------------------------------------------- | ---------------------------------- | ------------- | --------- |
| Database replication lag | Query replica status                        | < 15 minutes                       |               |           |
| S3 replication status    | AWS console / CLI check                     | All objects replicated             |               |           |
| KMS key availability     | Attempt encrypt/decrypt in secondary region | Successful                         |               |           |
| Backup accessibility     | List and verify backups in secondary region | All backups accessible             |               |           |
| Configuration parity     | Compare environment configs between regions | Identical (except region-specific) |               |           |

---

## 14. Communication Testing

### 14.1 Internal Communication Chain Test

**Frequency:** Quarterly (during tabletop exercises)

**Procedure:**

1. [ ] Initiate emergency alert via primary channel (Slack/Signal)
2. [ ] Record response time for each team member:

| Team Member | Alert Sent | Response Received | Response Time | Within Target (15 min)? |
| ----------- | ---------- | ----------------- | ------------- | ----------------------- |
| CEO/Founder |            |                   |               | Y/N                     |
| CTO         |            |                   |               | Y/N                     |
| Engineer    |            |                   |               | Y/N                     |

3. [ ] If primary channel fails, test backup channel (phone/SMS)
4. [ ] Record backup channel response times
5. [ ] Verify all team members can access BCP documentation remotely

### 14.2 Customer Notification Process Test

**Frequency:** Semi-annually
**Note:** Use draft mode only; do not send actual notifications to customers

**Procedure:**

1. [ ] Draft initial incident notification using template (GOV-022 §6.4)
2. [ ] Verify status page update capability:
   - [ ] Can post incident update within 15 minutes
   - [ ] Status page is accessible independently of platform
3. [ ] Draft customer email notification:
   - [ ] Correct recipient list accessible
   - [ ] Email service (SES/Resend) operational
   - [ ] Template includes: what happened, impact, actions taken, next update time
4. [ ] Verify notification can reach customers via at least two channels
5. [ ] Record total time to draft and prepare notifications: ****\_\_\_****

### 14.3 Regulatory Notification Process Test

**Frequency:** Annually (during full interruption test)
**Note:** Draft only; do not submit actual regulatory notifications

**Procedure:**

1. [ ] Identify applicable regulatory authority based on scenario:
   - [ ] GDPR: Relevant supervisory authority (per GOV-029)
   - [ ] CCPA: California Attorney General
   - [ ] Other: As applicable based on affected data subjects
2. [ ] Draft notification using regulatory template:
   - [ ] Nature of the breach
   - [ ] Categories and approximate number of data subjects affected
   - [ ] Likely consequences
   - [ ] Measures taken or proposed
   - [ ] DPO contact details
3. [ ] Verify notification can be submitted within 72 hours of confirmed breach
4. [ ] Confirm DPO (CEO/Founder) is available and aware of notification obligations
5. [ ] Record time to prepare draft notification: ****\_\_\_****

---

## 15. Metrics and Reporting

### 15.1 Key Performance Indicators

| Metric                       | Target                  | Measurement Frequency | Data Source               |
| ---------------------------- | ----------------------- | --------------------- | ------------------------- |
| Tests completed on schedule  | 100%                    | Quarterly             | Test calendar vs. actual  |
| Findings resolved within SLA | 100%                    | Monthly               | Corrective action tracker |
| RTO achievement rate         | 100%                    | Per test              | Test reports              |
| RPO achievement rate         | 100%                    | Per test              | Test reports              |
| Communication response time  | < 15 minutes            | Per test              | Communication test logs   |
| BCP document currency        | Updated within triggers | Continuous            | Document version history  |
| Key person coverage          | All roles coverable     | Annually              | Key person test results   |

### 15.2 Quarterly Reporting

The CEO reviews the following quarterly metrics:

1. Number of tests completed vs. planned
2. Open findings by classification (Critical, High, Medium, Low)
3. Average RTO/RPO achieved across all tests
4. BCP updates made since last quarter
5. Upcoming test schedule for next quarter

### 15.3 Annual Summary Report

An annual BCDR testing summary is prepared for:

- Internal management review
- SOC 2 audit evidence package
- ISO 27001 certification evidence
- Customer due diligence requests (redacted as appropriate)

---

## 16. Platform Integration

### 16.1 BCDR Module

The Halogate platform's BCDR module supports the following testing activities:

| Feature             | Purpose                               | Usage                                        |
| ------------------- | ------------------------------------- | -------------------------------------------- |
| Test Scheduling     | Calendar management for all BCP tests | Schedule, track, and remind                  |
| Evidence Collection | Automated capture of test artifacts   | Upload test reports, screenshots, logs       |
| Findings Tracker    | Corrective action management          | Log, assign, and track findings to closure   |
| Metrics Dashboard   | KPI visualization                     | Real-time view of testing compliance         |
| Document Management | BCP version control                   | Track updates, approvals, and review history |

### 16.2 Evidence Collection

For each test, the following evidence is captured in the platform:

- [ ] Completed test report (signed)
- [ ] Participant attendance record
- [ ] RTO/RPO measurement data
- [ ] Findings and corrective actions
- [ ] BCP updates resulting from test
- [ ] Communication test logs
- [ ] Screenshots or recordings (as applicable)

### 16.3 Audit Readiness

All test evidence is organized for audit consumption:

```
/evidence/bcdr-testing/
├── [YYYY]/
│   ├── Q1/
│   │   ├── TTE-[ID]-tabletop-report.pdf
│   │   ├── WLK-[ID]-walkthrough-report.pdf
│   │   ├── BCT-[ID]-backup-test-[month].pdf
│   │   └── corrective-actions-Q1.csv
│   ├── Q2/
│   ├── Q3/
│   │   └── FIT-[ID]-full-interruption-report.pdf
│   ├── Q4/
│   └── annual-bcdr-summary-[YYYY].pdf
```

---

## 17. Responsibilities

| Role                            | Responsibilities                                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CEO/Founder (Geoffrey Madu Jr.) | Authorize full interruption tests, approve BCP updates, review quarterly metrics, serve as Incident Commander during exercises, facilitate tabletop exercises |
| CTO                             | Lead functional tests (backup, failover, DR site), maintain test infrastructure, execute recovery procedures, document technical findings                     |
| Engineer                        | Support functional tests, execute backup restoration tests, maintain test data, update runbooks based on test findings                                        |

---

## 18. Related Documents

| Document                     | Reference       |
| ---------------------------- | --------------- |
| Business Continuity Policy   | POL-008         |
| Business Continuity Plan     | GOV-022         |
| ICT Continuity Plan          | GOV-023         |
| Post-Incident Review Process | GOV-026         |
| Authority Contact Register   | GOV-029         |
| Data Backup & Recovery SOP   | BACKUP-SOP-015  |
| Incident Response Plan       | Operational SOP |

---

## Document Control

| Version | Date              | Author            | Changes         |
| ------- | ----------------- | ----------------- | --------------- |
| 1.0     | February 22, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review Date:** February 2027
**Document Classification:** Internal - Confidential
