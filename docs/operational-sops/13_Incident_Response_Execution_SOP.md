# Incident Response Execution SOP

**Document ID:** INCIDENT-SOP-013
**Version:** 1.0
**Last Updated:** February 22, 2026
**Owner:** CEO / DPO (Geoffrey Madu Jr.)
**Review Frequency:** Annually
**SOC 2 Criteria:** CC7.3, CC7.4, CC7.5 (System Operations - Incident Management)
**ISO 27001 Reference:** A.5.24-A.5.28 (Information security incident management)
**ISO 27701 Reference:** Clause 6.13 (PII breach management)
**Operationalizes:** Incident Response Policy (POL-005)

---

## 1. Purpose

This Standard Operating Procedure operationalizes Halogate's Incident Response Policy (POL-005) by defining detailed, step-by-step procedures for detecting, triaging, containing, eradicating, recovering from, and reviewing security incidents and data breaches. It ensures consistent, timely, and compliant handling of incidents across the Halogate privacy compliance platform.

---

## 2. Scope

This SOP applies to all security incidents affecting:

- Halogate production infrastructure and applications
- Customer data processed or stored within the Halogate platform
- Halogate corporate systems and employee data
- Third-party integrations and sub-processor services
- Web3/blockchain-specific security events (smart contract exploits, wallet compromises, on-chain data exposure)

---

## 3. Roles and Responsibilities

| Role                    | Person                      | Responsibilities                                                                                               |
| ----------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Incident Commander (IC) | Geoffrey Madu Jr. (CEO/DPO) | Overall coordination, severity determination, customer/regulatory communication, breach notification decisions |
| Technical Lead (TL)     | CTO                         | Technical investigation, containment execution, forensic evidence collection, system restoration               |
| Operations Lead (OL)    | Engineer                    | Monitoring, log analysis, system recovery, service validation, documentation                                   |

**Escalation Note:** In a 3-person organization, all team members may be involved in any P1/P2 incident. For P3/P4 incidents, the Operations Lead handles initial response with escalation as needed.

---

## 4. Incident Severity Classification

### 4.1 Severity Levels

| Priority | Severity | Definition                                                                         | Examples                                                                                                                                                             | Response Time       | Escalation                                      |
| -------- | -------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------- |
| **P1**   | Critical | Confirmed data breach, complete service outage, active attack in progress          | Customer PII exfiltrated; production down >30min; ransomware detected; credential compromise with confirmed data access                                              | Immediate (≤15 min) | All hands; CEO/DPO notified immediately         |
| **P2**   | High     | Security incident with potential data impact, degraded service affecting customers | Vulnerability actively exploited (no confirmed breach); service degraded >50%; unauthorized access attempt (partially successful); sub-processor breach notification | ≤1 hour             | CEO/DPO + CTO notified within 1 hour            |
| **P3**   | Medium   | Policy violation, minor security event, contained threat                           | Phishing email clicked (no compromise); unauthorized configuration change; policy violation detected; anomalous but contained activity                               | ≤4 hours            | CTO notified; CEO/DPO informed in daily standup |
| **P4**   | Low      | Informational, near-miss, minor anomaly                                            | Failed login attempts (brute force blocked); vulnerability scan detected (no exploitation); near-miss security event; training compliance gap                        | ≤24 hours           | Logged; reviewed in weekly security review      |

### 4.2 Severity Determination Matrix

| Factor                           | P1 (Critical)               | P2 (High)                      | P3 (Medium)       | P4 (Low)          |
| -------------------------------- | --------------------------- | ------------------------------ | ----------------- | ----------------- |
| Data exposure                    | Confirmed PII breach        | Potential PII exposure         | No PII involved   | No data impact    |
| Service availability             | Complete outage             | Degraded (>50% users affected) | Minor degradation | No impact         |
| Customer impact                  | Multiple customers affected | Single customer affected       | Internal only     | None              |
| Active attack                    | Ongoing, uncontained        | Ongoing, partially contained   | Contained         | Blocked/prevented |
| Regulatory notification required | Yes (GDPR/CCPA triggered)   | Likely                         | Unlikely          | No                |
| Financial impact                 | Significant (>$10K)         | Moderate ($1K-$10K)            | Minor (<$1K)      | None              |

**Rule:** If any single factor meets a higher severity level, the incident is classified at that higher level.

---

## 5. Detection and Reporting

### 5.1 Detection Sources

| Source                    | Monitoring Method                                             | Alert Channel                                         | Response Owner  |
| ------------------------- | ------------------------------------------------------------- | ----------------------------------------------------- | --------------- |
| Infrastructure monitoring | Replit deployment monitoring, application health checks       | Slack #security-alerts, email                         | Engineer (OL)   |
| Application logging       | Halogate platform audit logs, error monitoring                | Log aggregation dashboard                             | Engineer (OL)   |
| Security scanning         | Dependency vulnerability scanning (npm audit), SAST           | Automated alerts                                      | CTO (TL)        |
| Database monitoring       | PostgreSQL audit logging, query anomaly detection             | Automated alerts                                      | CTO (TL)        |
| Customer reports          | Support email (support@halogate.io), in-app reporting         | Support queue                                         | CEO/DPO (IC)    |
| Employee reports          | Internal observation, suspicious activity                     | Slack #security-incidents, email security@halogate.io | Any team member |
| Third-party notifications | Vendor breach notifications, security advisories              | Email to security@halogate.io                         | CEO/DPO (IC)    |
| Threat intelligence       | Industry alerts, CVE notifications, blockchain security feeds | Security mailing lists                                | CTO (TL)        |

### 5.2 Incident Reporting Procedure

**Any team member who identifies a potential security incident must:**

1. **Do not attempt to investigate independently** if the incident appears P1 or P2
2. Report immediately via Slack #security-incidents or email security@halogate.io
3. Include in the initial report:
   - Date and time of detection
   - How the incident was detected
   - Systems or data believed to be affected
   - Any actions already taken
   - Current status (ongoing, contained, resolved)
4. Do not discuss the incident outside the incident response team
5. Preserve any evidence (do not delete logs, emails, or files)

---

## 6. Incident Response Phases

### Phase 1: Detection (0-15 minutes for P1; 0-1 hour for P2)

**Objective:** Recognize, confirm, and classify the incident

**Procedure:**

1. **Receive alert or report** from detection source (Section 5.1)
2. **Initial assessment** (Operations Lead):
   - [ ] Confirm the event is a genuine security incident (not false positive)
   - [ ] Identify affected systems, services, and data types
   - [ ] Determine if customer data (PII) is potentially affected
   - [ ] Estimate number of affected records/users
   - [ ] Check if the incident is ongoing or historical
3. **Assign incident ID:** Format `INC-YYYY-MMDD-####` (e.g., INC-2026-0222-0001)
4. **Create incident record** in the Halogate platform incident response module
5. **Classify severity** using the Severity Determination Matrix (Section 4.2)
6. **Escalate** per notification matrix (Section 9.1)

### Phase 2: Triage (15 min - 1 hour for P1; 1-4 hours for P2)

**Objective:** Fully assess scope, confirm severity, and plan response

**Triage Assessment Checklist:**

- [ ] What type of incident is this? (data breach, malware, DDoS, insider threat, account compromise, other)
- [ ] What is the attack vector? (external, internal, vendor, unknown)
- [ ] What systems are affected? (production, staging, corporate, specific services)
- [ ] What data is at risk? (PII categories, volume, sensitivity level)
- [ ] Is the incident still active? (ongoing attack, continued data exfiltration)
- [ ] What is the blast radius? (single system, multiple systems, cross-customer)
- [ ] Are any regulatory notification thresholds triggered? (GDPR, CCPA, state laws)
- [ ] Are any customers affected? (which customers, which data)
- [ ] What is the business impact? (service availability, reputation, financial)
- [ ] Are any third-party vendors involved? (as attack vector or affected party)

**Severity Confirmation:**

- Re-evaluate initial severity classification based on triage findings
- Upgrade severity immediately if new information warrants it
- Document reasoning for severity classification or change

**Escalation Criteria:**

- Any confirmed PII breach: Escalate to P1 immediately
- Any ongoing, uncontained attack: Escalate to P1 immediately
- Customer-reported incident: Escalate to at least P2
- Vendor breach affecting Halogate data: Escalate to at least P2

### Phase 3: Containment (Concurrent with Triage for P1)

**Objective:** Limit incident scope and prevent further damage

#### 3a. Containment Strategies by Incident Type

**Data Breach:**

1. Identify and close the data exfiltration path immediately
2. Revoke compromised access credentials
3. Isolate affected database tables or storage
4. Enable enhanced logging on affected systems
5. Block suspicious IP addresses or user agents
6. If blockchain data exposed: Monitor on-chain activity for exploitation
7. Preserve database snapshots before any remediation changes

**Ransomware:**

1. Immediately isolate affected systems from the network
2. Do NOT pay ransom (Halogate policy)
3. Identify ransomware variant and attack vector
4. Check if encryption has spread to backup systems
5. Preserve encrypted files for potential future decryption
6. Verify backup integrity on isolated systems
7. Engage external incident response firm if needed

**DDoS Attack:**

1. Activate DDoS mitigation through hosting provider (Replit)
2. Enable rate limiting and IP blocking rules
3. Scale infrastructure if possible
4. Monitor for secondary attacks using DDoS as distraction
5. Communicate service status to customers
6. Document attack patterns for future prevention

**Insider Threat:**

1. Preserve audit logs before the subject is notified
2. Disable the subject's access credentials immediately
3. Review all actions taken by the subject in the last 90 days
4. Preserve email and communication records
5. Engage legal counsel before any confrontation
6. Document chain of custody for all evidence

**Account Compromise:**

1. Force password reset for compromised accounts
2. Revoke all active sessions
3. Review account activity logs for unauthorized actions
4. Check for persistence mechanisms (API keys, OAuth tokens)
5. Enable enhanced MFA requirements
6. Notify affected users
7. Check for lateral movement to other accounts

#### 3b. Short-Term vs. Long-Term Containment

| Phase                         | Actions                                                                        | Timeline         |
| ----------------------------- | ------------------------------------------------------------------------------ | ---------------- |
| **Immediate** (Short-term)    | Block attack vector, isolate systems, revoke credentials                       | Minutes to hours |
| **Stabilization** (Long-term) | Implement temporary controls, enhanced monitoring, partial service restoration | Hours to days    |

### Phase 4: Eradication (After containment confirmed)

**Objective:** Remove the threat and close attack vectors

**Procedure:**

1. **Identify root cause:**
   - Analyze logs, forensic images, and evidence
   - Determine initial attack vector
   - Identify all compromised systems and accounts
   - Map the full scope of the attacker's activity

2. **Remove threat:**
   - [ ] Remove malware, backdoors, or unauthorized code
   - [ ] Patch exploited vulnerabilities
   - [ ] Reset all potentially compromised credentials
   - [ ] Revoke and re-issue API keys and tokens
   - [ ] Remove unauthorized accounts or access
   - [ ] Update firewall rules and access controls

3. **Verify eradication:**
   - [ ] Scan all affected systems for remaining threats
   - [ ] Review logs for continued unauthorized activity
   - [ ] Confirm all attack vectors are closed
   - [ ] Test security controls are functioning correctly

### Phase 5: Recovery (After eradication verified)

**Objective:** Restore normal operations securely

**System Restoration Procedure:**

1. **Pre-restoration checks:**
   - [ ] Verify clean backup availability and integrity
   - [ ] Confirm eradication is complete (no remaining threats)
   - [ ] Review and update all security controls
   - [ ] Prepare enhanced monitoring for restored systems

2. **Restore systems:**
   - [ ] Restore from verified clean backups (if systems were compromised)
   - [ ] Apply all security patches and updates
   - [ ] Re-configure security controls with hardened settings
   - [ ] Restore services in priority order:
     1. Core infrastructure (database, hosting)
     2. Authentication and access control
     3. Core application functionality
     4. Non-critical features and integrations

3. **Data integrity verification:**
   - [ ] Compare restored data against backup checksums
   - [ ] Verify database integrity (referential integrity, record counts)
   - [ ] Check for data corruption or unauthorized modifications
   - [ ] Validate encryption keys are intact and functional
   - [ ] Test crypto-shredding capabilities

4. **Service validation:**
   - [ ] Run application health checks
   - [ ] Verify all API endpoints are functioning correctly
   - [ ] Test customer-facing functionality
   - [ ] Confirm monitoring and alerting is operational
   - [ ] Verify audit logging is capturing all events
   - [ ] Run automated test suite

5. **Gradual restoration:**
   - [ ] Restore service to internal users first
   - [ ] Monitor for anomalies during initial restoration period (minimum 2 hours)
   - [ ] Restore service to customers in phases if multiple customers affected
   - [ ] Maintain enhanced monitoring for minimum 72 hours post-restoration

### Phase 6: Post-Incident Review (Within 5 business days of resolution)

**Objective:** Learn from the incident and improve defenses

**Post-Incident Review Meeting:**

- **Attendees:** All incident response team members (CEO/DPO, CTO, Engineer)
- **Timing:** Within 5 business days of incident resolution (P1/P2); within 10 business days (P3/P4)
- **Duration:** 1-2 hours

**Lessons Learned Template:**

```
INCIDENT POST-MORTEM REPORT
===========================
Incident ID: INC-YYYY-MMDD-####
Severity: P1/P2/P3/P4
Date of Occurrence: [Date]
Date of Detection: [Date]
Date of Resolution: [Date]
Total Duration: [Hours/Days]
Report Author: [Name]
Review Date: [Date]

1. INCIDENT SUMMARY
   Brief description of what happened.

2. TIMELINE
   [Timestamp] - Event/action taken
   [Timestamp] - Event/action taken
   ...

3. ROOT CAUSE ANALYSIS (5 Whys)
   Why #1: [First-level cause]
   Why #2: [Second-level cause]
   Why #3: [Third-level cause]
   Why #4: [Fourth-level cause]
   Why #5: [Root cause]

4. IMPACT ASSESSMENT
   - Systems affected: [List]
   - Data affected: [Types and volume]
   - Customers affected: [Count and names]
   - Service downtime: [Duration]
   - Financial impact: [Estimate]
   - Regulatory implications: [Yes/No, details]

5. WHAT WENT WELL
   - [Positive aspects of the response]

6. WHAT COULD BE IMPROVED
   - [Areas for improvement]

7. CORRECTIVE ACTIONS
   | Action | Owner | Deadline | Status |
   |--------|-------|----------|--------|
   | [Action 1] | [Name] | [Date] | Pending |
   | [Action 2] | [Name] | [Date] | Pending |

8. POLICY/PROCEDURE UPDATES REQUIRED
   - [List any SOPs, policies, or runbooks that need updating]

9. TRAINING NEEDS IDENTIFIED
   - [Any training gaps identified]

10. SIGN-OFF
    Incident Commander: _____________ Date: _____
    Technical Lead: _____________ Date: _____
    Operations Lead: _____________ Date: _____
```

**Corrective Action Tracking:**

- All corrective actions logged in the Halogate platform
- Assigned owner and deadline for each action
- P1 corrective actions: Complete within 30 days
- P2 corrective actions: Complete within 60 days
- P3/P4 corrective actions: Complete within 90 days
- CEO/DPO reviews corrective action status weekly until completion

---

## 7. Evidence Preservation

### 7.1 Chain of Custody Requirements

All evidence must maintain an unbroken chain of custody:

| Requirement | Procedure                                                                     |
| ----------- | ----------------------------------------------------------------------------- |
| Collection  | Document who collected what, when, where, and how                             |
| Labeling    | Each evidence item tagged with incident ID, date, collector name, description |
| Storage     | Stored in designated secure evidence storage (encrypted, access-controlled)   |
| Access      | Only incident response team members may access evidence; all access logged    |
| Transfer    | Document any evidence transfer between team members with signatures           |
| Retention   | P1/P2 evidence retained for minimum 7 years; P3/P4 for minimum 3 years        |

### 7.2 Evidence Collection Procedures

**Forensic Imaging:**

1. Create bit-for-bit forensic images of affected systems before any remediation
2. Use write-blockers or read-only access when imaging storage
3. Generate and record hash values (SHA-256) of all forensic images
4. Store forensic images on separate, secured storage
5. Document imaging process including tools used and operator

**Log Preservation:**

1. Immediately export and archive the following logs:
   - [ ] Application logs (Halogate platform)
   - [ ] Database audit logs (PostgreSQL)
   - [ ] Authentication logs (login attempts, MFA events)
   - [ ] API access logs (all endpoints)
   - [ ] Infrastructure logs (hosting provider)
   - [ ] Network traffic logs (if available)
   - [ ] Email server logs (if email-related incident)
2. Export logs covering the period from 90 days before detection through current time
3. Store exported logs in tamper-evident storage with hash verification
4. Maintain original log sources unmodified until forensic review is complete

**Digital Evidence:**

- Screenshots of relevant system states
- Configuration files at time of incident
- Malware samples (if applicable, stored in isolated environment)
- Communication records related to the incident
- Blockchain transaction records (if Web3-related incident)

---

## 8. Breach Notification Requirements by Jurisdiction

### 8.1 GDPR (EU/EEA Data Subjects)

| Requirement                            | Detail                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Supervisory Authority Notification** | Within 72 hours of becoming aware of a personal data breach                                                        |
| **Threshold**                          | Unless the breach is unlikely to result in a risk to rights and freedoms                                           |
| **Content**                            | Nature of breach, categories/approximate number of data subjects, DPO contact, likely consequences, measures taken |
| **Data Subject Notification**          | Without undue delay if high risk to rights and freedoms                                                            |
| **Documentation**                      | All breaches documented regardless of notification requirement                                                     |
| **Halogate Role**                      | As processor: Notify controller (customer) without undue delay; assist with their notification obligations         |

### 8.2 CCPA/CPRA (California Residents)

| Requirement                 | Detail                                                                       |
| --------------------------- | ---------------------------------------------------------------------------- |
| **Individual Notification** | In the most expedient time possible and without unreasonable delay           |
| **AG Notification**         | Required if breach affects >500 California residents                         |
| **Threshold**               | Unauthorized access to unencrypted personal information                      |
| **Content**                 | Nature of breach, categories of information, what entity is doing about it   |
| **Halogate Role**           | Assist customers with their notification obligations; provide breach details |

### 8.3 Texas Breach Notification (HB 4390 / Business & Commerce Code 521.053)

| Requirement                 | Detail                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| **Individual Notification** | Without unreasonable delay (no later than 60 days)                                            |
| **AG Notification**         | Required if breach affects ≥250 Texas residents                                               |
| **Threshold**               | Unauthorized acquisition of computerized data that compromises sensitive personal information |
| **Halogate Role**           | Halogate is headquartered in Dallas, Texas; must comply directly and assist customers         |

### 8.4 Other Jurisdictions

| Jurisdiction     | Notification Timeline            | Authority | Threshold                            |
| ---------------- | -------------------------------- | --------- | ------------------------------------ |
| LGPD (Brazil)    | Within "reasonable time" to ANPD | ANPD      | Risk to data subjects                |
| PDPA (Singapore) | Within 3 days to PDPC            | PDPC      | Significant harm or ≥500 individuals |
| PIPEDA (Canada)  | As soon as feasible to OPC       | OPC       | Real risk of significant harm        |
| UK GDPR          | Within 72 hours to ICO           | ICO       | Same as EU GDPR                      |

### 8.5 Notification Decision Flowchart

```
Incident Confirmed as Data Breach
    ↓
Is personal data (PII) affected?
    ├── No → Document incident; no breach notification required
    ↓ Yes
    ↓
Is Halogate a data processor for this data?
    ├── Yes → Notify data controller (customer) without undue delay
    │         Assist customer with their notification obligations
    ↓ No (Halogate is controller)
    ↓
Is there a risk to rights and freedoms of data subjects?
    ├── No → Document reasoning; no supervisory authority notification
    ↓ Yes
    ↓
Notify supervisory authority within 72 hours (GDPR)
    ↓
Is there a HIGH risk to rights and freedoms?
    ├── No → No individual notification required
    ↓ Yes
    ↓
Notify affected data subjects without undue delay
    ↓
Check jurisdiction-specific requirements (Section 8.1-8.4)
    ↓
Document all decisions and notifications in incident record
```

### 8.6 Law Enforcement Coordination

**When to involve law enforcement:**

- Confirmed criminal activity (hacking, ransomware, fraud)
- Suspected insider threat involving theft
- Incidents involving potential state-sponsored actors
- As required by regulatory obligations

**Procedure:**

1. CEO/DPO makes decision to involve law enforcement
2. Contact local FBI field office (Dallas) for cyber incidents
3. Do not disclose customer PII to law enforcement without legal basis
4. Coordinate evidence sharing with legal counsel
5. Document all law enforcement interactions
6. Notify affected customers that law enforcement is involved (unless instructed otherwise)

---

## 9. Communication Plan

### 9.1 Internal Notification Matrix

| Severity | Who is Notified                           | Timing                | Method                                 | Updates                          |
| -------- | ----------------------------------------- | --------------------- | -------------------------------------- | -------------------------------- |
| **P1**   | All team members (CEO/DPO, CTO, Engineer) | Immediately (≤15 min) | Phone call + Slack #security-incidents | Every 30 minutes until contained |
| **P2**   | CEO/DPO + CTO                             | Within 1 hour         | Slack #security-incidents + email      | Every 2 hours until contained    |
| **P3**   | CTO (primary); CEO/DPO (informed)         | Within 4 hours        | Slack #security-incidents              | Daily until resolved             |
| **P4**   | Logged in incident system                 | Within 24 hours       | Incident management platform           | Weekly review                    |

### 9.2 Customer Notification (Per DPA Terms)

**Timeline:** Per individual DPA terms (Halogate standard: within 48 hours of confirmation)

**Initial Customer Notification Content:**

1. Description of the incident (nature, scope)
2. Date and time of discovery
3. Types of data potentially affected
4. Measures taken to contain and remediate
5. Recommended actions for the customer
6. Halogate's DPO contact information
7. Expected timeline for updates

**Communication Template:**

```
Subject: Security Incident Notification - [INC-ID]

Dear [Customer Name],

We are writing to inform you of a security incident affecting the
Halogate platform that may impact your data.

INCIDENT SUMMARY
- Date Discovered: [Date]
- Nature of Incident: [Brief description]
- Data Potentially Affected: [Data categories]
- Current Status: [Contained/Under Investigation/Resolved]

ACTIONS TAKEN
- [List of containment and remediation actions]

RECOMMENDED CUSTOMER ACTIONS
- [Specific recommendations]

We are committed to full transparency and will provide updates as our
investigation progresses. Our next update will be provided by [Date].

For questions or concerns, please contact:
Geoffrey Madu Jr., Data Protection Officer
Email: privacy@halogate.io
Phone: [DPO direct line]

Incident Reference: [INC-ID]

Sincerely,
Geoffrey Madu Jr.
CEO & Data Protection Officer
Halogate
```

**Ongoing Updates:**

- P1: Daily updates until resolution
- P2: Updates every 48 hours until resolution
- Final incident summary provided within 10 business days of resolution

### 9.3 Regulatory Notification

**Responsibility:** CEO/DPO (Geoffrey Madu Jr.)

**Procedure:**

1. Determine if regulatory notification is required (Section 8)
2. Prepare notification using regulator-specific forms/templates
3. Submit within required timeline (72 hours for GDPR)
4. Maintain copy of all regulatory submissions
5. Respond to follow-up inquiries from regulators
6. Update customers on regulatory notifications made on their behalf

---

## 10. Tabletop Exercise Program

### 10.1 Exercise Schedule

| Quarter      | Scenario Theme                                 | Participants                         | Duration |
| ------------ | ---------------------------------------------- | ------------------------------------ | -------- |
| Q1 (January) | Data breach via compromised credentials        | All team (CEO/DPO, CTO, Engineer)    | 2 hours  |
| Q2 (April)   | Ransomware attack on production infrastructure | All team                             | 2 hours  |
| Q3 (July)    | Sub-processor breach affecting customer data   | All team + vendor contact simulation | 2 hours  |
| Q4 (October) | Insider threat / unauthorized data access      | All team                             | 2 hours  |

### 10.2 Exercise Structure

**Pre-Exercise (1 week before):**

1. Exercise facilitator (rotates quarterly) prepares scenario
2. Distribute scenario brief to participants (high-level only)
3. Confirm participant availability
4. Prepare injects (escalating scenario elements introduced during exercise)

**During Exercise:**

| Phase        | Duration | Activity                                                                              |
| ------------ | -------- | ------------------------------------------------------------------------------------- |
| Introduction | 10 min   | Scenario presentation, ground rules, objectives                                       |
| Inject 1     | 20 min   | Initial incident detection; team discusses response                                   |
| Inject 2     | 20 min   | Escalation (e.g., data confirmed exposed); team discusses containment                 |
| Inject 3     | 20 min   | Complication (e.g., media inquiry, regulatory deadline); team discusses communication |
| Inject 4     | 20 min   | Resolution phase; team discusses recovery and lessons learned                         |
| Debrief      | 30 min   | What went well, what needs improvement, action items                                  |

**Participant Roles During Exercise:**

| Role                         | Exercise Responsibility                                                  |
| ---------------------------- | ------------------------------------------------------------------------ |
| Incident Commander (CEO/DPO) | Lead response decisions, communication, regulatory notification          |
| Technical Lead (CTO)         | Technical investigation, containment, eradication decisions              |
| Operations Lead (Engineer)   | System status, monitoring, recovery procedures                           |
| Facilitator (rotates)        | Present scenario, introduce injects, guide discussion, document findings |

### 10.3 Exercise Documentation

Each tabletop exercise produces:

1. **Exercise Summary Report:**
   - Scenario description
   - Participant list
   - Timeline of decisions made
   - Key discussion points
   - Gaps identified
2. **Action Items:**
   - Specific improvements with owners and deadlines
   - Policy or SOP updates required
   - Training needs identified
3. **Metrics:**
   - Time to initial response decision
   - Time to containment decision
   - Notification timeline compliance
   - Percentage of checklist items addressed
4. Filed in the Halogate platform as audit evidence

### 10.4 Sample Scenario: Q1 - Credential Compromise

```
TABLETOP EXERCISE SCENARIO
===========================
Title: "The Phantom Login"
Date: [Scheduled Q1 Date]
Facilitator: [Rotating team member]

BACKGROUND:
On a Monday morning, the Halogate monitoring system detects
multiple API calls from an unfamiliar IP address using valid
admin credentials. The calls accessed customer data endpoints.

INJECT 1 (T+0 min):
Alert received: 47 API calls from IP 185.x.x.x in the last
2 hours using the CTO's API key. Calls accessed /api/customers
and /api/data-inventory endpoints.

Discussion Points:
- How do you confirm this is an incident?
- What is the initial severity classification?
- What are your immediate containment actions?

INJECT 2 (T+20 min):
Investigation reveals the API key was exposed in a public
GitHub repository 3 days ago. Logs show data for 12 customers
was accessed including email addresses and company names.

Discussion Points:
- Has the severity changed?
- What customer data was exposed?
- What containment actions are needed now?

INJECT 3 (T+40 min):
A customer emails asking about unusual activity they noticed
in their audit logs. Additionally, 3 of the 12 affected
customers are EU-based companies (GDPR applies).

Discussion Points:
- How do you handle the customer inquiry?
- What are the GDPR notification obligations?
- Draft the customer notification.

INJECT 4 (T+60 min):
Containment is complete. The API key has been revoked and
rotated. All affected customers have been identified.
Recovery is underway.

Discussion Points:
- What are the recovery steps?
- What corrective actions prevent recurrence?
- What is the post-incident review timeline?
```

---

## 11. Integration with Halogate Platform

### 11.1 Incident Response Module

The Halogate platform provides:

- **Incident Registry:** Centralized log of all incidents with ID, severity, status, timeline
- **Response Workflow:** Guided checklists matching this SOP's procedures
- **Communication Templates:** Pre-built notification templates for customers and regulators
- **Evidence Repository:** Secure storage for forensic evidence with chain of custody tracking

### 11.2 Audit Logging

- All incident response actions logged with timestamp, actor, and action description
- Tamper-evident audit trail for regulatory and SOC 2 evidence
- Searchable log archive for historical incident analysis
- Integration with Halogate's compliance reporting for audit packages

### 11.3 Breach Notification Tracking

- **Notification Deadlines:** Automated calculation of notification deadlines by jurisdiction
- **Notification Status:** Track sent/pending/overdue notifications for each affected jurisdiction
- **Customer DPA Terms:** Stored DPA notification requirements per customer for automatic timeline calculation
- **Regulatory Submission Records:** Filed copies of all regulatory notifications with confirmation receipts

---

## 12. Metrics and Reporting

### 12.1 Incident Response KPIs

| Metric                             | Target                              | Measurement                            | Owner   |
| ---------------------------------- | ----------------------------------- | -------------------------------------- | ------- |
| Mean Time to Detect (MTTD)         | P1: ≤15 min; P2: ≤1 hour            | Detection timestamp vs. incident start | CTO     |
| Mean Time to Contain (MTTC)        | P1: ≤2 hours; P2: ≤8 hours          | Containment confirmed timestamp        | CTO     |
| Mean Time to Resolve (MTTR)        | P1: ≤24 hours; P2: ≤72 hours        | Resolution timestamp                   | CEO/DPO |
| Customer notification compliance   | 100% within DPA timelines           | Notification timestamp vs. deadline    | CEO/DPO |
| Regulatory notification compliance | 100% within statutory timelines     | Submission timestamp vs. deadline      | CEO/DPO |
| Post-incident review completion    | 100% within 5 business days (P1/P2) | Review date vs. resolution date        | CEO/DPO |
| Corrective action completion rate  | 100% within assigned deadlines      | Action completion tracking             | CEO/DPO |
| Tabletop exercise completion       | 4 per year (quarterly)              | Exercise records                       | CEO/DPO |
| Repeat incident rate               | 0% (same root cause)                | Root cause comparison                  | CTO     |

### 12.2 Monthly Incident Report

Produced by the CEO/DPO and reviewed in monthly security review:

1. Total incidents by severity (P1-P4)
2. Incidents by type (breach, malware, DDoS, insider, account compromise, other)
3. MTTD, MTTC, MTTR trends
4. Open corrective actions and status
5. Notification compliance metrics
6. Upcoming tabletop exercise schedule
7. Lessons learned summary

---

## 13. Related Documents

| Document                        | ID               | Relationship                            |
| ------------------------------- | ---------------- | --------------------------------------- |
| Incident Response Policy        | POL-005          | Parent policy                           |
| Information Security Policy     | POL-001          | Security framework                      |
| Data Protection Policy          | POL-004          | Data handling during incidents          |
| Vendor Management Policy        | POL-006          | Vendor incident coordination            |
| Business Continuity Policy      | POL-008          | Service restoration                     |
| DSR Verification SOP            | DSR-SOP-001      | Handling DSARs resulting from breaches  |
| Crypto-Shredding SOP            | DSR-SOP-002      | Data destruction post-incident          |
| Security Awareness Training SOP | SECURITY-SOP-006 | Incident response training requirements |
| Vendor Assessment Execution SOP | VENDOR-SOP-012   | Vendor incident response assessment     |

---

## Document Control

| Version | Date              | Author            | Changes         |
| ------- | ----------------- | ----------------- | --------------- |
| 1.0     | February 22, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review:** February 2027
**Document Classification:** Internal - Confidential
