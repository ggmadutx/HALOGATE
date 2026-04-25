# GOV-022: Business Continuity Plan (BCP)

| Field                        | Value                                           |
| ---------------------------- | ----------------------------------------------- |
| **Document ID**              | GOV-022                                         |
| **Version**                  | 1.0                                             |
| **Classification**           | Internal                                        |
| **Owner**                    | CEO / Founder                                   |
| **Approver**                 | CEO / Founder                                   |
| **Effective Date**           | March 10, 2026                                  |
| **Next Review Date**         | September 10, 2026                              |
| **ISO 27001:2022 Reference** | A.5.29 - Information security during disruption |

---

## 1. Purpose

This Business Continuity Plan (BCP) establishes procedures for maintaining and restoring critical business operations of the Halogate platform following a disruptive event. It ensures the organization can continue to deliver privacy compliance services to customers with minimal interruption, protecting customer data and maintaining regulatory obligations.

## 2. Scope

This plan covers:

- The Halogate SaaS platform and all supporting infrastructure
- All AWS cloud services (S3, KMS, SES, CloudFront, Lambda, Step Functions, EventBridge, SNS, WAF, Macie, GuardDuty, Security Hub, Config, Inspector)
- PostgreSQL database and all customer data
- Authentication and authorization systems
- API endpoints and integrations
- Internal team operations (3-person remote-first team)
- Third-party service dependencies

## 3. Business Impact Analysis (BIA)

### 3.1 Critical Services and Impact Assessment

| Service                        | Business Impact                                                             | Maximum Tolerable Downtime | Revenue Impact                      | Regulatory Impact                                |
| ------------------------------ | --------------------------------------------------------------------------- | -------------------------- | ----------------------------------- | ------------------------------------------------ |
| Platform Availability (Web UI) | High - Customers cannot access compliance dashboards, policies, or controls | 4 hours                    | Direct - SLA breach potential       | Customers may miss compliance deadlines          |
| Customer Data Access           | Critical - Compliance data, audit trails, policies inaccessible             | 1 hour                     | Direct - Contract breach            | Data availability obligations under GDPR Art. 32 |
| Authentication System          | High - No user can access the platform                                      | 2 hours                    | Indirect - All services unavailable | Access control requirements (ISO 27001 A.8.5)    |
| API Endpoints                  | High - Integrations with customer systems fail                              | 4 hours                    | Direct - Integration SLA breach     | Automated compliance workflows interrupted       |
| Email Services (SES)           | Medium - Notifications, alerts, DSAR responses delayed                      | 8 hours                    | Indirect - Customer communication   | Breach notification timelines (72-hour GDPR)     |
| Audit Logging                  | Critical - Compliance evidence generation stops                             | 1 hour                     | Indirect - Audit gap                | Continuous monitoring requirement                |
| BYOK Key Management            | Critical - Customer encryption keys inaccessible                            | 1 hour                     | Direct - Data inaccessible          | Encryption availability obligations              |
| Breach Sentinel Monitoring     | High - Automated threat detection stops                                     | 2 hours                    | Indirect - Security gap             | Continuous monitoring requirement                |

### 3.2 Recovery Objectives

| Component                            | RTO (Recovery Time Objective) | RPO (Recovery Point Objective)                  | Justification                                                                                |
| ------------------------------------ | ----------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------- |
| PostgreSQL Database                  | < 1 hour                      | < 15 minutes (continuous replication)           | Customer compliance data is mission-critical; continuous WAL replication minimizes data loss |
| Platform Application                 | < 4 hours                     | N/A (stateless, deployed from repository)       | Application is stateless; recovery is redeployment from Git                                  |
| Authentication System                | < 2 hours                     | < 15 minutes                                    | Users blocked from all services when auth is down                                            |
| API Endpoints                        | < 4 hours                     | N/A (stateless)                                 | Customer integrations depend on API availability                                             |
| File Storage (S3)                    | < 1 hour                      | < 1 hour                                        | S3 cross-region replication provides near-real-time copies                                   |
| KMS / BYOK Keys                      | < 1 hour                      | Zero (keys stored in AWS KMS with multi-region) | Key loss would render all encrypted data inaccessible                                        |
| Email (SES)                          | < 8 hours                     | N/A                                             | Queue-based; messages retry automatically                                                    |
| Monitoring (GuardDuty, Security Hub) | < 4 hours                     | < 1 hour                                        | Security monitoring gap must be minimized                                                    |

### 3.3 Dependencies and Single Points of Failure

| Dependency               | Type           | Risk Level | Mitigation                                                        |
| ------------------------ | -------------- | ---------- | ----------------------------------------------------------------- |
| AWS Cloud Platform       | Infrastructure | Medium     | Multi-AZ deployment; documented procedures for region failover    |
| PostgreSQL (Neon-backed) | Database       | High       | Continuous replication, automated backups, point-in-time recovery |
| GitHub Repository        | Source Code    | Low        | Local clones on all developer machines; code is recoverable       |
| DNS Provider             | Networking     | Medium     | Low TTL settings; documented failover procedures                  |
| Replit Auth              | Authentication | Medium     | Session persistence; documented fallback procedures               |
| npm Registry             | Dependencies   | Low        | Package-lock.json ensures reproducible builds; cached locally     |
| AWS KMS                  | Encryption     | High       | Multi-region key replication; key metadata documented offline     |

## 4. Disaster Scenarios and Response Procedures

### 4.1 Scenario 1: Cloud Provider Outage (AWS Regional Failure)

**Probability:** Low | **Impact:** Critical

**Detection:**

- AWS Health Dashboard alerts
- CloudWatch alarms triggering
- GuardDuty/Security Hub notifications
- Customer reports of platform unavailability

**Response Procedure:**

1. [ ] Incident Commander (CEO) acknowledges the outage and initiates BCP
2. [ ] Verify scope of outage via AWS Health Dashboard and status.aws.amazon.com
3. [ ] Assess which services are affected (compute, storage, database, networking)
4. [ ] Activate customer communication plan (Section 6)
5. [ ] If outage is single-AZ: AWS auto-recovery handles failover
6. [ ] If outage is regional (>2 hours estimated):
   - Initiate cross-region recovery from ICT Continuity Plan (GOV-023)
   - Deploy application to backup region from Git repository
   - Restore database from most recent cross-region replica
   - Update DNS to point to backup region
7. [ ] Monitor recovery and validate data integrity
8. [ ] Post-recovery: verify audit log continuity
9. [ ] Document incident for post-incident review (GOV-026)

**Recovery Target:** Platform operational within 4 hours of decision to failover

### 4.2 Scenario 2: Database Failure

**Probability:** Low-Medium | **Impact:** Critical

**Detection:**

- Database connection pool monitoring alerts
- Circuit breaker pattern triggers
- Application health check failures
- Automated alerting from database monitoring

**Response Procedure:**

1. [ ] Incident Commander assesses database failure type (corruption, connectivity, hardware)
2. [ ] Check database provider (Neon) status page for known issues
3. [ ] If connectivity issue:
   - Restart application database connections
   - Verify network/security group configuration
4. [ ] If data corruption:
   - Initiate point-in-time recovery to last known good state (RPO < 15 minutes)
   - Validate recovered data integrity using checksums
5. [ ] If complete database loss:
   - Restore from most recent automated backup
   - Apply WAL logs to minimize data loss
   - Validate all tenant data isolation post-recovery
6. [ ] Verify audit log integrity after recovery
7. [ ] Notify affected customers if data loss exceeds RPO
8. [ ] Document incident for post-incident review

**Recovery Target:** Database operational within 1 hour

### 4.3 Scenario 3: DDoS Attack

**Probability:** Medium | **Impact:** High

**Detection:**

- AWS WAF alerts on anomalous traffic patterns
- CloudFront origin request spike alerts
- GuardDuty network anomaly detection
- Application response time degradation

**Response Procedure:**

1. [ ] Incident Commander acknowledges DDoS detection alert
2. [ ] Verify attack via AWS WAF and CloudFront metrics
3. [ ] Enable AWS Shield Advanced protections (if not already active)
4. [ ] Activate WAF rate-limiting rules:
   - Geographic blocking if attack originates from specific regions
   - IP reputation-based blocking
   - Request rate limiting per IP
5. [ ] If application-layer attack:
   - Activate additional CloudFront caching rules
   - Scale Lambda/compute resources
   - Enable bot detection rules
6. [ ] Monitor attack mitigation effectiveness
7. [ ] If attack persists >1 hour:
   - Engage AWS DDoS Response Team (DRT) via support case
   - Consider IP allowlisting for critical customers
8. [ ] Post-mitigation: analyze attack patterns for WAF rule improvements
9. [ ] Document incident for post-incident review

**Recovery Target:** Mitigation active within 30 minutes; full service within 2 hours

### 4.4 Scenario 4: Key Personnel Unavailability

**Probability:** Medium | **Impact:** High (3-person team)

**Detection:**

- Team member unresponsive for >4 hours during business hours
- Planned leave without coverage arrangement
- Medical or personal emergency

**Response Procedure:**

1. [ ] Remaining team members assess impact based on unavailable person's role
2. [ ] Activate knowledge transfer documentation:
   - All system credentials stored in shared secrets management (AWS Secrets Manager)
   - Infrastructure-as-code enables any team member to deploy
   - Runbooks documented for all critical operations
3. [ ] Redistribute critical responsibilities:

| If Unavailable    | Critical Functions                                           | Covered By                 | Compensating Control                                |
| ----------------- | ------------------------------------------------------------ | -------------------------- | --------------------------------------------------- |
| CEO/Founder       | Security decisions, customer escalations, regulatory contact | CTO + automated monitoring | Pre-approved incident response procedures           |
| CTO/Lead Engineer | Infrastructure management, deployment, database admin        | CEO + IaC automation       | Automated deployment pipelines, documented runbooks |
| Engineer          | Feature development, bug fixes, monitoring                   | CTO + automated alerting   | Automated testing, CI/CD pipeline                   |

4. [ ] If unavailability exceeds 5 business days:
   - Engage pre-identified contractor from approved contractor list
   - Contractor undergoes expedited security onboarding (GOV-019)
   - Limit contractor access to minimum necessary (principle of least privilege)
5. [ ] Document coverage arrangements and any decisions made

**Recovery Target:** Continuity of critical operations within 4 hours

### 4.5 Scenario 5: Ransomware Attack

**Probability:** Low-Medium | **Impact:** Critical

**Detection:**

- GuardDuty malware findings
- Unusual encryption activity on S3 buckets (Macie alerts)
- File system anomalies
- Unauthorized IAM activity alerts

**Response Procedure:**

1. [ ] Incident Commander declares security incident
2. [ ] IMMEDIATELY isolate affected systems:
   - Revoke compromised IAM credentials
   - Isolate affected compute instances (modify security groups)
   - Disable affected S3 bucket access
3. [ ] Assess scope of encryption/compromise:
   - Identify affected data stores
   - Determine lateral movement via CloudTrail logs
   - Check BYOK key integrity in KMS
4. [ ] DO NOT pay ransom (organizational policy)
5. [ ] Initiate recovery from clean backups:
   - Verify backup integrity (backups stored in separate AWS account)
   - Restore database from point-in-time recovery (pre-compromise)
   - Redeploy application from verified Git repository
   - Restore S3 data from cross-region replicas
6. [ ] Rebuild compromised infrastructure from IaC templates
7. [ ] Conduct forensic analysis:
   - Preserve CloudTrail, VPC Flow Logs, GuardDuty findings
   - Identify initial attack vector
   - Document timeline of compromise
8. [ ] Notify authorities (see GOV-029 Authority Contact Register)
9. [ ] Notify affected customers within 72 hours if personal data compromised
10. [ ] Full post-incident review (GOV-026)

**Recovery Target:** Clean systems operational within 4 hours; forensics within 48 hours

### 4.6 Scenario 6: Data Breach

**Probability:** Low-Medium | **Impact:** Critical

**Detection:**

- Breach Sentinel automated monitoring alerts
- GuardDuty unauthorized access findings
- Security Hub compliance drift detection
- Unusual data exfiltration patterns (Macie, VPC Flow Logs)
- Customer or third-party notification

**Response Procedure:**

1. [ ] Incident Commander activates Breach Response Team (entire 3-person team)
2. [ ] Contain the breach:
   - Revoke compromised credentials immediately
   - Block suspicious IP addresses via WAF
   - Rotate affected encryption keys via KMS
   - Enable additional logging on affected systems
3. [ ] Assess breach scope:
   - What data was accessed/exfiltrated?
   - Which tenants are affected? (multi-tenant isolation check)
   - Duration of unauthorized access (CloudTrail analysis)
   - Data classification of affected records
4. [ ] Regulatory notification assessment:
   - If EU personal data: GDPR Art. 33 - notify supervisory authority within 72 hours
   - If US personal data: State breach notification laws (varies by state)
   - If blockchain/financial data: Relevant financial regulator notification
5. [ ] Customer notification:
   - Notify affected customers within 48 hours of confirmed breach
   - Provide details: what data, what happened, what we're doing, what they should do
   - Offer support and remediation
6. [ ] Evidence preservation:
   - Preserve all logs, alerts, and forensic data
   - Document chain of custody for evidence
7. [ ] Remediation:
   - Patch vulnerability that enabled breach
   - Implement additional controls to prevent recurrence
   - Update security monitoring rules
8. [ ] Full post-incident review (GOV-026) within 10 business days

**Recovery Target:** Containment within 1 hour; regulatory notification within 72 hours

## 5. Roles and Responsibilities During Crisis

### 5.1 BCP Activation Authority

The CEO/Founder has sole authority to activate the Business Continuity Plan. In the CEO's absence, the CTO has delegated authority.

### 5.2 Crisis Team Roles

| Role                | Primary     | Backup   | Responsibilities                                                           |
| ------------------- | ----------- | -------- | -------------------------------------------------------------------------- |
| Incident Commander  | CEO/Founder | CTO      | Overall crisis coordination, stakeholder communication, decision authority |
| Technical Lead      | CTO         | Engineer | Technical assessment, recovery execution, system restoration               |
| Operations Lead     | Engineer    | CTO      | Monitoring, customer support triage, evidence preservation                 |
| Communications Lead | CEO/Founder | CTO      | Customer notifications, regulatory contact, status page updates            |

### 5.3 Escalation Matrix

| Severity                                        | Response Time                 | Escalation                                   |
| ----------------------------------------------- | ----------------------------- | -------------------------------------------- |
| Critical (data breach, total platform outage)   | Immediate (within 15 minutes) | All team members notified simultaneously     |
| High (partial outage, security incident)        | Within 30 minutes             | Incident Commander + Technical Lead          |
| Medium (degraded service, non-critical failure) | Within 2 hours                | Technical Lead assesses, escalates if needed |
| Low (minor issue, workaround available)         | Next business day             | Logged for regular review                    |

## 6. Communication Plan

### 6.1 Internal Communication

| When                           | Channel                  | Audience         | Content                                           |
| ------------------------------ | ------------------------ | ---------------- | ------------------------------------------------- |
| Incident detected              | Slack/Signal (encrypted) | All team members | Alert with initial assessment                     |
| Every 30 minutes during crisis | Slack/Signal             | All team members | Status update, actions taken, next steps          |
| Crisis resolved                | Email + Slack            | All team members | Resolution summary, post-incident review schedule |

### 6.2 Customer Communication

| When                                   | Channel                      | Audience               | Content                                                          |
| -------------------------------------- | ---------------------------- | ---------------------- | ---------------------------------------------------------------- |
| Within 1 hour of confirmed impact      | Platform status page + email | All affected customers | Acknowledgment, estimated impact, next update time               |
| Every 2 hours during incident          | Platform status page         | All customers          | Status update, progress toward resolution                        |
| Upon resolution                        | Email                        | All affected customers | Resolution confirmation, root cause summary, prevention measures |
| Post-incident (within 5 business days) | Email                        | Affected customers     | Detailed incident report, lessons learned, improvements          |

### 6.3 Regulatory Communication

| When                                     | Channel                     | Authority                                        | Content                                                                                            |
| ---------------------------------------- | --------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Within 72 hours of confirmed data breach | Formal written notification | Relevant supervisory authority (ICO, CNIL, etc.) | Nature of breach, categories of data, number of affected individuals, consequences, measures taken |
| As required                              | Formal correspondence       | Financial regulators (if applicable)             | Incident details per regulatory requirements                                                       |

**Regulatory contacts are maintained in GOV-029 Authority Contact Register.**

### 6.4 Communication Templates

Pre-approved communication templates are maintained for:

- Initial customer notification (confirmed incident)
- Status update (during incident)
- Resolution notification
- Regulatory breach notification (GDPR Art. 33/34)
- Post-incident summary report

Templates are stored in the platform's policy management system and reviewed quarterly.

## 7. Recovery Procedures

### 7.1 Recovery Priority Order

Recovery is performed in the following priority order to restore services systematically:

1. **Priority 1 (Immediate):** Database and data stores - customer data must be available first
2. **Priority 2 (Within 1 hour):** Authentication and authorization - users must be able to log in
3. **Priority 3 (Within 2 hours):** Core platform application - web UI and API endpoints
4. **Priority 4 (Within 4 hours):** Supporting services - email, monitoring, alerting
5. **Priority 5 (Within 8 hours):** Non-critical services - reporting, analytics, batch jobs

### 7.2 Recovery Validation Checklist

After recovery, the following must be validated before declaring the incident resolved:

- [ ] Database connectivity confirmed and query performance normal
- [ ] All tenant data accessible and tenant isolation verified
- [ ] Authentication system functional (test login with each role type)
- [ ] API endpoints responding within normal latency thresholds
- [ ] Audit logging operational and recording events
- [ ] BYOK key management accessible for all customer keys
- [ ] Breach Sentinel monitoring active and receiving events
- [ ] Circuit breaker patterns reset to closed state
- [ ] Email service functional (test notification delivery)
- [ ] Automated security scans operational
- [ ] No data integrity issues detected (checksum validation)
- [ ] CloudTrail, GuardDuty, and Security Hub operational

## 8. BCP Testing Schedule

### 8.1 Testing Cadence

| Test Type                       | Frequency                 | Next Scheduled | Participants     | Duration   |
| ------------------------------- | ------------------------- | -------------- | ---------------- | ---------- |
| Tabletop Exercise               | Quarterly                 | Q2 2026        | All team members | 2 hours    |
| Communication Test              | Quarterly (with tabletop) | Q2 2026        | All team members | 30 minutes |
| Database Recovery Test          | Semi-annually             | Q2 2026        | CTO + Engineer   | 2-4 hours  |
| Full Functional Test            | Annually                  | Q3 2026        | All team members | Full day   |
| Backup Restoration Verification | Monthly                   | Ongoing        | CTO (automated)  | 1 hour     |

### 8.2 Tabletop Exercise Format

Each quarterly tabletop exercise will:

1. Select a disaster scenario from Section 4
2. Walk through response procedures step-by-step
3. Identify gaps or outdated procedures
4. Update BCP documentation based on findings
5. Document exercise results and action items

### 8.3 Test Results Documentation

All BCP tests must be documented with:

- Date and participants
- Scenario tested
- Procedures followed
- Issues identified
- Corrective actions required
- Sign-off by Incident Commander

Test results are stored as evidence for ISO 27001 audit readiness.

## 9. Plan Maintenance

### 9.1 Review Schedule

- **Semi-annual review:** Full BCP review and update (next: August 2026)
- **After every incident:** Review relevant procedures and update as needed
- **After every test:** Incorporate lessons learned
- **After infrastructure changes:** Update dependencies and recovery procedures
- **After team changes:** Update roles and responsibilities

### 9.2 Change Log

| Date           | Version | Change Description   | Author      |
| -------------- | ------- | -------------------- | ----------- |
| March 10, 2026 | 1.0     | Initial BCP creation | CEO/Founder |

## 10. Related Documents

| Document                              | Reference       |
| ------------------------------------- | --------------- |
| ICT Continuity Plan                   | GOV-023         |
| Asset Register                        | GOV-024         |
| Segregation of Duties Matrix          | GOV-025         |
| Post-Incident Review Process          | GOV-026         |
| Authority Contact Register            | GOV-029         |
| Incident Response Plan                | Operational SOP |
| Risk Appetite Statement               | GOV-002         |
| Security Governance Committee Charter | GOV-001         |

## 11. ISO 27001:2022 Control Mapping

| Control | Description                                       | How This Document Addresses It                                                   |
| ------- | ------------------------------------------------- | -------------------------------------------------------------------------------- |
| A.5.29  | Information security during disruption            | This BCP defines procedures for maintaining security during and after disruption |
| A.5.30  | ICT readiness for business continuity             | Cross-referenced with GOV-023 ICT Continuity Plan                                |
| A.5.24  | Information security incident management planning | Incident response procedures integrated into disaster scenarios                  |
| A.5.26  | Response to information security incidents        | Step-by-step response procedures for each scenario                               |
| A.5.27  | Learning from information security incidents      | Post-incident review referenced (GOV-026)                                        |

---

## 12. Approval and Signature

| Role                 | Name          | Signature         | Date           |
| -------------------- | ------------- | ----------------- | -------------- |
| **Document Owner**   | CEO / Founder | Geoffrey Madu Jr. | March 10, 2026 |
| **Approver**         | CEO / Founder | Geoffrey Madu Jr. | March 10, 2026 |
| **Technical Review** | CTO           | Geoffrey Madu Jr. | March 10, 2026 |

**Approval Statement:** I have reviewed this Business Continuity Plan and confirm it accurately reflects Halogate's operational reality, recovery capabilities, and organizational structure. I authorize its implementation and commit to the testing schedule defined herein.

**CEO Signature:** Geoffrey Madu Jr.

**Date:** March 10, 2026

---

_This document is classified as Internal and must not be shared outside of Halogate without explicit CEO approval. It contains sensitive operational recovery procedures and infrastructure details._
