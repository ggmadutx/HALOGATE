# GOV-026: Post-Incident Review Process

| Field                        | Value                                                 |
| ---------------------------- | ----------------------------------------------------- |
| **Document ID**              | GOV-026                                               |
| **Version**                  | 1.0                                                   |
| **Classification**           | Internal                                              |
| **Owner**                    | CEO / Founder                                         |
| **Approver**                 | CEO / Founder                                         |
| **Effective Date**           | February 6, 2026                                      |
| **Next Review Date**         | February 6, 2027                                      |
| **ISO 27001:2022 Reference** | A.5.27 - Learning from information security incidents |

---

## 1. Purpose

This document establishes Halogate's process for conducting post-incident reviews (PIRs) following information security incidents. The goal is to learn from incidents, identify root causes, implement corrective actions, and prevent recurrence. This process adopts a blameless, learning-focused approach.

## 2. Scope

This process applies to all information security incidents affecting Halogate's platform, infrastructure, data, or operations, including:

- Security breaches and near-misses
- Service outages and degradations
- Data loss or unauthorized access
- Compliance failures
- Third-party security incidents affecting Halogate

## 3. Trigger Criteria

### 3.1 Mandatory Post-Incident Review

A formal PIR is **required** for any incident that meets one or more of the following criteria:

| Trigger                           | Description                                                              | Example                                                                  |
| --------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Data breach (confirmed)           | Any unauthorized access to, or exfiltration of, customer or company data | Unauthorized access to customer PII; data exposed publicly               |
| Service outage > 1 hour           | Platform unavailability exceeding 1 hour for any customer                | Database failure causing 2-hour outage                                   |
| Security control failure          | Any security control found to be ineffective during an incident          | WAF rule bypassed; RBAC misconfiguration allowing unauthorized access    |
| Regulatory notification triggered | Incident requiring notification to a regulatory authority                | GDPR Art. 33 breach notification submitted                               |
| Customer data impact              | Any incident directly affecting customer data integrity or availability  | Accidental data deletion; cross-tenant data exposure                     |
| Repeated incident                 | Same type of incident occurring more than once in 90 days                | Third DDoS attack in a quarter                                           |
| Near-miss with critical potential | Incident that could have been critical but was caught by controls        | Attempted unauthorized access blocked by WAF but revealing vulnerability |
| CEO/CTO discretion                | Any incident deemed significant enough for formal review                 | Unusual pattern that warrants investigation                              |

### 3.2 Optional Post-Incident Review

For minor incidents not meeting the mandatory criteria above, a lightweight review may be conducted at the CTO's discretion. Lightweight reviews follow a simplified format (Section 7.2) and do not require the full report template.

## 4. Review Timeline

| Milestone                       | Timeline                              | Responsible         | Deliverable                                    |
| ------------------------------- | ------------------------------------- | ------------------- | ---------------------------------------------- |
| Incident declared resolved      | T+0                                   | Incident Commander  | Resolution confirmation                        |
| Initial review meeting          | Within 5 business days of resolution  | All team members    | Initial findings documented                    |
| Draft PIR report                | Within 7 business days of resolution  | PIR Lead (assigned) | Draft report for review                        |
| Final PIR report                | Within 10 business days of resolution | PIR Lead            | Finalized report with corrective actions       |
| Corrective action plan approved | Within 15 business days of resolution | CEO                 | Approved action plan with owners and deadlines |
| First action check-in           | 30 days after report                  | PIR Lead            | Progress update on corrective actions          |
| Final action verification       | Per action deadlines                  | Action owners       | All corrective actions verified complete       |

## 5. Review Participants and Roles

### 5.1 PIR Team

| Role                               | Assigned To                                                          | Responsibilities                                                                  |
| ---------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| PIR Lead                           | Assigned by CEO (typically the person NOT most involved in response) | Facilitates review meetings; writes PIR report; tracks corrective actions         |
| Incident Commander (from response) | Person who led incident response                                     | Provides timeline, decisions made, and response assessment                        |
| Technical Investigator             | CTO (or Engineer if CTO was Incident Commander)                      | Root cause analysis; technical evidence review; corrective action recommendations |
| Business Impact Assessor           | CEO                                                                  | Customer impact assessment; regulatory implications; communication review         |

**Independence principle:** The PIR Lead should ideally be a different person from the Incident Commander to provide independent perspective. With a 3-person team, this means:

- If CEO was Incident Commander → CTO or Engineer leads PIR
- If CTO was Incident Commander → CEO leads PIR
- If Engineer was Incident Commander → CEO or CTO leads PIR

### 5.2 External Participation

For significant incidents (data breach, regulatory notification), external parties may be included:

- Legal counsel (for regulatory and liability assessment)
- Affected customers (for impact verification, where appropriate)
- Third-party forensic investigators (for complex technical incidents)

## 6. Root Cause Analysis Methodology

### 6.1 Primary Method: 5 Whys Analysis

The PIR uses the "5 Whys" technique to trace symptoms back to root causes:

**Format:**

1. **Why did [incident] occur?** → Because [immediate cause]
2. **Why did [immediate cause] occur?** → Because [contributing factor]
3. **Why did [contributing factor] exist?** → Because [deeper cause]
4. **Why did [deeper cause] exist?** → Because [systemic issue]
5. **Why did [systemic issue] persist?** → Because [root cause]

**Guidelines:**

- Ask "Why?" until you reach an actionable root cause (may be fewer or more than 5)
- Each "Why" must be supported by evidence (logs, metrics, timelines)
- If multiple branches emerge, follow each to its root cause
- Focus on process and systems, not individuals (blameless culture)

### 6.2 Contributing Factors Analysis

In addition to the 5 Whys, identify contributing factors across these categories:

| Category          | Questions to Ask                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------ |
| **People**        | Was training adequate? Were roles clear? Was the team staffed sufficiently?                |
| **Process**       | Did procedures exist? Were they followed? Were they effective?                             |
| **Technology**    | Did controls work as expected? Were monitoring/alerts effective? Were tools adequate?      |
| **Environment**   | Were there external factors (third-party outage, regulatory change)?                       |
| **Communication** | Was the incident detected promptly? Were notifications timely? Was coordination effective? |

### 6.3 Evidence Collection

The following evidence must be collected and preserved for the PIR:

- [ ] CloudTrail logs (API actions during incident window)
- [ ] Application audit logs (user actions, system events)
- [ ] GuardDuty findings (security events)
- [ ] Security Hub compliance changes
- [ ] VPC Flow Logs (network traffic patterns)
- [ ] Application logs (error messages, stack traces)
- [ ] CloudWatch metrics (performance, error rates)
- [ ] WAF logs (blocked/allowed requests)
- [ ] Communication records (Slack messages, emails during response)
- [ ] Customer reports or tickets related to the incident

## 7. Post-Incident Review Report Template

### 7.1 Full PIR Report Template

```
POST-INCIDENT REVIEW REPORT
============================

Report ID: PIR-[YYYY]-[NNN]
Incident ID: INC-[YYYY]-[NNN]
Date of Incident: [Date]
Date of Report: [Date]
PIR Lead: [Name]
Classification: [Internal / Confidential]

1. EXECUTIVE SUMMARY
---------------------
[2-3 paragraph summary: what happened, impact, root cause, key actions]

2. INCIDENT TIMELINE
---------------------
| Time (UTC) | Event | Source |
|------------|-------|--------|
| [Time]     | [Description of event] | [Log/alert/report] |
| ...        | ...   | ...    |

3. IMPACT ASSESSMENT
---------------------
3.1 Service Impact
- Services affected: [List]
- Duration of impact: [Time]
- Number of customers affected: [Count]
- Data impact: [None / Accessed / Modified / Exfiltrated / Destroyed]

3.2 Business Impact
- Revenue impact: [Estimated]
- SLA breaches: [Yes/No - details]
- Regulatory implications: [None / Notification required / Investigation]
- Reputational impact: [Assessment]

3.3 Data Classification of Affected Information
- [Restricted / Confidential / Internal / Public]

4. ROOT CAUSE ANALYSIS
-----------------------
4.1 5 Whys Analysis
1. Why: [First why and answer]
2. Why: [Second why and answer]
3. Why: [Third why and answer]
4. Why: [Fourth why and answer]
5. Why: [Fifth why and answer - root cause]

4.2 Contributing Factors
- People: [Assessment]
- Process: [Assessment]
- Technology: [Assessment]
- Environment: [Assessment]
- Communication: [Assessment]

4.3 Root Cause Statement
[Clear, concise statement of the fundamental root cause]

5. WHAT WENT WELL
------------------
- [Positive aspect of detection or response]
- [Effective control that limited impact]
- [Team action that prevented escalation]

6. WHAT COULD BE IMPROVED
--------------------------
- [Area for improvement in detection]
- [Area for improvement in response]
- [Area for improvement in prevention]

7. LESSONS LEARNED
-------------------
- [Key lesson 1]
- [Key lesson 2]
- [Key lesson 3]

8. CORRECTIVE ACTIONS
----------------------
| # | Action | Owner | Priority | Deadline | Status |
|---|--------|-------|----------|----------|--------|
| 1 | [Action description] | [Name] | [High/Medium/Low] | [Date] | [Open] |
| 2 | [Action description] | [Name] | [High/Medium/Low] | [Date] | [Open] |

9. APPENDICES
--------------
A. Evidence log references
B. Communication records
C. Customer notifications sent
D. Regulatory notifications sent (if applicable)

APPROVALS
----------
PIR Lead: _________________ Date: _________
CEO:      _________________ Date: _________
```

### 7.2 Lightweight Review Template (Minor Incidents)

```
LIGHTWEIGHT INCIDENT REVIEW
=============================

Incident ID: INC-[YYYY]-[NNN]
Date: [Date]
Reviewer: [Name]

What happened: [1-2 sentences]
Root cause: [1-2 sentences]
Impact: [Minimal / Low - brief description]
Action taken: [What was done to resolve]
Prevention: [What will prevent recurrence]
Action items: [If any, with owner and deadline]
```

## 8. Action Tracking and Follow-Up

### 8.1 Corrective Action Management

All corrective actions from PIRs are tracked with the following lifecycle:

| Status      | Definition                                     | Next Step                               |
| ----------- | ---------------------------------------------- | --------------------------------------- |
| Open        | Action identified and assigned                 | Owner begins work                       |
| In Progress | Owner actively working on action               | Complete implementation                 |
| Implemented | Action completed, pending verification         | PIR Lead verifies effectiveness         |
| Verified    | Action confirmed effective                     | Close                                   |
| Closed      | Action complete and verified                   | Archive                                 |
| Deferred    | Action postponed with documented justification | CEO approval required; new deadline set |

### 8.2 Follow-Up Schedule

| Check-In       | When                        | Purpose                                 |
| -------------- | --------------------------- | --------------------------------------- |
| 30-day review  | 30 days after PIR report    | Verify progress on corrective actions   |
| 60-day review  | 60 days after PIR report    | Confirm remaining actions on track      |
| Closure review | After all actions completed | Verify all actions effective; close PIR |

### 8.3 Overdue Action Escalation

| Days Overdue | Escalation                                                                 |
| ------------ | -------------------------------------------------------------------------- |
| 7 days       | Reminder to action owner                                                   |
| 14 days      | CTO reviews and discusses with owner                                       |
| 30 days      | CEO review; action must be completed, re-prioritized, or formally deferred |

## 9. Knowledge Sharing

### 9.1 Internal Knowledge Sharing

After each PIR:

1. Sanitized lessons learned shared with entire team (even if all participated)
2. Relevant procedures updated based on findings
3. Runbooks updated if response procedures were inadequate
4. Security monitoring rules updated if detection was insufficient
5. PIR findings incorporated into security awareness discussions

### 9.2 Sanitization Rules for Sharing

Before sharing lessons learned (internally or with customers):

- Remove specific customer names and identifiers
- Remove exact timestamps that could be correlated to specific events
- Remove technical details that could enable similar attacks
- Focus on process improvements and control enhancements
- Retain enough detail to be educational and actionable

### 9.3 Customer Communication

For incidents affecting customers:

- Share sanitized post-incident summary within 10 business days
- Include: what happened, what we did, what we're doing to prevent recurrence
- Do NOT include: root cause technical details, internal process gaps, other customer data

## 10. Trend Analysis

### 10.1 Quarterly Incident Trend Review

Every quarter, the CEO reviews all incidents and PIRs for patterns:

| Analysis Area                   | Questions                                     |
| ------------------------------- | --------------------------------------------- |
| Frequency                       | Are incidents increasing or decreasing?       |
| Category                        | Which types of incidents are most common?     |
| Root cause patterns             | Are the same root causes recurring?           |
| Control effectiveness           | Are specific controls failing repeatedly?     |
| Response effectiveness          | Is response time improving?                   |
| Corrective action effectiveness | Are corrective actions preventing recurrence? |

### 10.2 Trend Report Format

```
QUARTERLY INCIDENT TREND REPORT
=================================
Period: [Q_ 202_]
Prepared by: CEO
Date: [Date]

Total incidents this quarter: [Count]
Incidents requiring PIR: [Count]
Incidents by category:
  - Security breach: [Count]
  - Service outage: [Count]
  - Data integrity: [Count]
  - Compliance: [Count]
  - Other: [Count]

Key trends identified: [Summary]
Systemic issues: [If any]
Recommended actions: [If any]
Comparison to previous quarter: [Better/Worse/Same with details]
```

### 10.3 Trend Review Schedule

| Review                       | Frequency | Next Due      | Owner |
| ---------------------------- | --------- | ------------- | ----- |
| Quarterly trend analysis     | Quarterly | Q2 2026       | CEO   |
| Annual incident review       | Annually  | February 2027 | CEO   |
| Process effectiveness review | Annually  | February 2027 | CEO   |

## 11. Metrics

The following metrics are tracked to measure the effectiveness of the PIR process:

| Metric                            | Target                     | Measurement                                      |
| --------------------------------- | -------------------------- | ------------------------------------------------ |
| PIR completion rate               | 100% of mandatory triggers | PIRs completed / Mandatory incidents             |
| Time to initial review            | < 5 business days          | Average days from resolution to review           |
| Time to final report              | < 10 business days         | Average days from resolution to report           |
| Corrective action completion rate | > 90% on time              | Actions completed on time / Total actions        |
| Recurrence rate                   | < 10%                      | Incidents with same root cause / Total incidents |
| Mean time to detect (MTTD)        | Decreasing trend           | Average detection time across incidents          |
| Mean time to respond (MTTR)       | Decreasing trend           | Average response time across incidents           |

## 12. Change Log

| Date             | Version | Change Description                            | Author        |
| ---------------- | ------- | --------------------------------------------- | ------------- |
| February 6, 2026 | 1.0     | Initial post-incident review process creation | CEO / Founder |

## 13. Related Documents

| Document                     | Reference       |
| ---------------------------- | --------------- |
| Business Continuity Plan     | GOV-022         |
| ICT Continuity Plan          | GOV-023         |
| Segregation of Duties Matrix | GOV-025         |
| Authority Contact Register   | GOV-029         |
| Incident Response Plan       | Operational SOP |
| Risk Appetite Statement      | GOV-002         |

---

## 14. Approval and Signature

| Role                 | Name          | Signature         | Date             |
| -------------------- | ------------- | ----------------- | ---------------- |
| **Document Owner**   | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver**         | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Technical Review** | CTO           | Geoffrey Madu Jr. | February 6, 2026 |

**Approval Statement:** I have reviewed this Post-Incident Review Process and confirm it establishes an appropriate, proportionate process for learning from information security incidents. I commit to a blameless review culture focused on systemic improvement.

**CEO Signature:** Geoffrey Madu Jr.

**Date:** February 6, 2026

---

_This document is classified as Internal and must not be shared outside of Halogate without explicit CEO approval._
