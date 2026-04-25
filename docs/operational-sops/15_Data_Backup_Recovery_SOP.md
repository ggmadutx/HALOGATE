# Data Backup & Recovery SOP

**Document ID:** BACKUP-SOP-015
**Version:** 1.0
**Last Updated:** February 22, 2026
**Owner:** CTO
**Review Frequency:** Annually
**SOC 2 Criteria:** A1.2 (Recovery Objectives), CC7.5 (System Recovery)
**ISO 27001 Reference:** A.8.13 (Information backup), A.8.14 (Redundancy of information processing facilities)

---

## 1. Purpose

This Standard Operating Procedure establishes the data backup and recovery procedures for the Halogate platform. It operationalizes the backup requirements defined in Policy POL-008 (Business Continuity Policy) §4, ensuring that all critical data is systematically backed up, verified, and recoverable within defined recovery time and recovery point objectives.

---

## 2. Scope

### 2.1 Backup Scope

| Data Category                    | Description                                                                                      | Classification | Backup Required                               |
| -------------------------------- | ------------------------------------------------------------------------------------------------ | -------------- | --------------------------------------------- |
| Production Database (PostgreSQL) | Customer compliance data, tenant configurations, user accounts, policies, controls, audit trails | Critical       | Yes - Full + Incremental + Transaction Log    |
| Application Configurations       | Environment variables, feature flags, deployment configurations                                  | High           | Yes - Version controlled + encrypted backup   |
| Encryption Keys                  | AWS KMS keys, BYOK customer keys, key metadata                                                   | Critical       | Yes - Separate backup, isolated from data     |
| Customer Evidence Files          | Uploaded compliance evidence, audit artifacts (object storage)                                   | High           | Yes - Cross-region replication                |
| Audit Logs                       | Platform audit trail, access logs, compliance event logs                                         | Critical       | Yes - Immutable backup                        |
| Code Repositories                | Application source code, Infrastructure-as-Code, runbooks                                        | High           | Yes - Git (distributed) + mirrored repository |

### 2.2 Out of Scope

- Transient session data (in-memory, not persisted)
- Build artifacts (reproducible from source code)
- Marketing website static content (reproducible from repository)

---

## 3. Backup Types and Schedule

### 3.1 Backup Schedule Matrix

| Backup Type            | Scope                                    | Schedule                           | Window        | Retention                          | Storage Location        |
| ---------------------- | ---------------------------------------- | ---------------------------------- | ------------- | ---------------------------------- | ----------------------- |
| Full Backup            | Complete PostgreSQL database             | Weekly (Sunday, 2:00 AM UTC)       | 2-hour window | 90 days                            | AWS S3 (primary region) |
| Incremental Backup     | Changed data since last full/incremental | Daily (2:00 AM UTC, Mon-Sat)       | 1-hour window | 30 days                            | AWS S3 (primary region) |
| Transaction Log Backup | PostgreSQL WAL (Write-Ahead Log)         | Continuous (15-minute intervals)   | Continuous    | 7 days                             | AWS S3 (primary region) |
| Cross-Region Replica   | Full database replica                    | Continuous (streaming replication) | Continuous    | Current + 24 hours of WAL          | AWS (secondary region)  |
| Cold Storage Archive   | Full database + evidence files           | Monthly (1st Sunday, 3:00 AM UTC)  | 4-hour window | 1 year (monthly), 7 years (annual) | AWS S3 Glacier          |
| Evidence Files         | Object storage snapshots                 | Daily (3:00 AM UTC)                | 1-hour window | 30 days                            | AWS S3 (cross-region)   |
| Code Repository        | Git mirror                               | On every push + daily sync         | Continuous    | Indefinite                         | Secondary Git host      |

### 3.2 Backup Type Definitions

**Full Backup:**

- Complete snapshot of the PostgreSQL database using `pg_dump` (logical) or AWS automated snapshot (physical)
- Includes all schemas, tables, indexes, stored procedures, and data
- Self-contained; can restore entire database independently

**Incremental Backup:**

- Captures only data changes since the last backup (full or incremental)
- Uses PostgreSQL WAL archiving for point-in-time recovery capability
- Requires the most recent full backup plus all subsequent incrementals for restoration

**Transaction Log Backup:**

- Continuous archiving of PostgreSQL WAL segments
- Enables point-in-time recovery to any moment within the retention window
- 15-minute archive interval ensures RPO of < 15 minutes for transaction data

---

## 4. Backup Infrastructure

### 4.1 Three-Tier Backup Architecture

```
Tier 1: Primary Backups (Automated)
├── AWS RDS/Neon automated snapshots (continuous)
├── WAL archiving to S3 (15-minute intervals)
└── Retention: 7 days (snapshots), 7 days (WAL)

Tier 2: Secondary Backups (Cross-Region)
├── Streaming replication to secondary AWS region
├── S3 cross-region replication for evidence files
├── KMS multi-region key replication
└── Retention: Current state + 24 hours WAL

Tier 3: Tertiary Backups (Cold Storage)
├── Monthly full database export to S3 Glacier
├── Annual archive for long-term retention
├── Encryption key escrow (offline)
└── Retention: 1 year (monthly), 7 years (annual)
```

### 4.2 Infrastructure Details

| Component       | Primary Region  | Secondary Region  | Cold Storage           |
| --------------- | --------------- | ----------------- | ---------------------- |
| Database        | AWS (us-east-1) | AWS (us-west-2)   | S3 Glacier (us-east-1) |
| Object Storage  | S3 (us-east-1)  | S3 (us-west-2)    | S3 Glacier (us-east-1) |
| Encryption Keys | KMS (us-east-1) | KMS (us-west-2)   | Offline escrow         |
| Audit Logs      | CloudWatch + S3 | S3 (cross-region) | S3 Glacier             |

---

## 5. Backup Encryption

### 5.1 Encryption Standards

| Layer                      | Encryption Method             | Key Management                     |
| -------------------------- | ----------------------------- | ---------------------------------- |
| Data at rest (all backups) | AES-256                       | AWS KMS (customer-managed CMK)     |
| Data in transit            | TLS 1.2+                      | AWS-managed certificates           |
| Cold storage archives      | AES-256 + envelope encryption | KMS CMK + data key                 |
| Key escrow                 | AES-256                       | Offline escrow key (split custody) |

### 5.2 Encryption Key Management

**Separation Principle:** Encryption keys are NEVER stored in the same location or backup as the data they protect.

| Key Type                | Primary Storage        | Backup Storage                | Escrow                   |
| ----------------------- | ---------------------- | ----------------------------- | ------------------------ |
| AWS KMS CMK             | KMS (us-east-1)        | KMS (us-west-2, multi-region) | Offline documentation    |
| BYOK Customer Keys      | KMS (customer-managed) | KMS (multi-region replica)    | Customer responsibility  |
| Backup Encryption Key   | KMS (dedicated key)    | KMS (secondary region)        | Offline escrow           |
| Database Encryption Key | KMS (RDS-managed)      | Automatic with RDS snapshot   | KMS key metadata offline |

### 5.3 Key Escrow Procedures

1. Key metadata (key ID, ARN, creation date, rotation schedule) is documented offline
2. Escrow documentation is stored in a physical safe or secure offline medium
3. Access to escrow requires CEO + CTO joint authorization
4. Escrow documentation is updated upon every key rotation
5. Annual verification: confirm escrow documentation matches active keys

---

## 6. Backup Verification

### 6.1 Verification Schedule

| Verification Type                    | Frequency | Responsible              | Environment                       | Duration     |
| ------------------------------------ | --------- | ------------------------ | --------------------------------- | ------------ |
| Automated integrity check (checksum) | Daily     | Automated (CTO monitors) | N/A (automated)                   | < 15 minutes |
| Test restore to isolated environment | Weekly    | Engineer                 | Isolated test environment         | 1-2 hours    |
| Full data recovery test              | Monthly   | CTO + Engineer           | Isolated test environment         | 2-4 hours    |
| Cross-region restore test            | Quarterly | CTO + Engineer           | Secondary region test environment | 4-6 hours    |

### 6.2 Daily Automated Integrity Check

**Automated Process (runs daily at 4:00 AM UTC):**

1. Calculate SHA-256 checksum of latest backup file
2. Compare against checksum recorded at backup creation
3. Verify backup file size is within expected range (no anomalous shrinkage/growth)
4. Verify backup metadata (timestamp, type, encryption status)
5. Record results in backup verification log
6. Alert CTO immediately if any check fails

**Alerting:**

- Checksum mismatch: CRITICAL alert via Slack + SMS
- Size anomaly (>20% deviation): WARNING alert via Slack
- Missing backup: CRITICAL alert via Slack + SMS

### 6.3 Weekly Test Restore

**Procedure (Engineer executes, CTO reviews):**

1. [ ] Select most recent daily backup for restoration
2. [ ] Provision isolated test database instance
3. [ ] Restore backup to test instance:
   - Start time: ****\_\_\_****
   - End time: ****\_\_\_****
   - Duration: ****\_\_\_****
4. [ ] Verify restoration:
   - [ ] Database accepts connections
   - [ ] Row counts match source (critical tables):

   | Table      | Source Count | Restored Count | Match? |
   | ---------- | ------------ | -------------- | ------ |
   | users      |              |                | Y/N    |
   | tenants    |              |                | Y/N    |
   | policies   |              |                | Y/N    |
   | controls   |              |                | Y/N    |
   | evidence   |              |                | Y/N    |
   | audit_logs |              |                | Y/N    |
   - [ ] Sample data spot-check (5 random records)
   - [ ] Referential integrity verified

5. [ ] Destroy test instance after verification
6. [ ] Record results in backup verification log

### 6.4 Monthly Full Data Recovery Test

**Procedure (CTO leads, Engineer supports):**

1. [ ] Select backup set for full recovery:
   - Full backup (most recent Sunday): ****\_\_\_****
   - Incremental backups (Mon-Sat since full): ****\_\_\_****
   - Transaction logs (since last incremental): ****\_\_\_****
2. [ ] Provision complete isolated environment (database + application)
3. [ ] Execute full recovery sequence:
   - [ ] Restore full backup
   - [ ] Apply incremental backups in order
   - [ ] Apply transaction logs to desired recovery point
   - Start time: ****\_\_\_****
   - End time: ****\_\_\_****
   - Total recovery duration: ****\_\_\_****
4. [ ] Deploy application against recovered database
5. [ ] Execute application smoke tests:
   - [ ] User login functional
   - [ ] Dashboard loads with correct data
   - [ ] Compliance reports generate successfully
   - [ ] Tenant isolation verified
   - [ ] Audit trail continuous (no gaps)
6. [ ] Compare recovery duration against RTO targets
7. [ ] Destroy test environment
8. [ ] Complete Monthly Recovery Test Report

### 6.5 Quarterly Cross-Region Restore Test

**Procedure (CTO leads, all team members participate):**

1. [ ] Verify cross-region replica is current (lag < 15 minutes)
2. [ ] Simulate primary region unavailability
3. [ ] Execute recovery from secondary region:
   - [ ] Promote cross-region database replica to primary
   - [ ] Deploy application in secondary region
   - [ ] Verify S3 cross-region replication completeness
   - [ ] Verify KMS key accessibility in secondary region
4. [ ] Full application validation in secondary region
5. [ ] Record recovery time: ****\_\_\_****
6. [ ] Execute failback to primary region
7. [ ] Verify data consistency post-failback
8. [ ] Complete Cross-Region Restore Test Report

---

## 7. Recovery Procedures by Scenario

### 7.1 Single Table Recovery

**Use Case:** Accidental data deletion or corruption affecting a single table
**Estimated Duration:** 30-60 minutes

**Procedure:**

1. [ ] Identify affected table and scope of data loss/corruption
2. [ ] Determine recovery point (timestamp of last known good data)
3. [ ] Restore full database backup to isolated environment
4. [ ] Apply incremental backups and WAL logs to recovery point
5. [ ] Export affected table from restored database:
   ```
   pg_dump -t [table_name] --data-only [restored_db] > table_recovery.sql
   ```
6. [ ] Review exported data for accuracy
7. [ ] Import recovered table data into production:
   ```
   psql [production_db] < table_recovery.sql
   ```
8. [ ] Verify recovered data integrity
9. [ ] Verify application functionality with recovered data
10. [ ] Document incident and recovery actions

### 7.2 Full Database Recovery

**Use Case:** Complete database failure, corruption, or loss
**Estimated Duration:** 1-2 hours

**Procedure:**

1. [ ] Assess failure: connectivity, corruption, or total loss
2. [ ] If provider-level issue: check Neon/AWS status page
3. [ ] Identify most recent viable backup:
   - Check automated snapshots (Tier 1)
   - Check cross-region replica (Tier 2)
   - Check cold storage archive (Tier 3, last resort)
4. [ ] Restore from selected backup:
   - **From snapshot:** Initiate AWS RDS snapshot restore
   - **From replica:** Promote cross-region replica
   - **From archive:** Download from S3 Glacier (may take 1-5 hours for retrieval)
5. [ ] Apply WAL logs to minimize data loss (if available)
6. [ ] Update application connection strings to recovered database
7. [ ] Execute recovery validation checklist (§7.7)
8. [ ] Notify stakeholders of recovery status

### 7.3 Point-in-Time Recovery

**Use Case:** Need to recover to a specific moment (e.g., just before an erroneous operation)
**Estimated Duration:** 1-2 hours

**Procedure:**

1. [ ] Identify exact recovery timestamp: ****\_\_\_****
2. [ ] Verify timestamp is within WAL retention window (7 days)
3. [ ] Initiate point-in-time recovery:
   - Restore most recent full backup prior to target timestamp
   - Apply WAL logs up to (but not past) target timestamp
4. [ ] Verify recovered database state matches expected state at target timestamp
5. [ ] If restoring to production:
   - Stop application
   - Swap database connections
   - Restart application
   - Validate functionality
6. [ ] Document recovery point and any data gap

### 7.4 Cross-Region Recovery

**Use Case:** Primary AWS region is unavailable
**Estimated Duration:** 2-4 hours

**Procedure:**

1. [ ] Confirm primary region is unavailable (not a transient issue)
2. [ ] Activate cross-region recovery (per GOV-022 §4.1):
   - [ ] Promote secondary region database replica to primary
   - [ ] Deploy application to secondary region from Git repository
   - [ ] Update DNS (Route 53) to point to secondary region
   - [ ] Verify CloudFront distribution routing
3. [ ] Validate all services in secondary region:
   - [ ] Database connectivity and data integrity
   - [ ] Application functionality (smoke tests)
   - [ ] Authentication system operational
   - [ ] API endpoints responsive
   - [ ] Monitoring and alerting active
4. [ ] Communicate recovery status to customers
5. [ ] Plan failback when primary region recovers

### 7.5 Encryption Key Recovery

**Use Case:** KMS key is unavailable or compromised
**Estimated Duration:** 1-2 hours (standard), up to 24 hours (escrow recovery)

**Procedure:**

1. [ ] Assess key issue:
   - **Key unavailable in primary region:** Use multi-region replica key
   - **Key scheduled for deletion:** Cancel deletion if within grace period (7-30 days)
   - **Key compromised:** Rotate immediately; re-encrypt all affected data
   - **Key lost (catastrophic):** Initiate escrow recovery
2. [ ] For multi-region key recovery:
   - [ ] Verify key replica is available in secondary region
   - [ ] Update application to use secondary region key ARN
   - [ ] Test decryption of sample data
3. [ ] For escrow recovery:
   - [ ] CEO + CTO jointly authorize escrow access
   - [ ] Retrieve key metadata from offline escrow
   - [ ] Recreate key in KMS using escrowed metadata
   - [ ] Re-encrypt data with new key
   - [ ] Update key references across all systems
4. [ ] Verify all encrypted data is accessible
5. [ ] Notify affected customers (BYOK customers) if their keys were affected

---

## 8. Step-by-Step Recovery Procedure (General)

This procedure applies to any data recovery scenario. Specific steps from §7 are executed within Step 3.

### Step 1: Assess Situation

- [ ] Identify what was lost, corrupted, or made unavailable
- [ ] Determine scope: single table, full database, entire region
- [ ] Classify severity: Tier 1 (Critical), Tier 2 (High), Tier 3 (Medium)
- [ ] Notify Incident Commander (CEO) if Tier 1 or Tier 2
- [ ] Assemble recovery team as needed

### Step 2: Identify Recovery Point

- [ ] Determine ideal recovery point (timestamp)
- [ ] Verify available backups and their timestamps:

| Backup Type          | Most Recent | Timestamp | Verified? |
| -------------------- | ----------- | --------- | --------- |
| Automated snapshot   |             |           | Y/N       |
| Incremental backup   |             |           | Y/N       |
| Transaction log      |             |           | Y/N       |
| Cross-region replica |             |           | Y/N       |
| Cold storage archive |             |           | Y/N       |

- [ ] Select recovery source (prefer most recent with verified integrity)
- [ ] Calculate expected data loss (gap between recovery point and failure)

### Step 3: Execute Recovery

- [ ] Follow scenario-specific procedure from §7
- [ ] Record start time: ****\_\_\_****
- [ ] Record completion time: ****\_\_\_****
- [ ] Record actual recovery duration: ****\_\_\_****

### Step 4: Verify Data Integrity

- [ ] Run checksum verification against known good values
- [ ] Verify row counts on all critical tables
- [ ] Verify referential integrity (foreign key constraints)
- [ ] Spot-check 10 random records for data accuracy
- [ ] Verify audit log continuity (no gaps)
- [ ] Confirm tenant data isolation

### Step 5: Validate Application Functionality

- [ ] Test user authentication (all role types)
- [ ] Test compliance dashboard loading
- [ ] Test policy and control access
- [ ] Test evidence file retrieval
- [ ] Test API endpoint responses
- [ ] Test email notification delivery
- [ ] Test audit event recording

### Step 6: Notify Stakeholders

- [ ] Internal team: Recovery status via Slack/Signal
- [ ] Customers (if service was impacted): Status page update + email
- [ ] Regulatory authorities (if data breach involved): Per GOV-022 §6.3
- [ ] Include: what happened, impact, recovery actions, current status

### Step 7: Document Incident

- [ ] Complete Recovery Incident Report:

```
RECOVERY INCIDENT REPORT
=========================
Incident ID:         REC-[YYYY]-[MM]-[###]
Date/Time Detected:  [Timestamp]
Date/Time Resolved:  [Timestamp]
Duration:            [Total duration]
Severity:            [Tier 1/2/3]

DESCRIPTION:
[What happened and how it was detected]

RECOVERY ACTIONS:
[Step-by-step actions taken]

DATA IMPACT:
- Data lost: [Description or "None"]
- Recovery point used: [Timestamp]
- Actual RPO gap: [Duration]
- Actual RTO: [Duration]

ROOT CAUSE:
[Root cause analysis]

PREVENTIVE ACTIONS:
[Actions to prevent recurrence]

APPROVALS:
Recovery Lead: _________________ Date: _________
CEO: _________________ Date: _________
```

---

## 9. Recovery Priority Matrix

| Tier              | Systems                                                                          | RTO      | RPO        | Recovery Order | Justification                                                                           |
| ----------------- | -------------------------------------------------------------------------------- | -------- | ---------- | -------------- | --------------------------------------------------------------------------------------- |
| Tier 1 (Critical) | Production database, Authentication system, KMS/BYOK keys                        | 1 hour   | 15 minutes | First          | Customer data access and platform login are prerequisites for all other services        |
| Tier 2 (High)     | Customer evidence files, Compliance data modules, API endpoints, Audit logging   | 4 hours  | 1 hour     | Second         | Core platform functionality required for customer compliance operations                 |
| Tier 3 (Standard) | Historical reports, Analytics dashboards, Email notifications, Marketing website | 24 hours | 24 hours   | Third          | Important but not immediately critical; customers can operate without these temporarily |

### Tier 1 Recovery Procedure

1. Database restoration (from snapshot or replica)
2. Authentication system restoration (redeploy from Git)
3. KMS key verification (multi-region availability)
4. Validate: users can log in and access their data

### Tier 2 Recovery Procedure

1. Object storage verification (S3 cross-region replication)
2. Application modules deployment
3. API endpoint restoration
4. Audit logging restart and gap verification
5. Validate: customers can perform compliance operations

### Tier 3 Recovery Procedure

1. Reporting module restoration
2. Analytics data rebuild (if needed)
3. Email service restoration
4. Marketing website redeployment
5. Validate: all non-critical services operational

---

## 10. Backup Retention Policy

| Backup Type                | Retention Period   | Storage Class           | Estimated Cost Impact |
| -------------------------- | ------------------ | ----------------------- | --------------------- |
| Daily incremental backups  | 30 days            | S3 Standard             | Low                   |
| Weekly full backups        | 90 days            | S3 Standard-IA          | Low                   |
| Monthly full archives      | 1 year             | S3 Glacier              | Very Low              |
| Annual compliance archives | 7 years            | S3 Glacier Deep Archive | Minimal               |
| Transaction logs (WAL)     | 7 days             | S3 Standard             | Low                   |
| Cross-region replicas      | Current + 24 hours | S3 Standard (secondary) | Medium                |

### Retention Lifecycle

```
Day 1-30:   Daily incrementals available (S3 Standard, immediate access)
Day 1-90:   Weekly fulls available (S3 Standard-IA, immediate access)
Day 1-365:  Monthly archives available (S3 Glacier, 1-5 hour retrieval)
Year 1-7:   Annual archives available (S3 Glacier Deep Archive, 12 hour retrieval)
Year 7+:    Secure deletion per data retention policy
```

### Secure Deletion at End of Retention

1. Verify no legal hold or regulatory requirement extends retention
2. Delete backup files from all storage locations
3. Verify deletion across all regions and storage tiers
4. Record deletion in backup management log
5. Annual audit: verify no backups exist beyond retention period

---

## 11. Backup Monitoring and Alerting

### 11.1 Monitoring Dashboard

| Metric                   | Normal Range           | Warning Threshold     | Critical Threshold      |
| ------------------------ | ---------------------- | --------------------- | ----------------------- |
| Backup completion status | Success                | 1 consecutive failure | 2+ consecutive failures |
| Backup duration          | < scheduled window     | >80% of window        | Exceeds window          |
| Backup size              | Within 20% of baseline | 20-50% deviation      | >50% deviation          |
| Replication lag          | < 5 minutes            | 5-15 minutes          | > 15 minutes            |
| Storage utilization      | < 70% capacity         | 70-85% capacity       | > 85% capacity          |
| Checksum verification    | Pass                   | N/A                   | Fail                    |

### 11.2 Alert Configuration

| Alert                        | Severity | Channel             | Recipient | Response                                                                  |
| ---------------------------- | -------- | ------------------- | --------- | ------------------------------------------------------------------------- |
| Backup job failed            | Critical | Slack + SMS         | CTO       | Investigate immediately; manual backup if automated fails                 |
| Backup size anomaly (>50%)   | Warning  | Slack               | CTO       | Investigate cause; verify data integrity                                  |
| Replication lag > 15 minutes | Critical | Slack + SMS         | CTO       | Check network, investigate replication health                             |
| Storage > 85% capacity       | Warning  | Slack               | CTO       | Expand storage or review retention policy                                 |
| Checksum verification failed | Critical | Slack + SMS + Email | CTO + CEO | Quarantine affected backup; verify data integrity from alternative source |
| No backup in 48 hours        | Critical | Slack + SMS + Email | CTO + CEO | Emergency investigation; manual backup                                    |

### 11.3 Monthly Backup Health Report

The CTO prepares a monthly backup health report including:

1. Total backups completed vs. scheduled
2. Backup success rate (target: 99.9%)
3. Average backup duration by type
4. Storage utilization trends
5. Replication lag statistics
6. Failed backup incidents and resolutions
7. Test restore results summary

---

## 12. Responsibilities

| Role                                | Backup Responsibilities                                                                                                                                                                  | Recovery Responsibilities                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **CTO**                             | Own backup infrastructure and strategy; configure and maintain backup automation; monitor backup health; manage encryption keys; lead recovery operations; approve backup policy changes | Lead all Tier 1 and Tier 2 recovery operations; authorize emergency recovery actions; conduct post-recovery review                     |
| **Engineer**                        | Execute weekly test restores; monitor daily automated checks; report anomalies to CTO; maintain test environment for restoration verification                                            | Execute recovery procedures under CTO direction; perform data integrity verification; update runbooks based on recovery experience     |
| **CEO/Founder (Geoffrey Madu Jr.)** | Review quarterly backup reports; approve backup retention policy; authorize cold storage retrievals and escrow access                                                                    | Authorize Tier 1 recovery activation; manage customer and regulatory communications during recovery; approve recovery incident reports |

### Escalation for Backup Issues

| Situation                     | First Responder       | Escalation                     | Timeline        |
| ----------------------------- | --------------------- | ------------------------------ | --------------- |
| Single backup failure         | CTO (automated alert) | CEO if not resolved in 4 hours | Immediate       |
| Multiple consecutive failures | CTO                   | CEO immediately                | Immediate       |
| Checksum verification failure | CTO                   | CEO + full investigation       | Within 1 hour   |
| Storage capacity warning      | CTO                   | CEO if budget approval needed  | Within 24 hours |
| Recovery needed (Tier 1)      | CTO                   | CEO simultaneously             | Immediate       |
| Recovery needed (Tier 2/3)    | CTO                   | CEO within 1 hour              | Within 1 hour   |

---

## 13. Metrics and Reporting

### 13.1 Key Performance Indicators

| Metric                        | Target         | Measurement                                        | Reporting Frequency |
| ----------------------------- | -------------- | -------------------------------------------------- | ------------------- |
| Backup success rate           | 99.9%          | Successful backups / scheduled backups             | Monthly             |
| Recovery test success rate    | 100%           | Successful test restores / attempted test restores | Monthly             |
| Mean time to recovery (MTTR)  | < RTO per tier | Average actual recovery time                       | Per incident        |
| RPO achievement rate          | 100%           | Tests meeting RPO target / total tests             | Per test            |
| RTO achievement rate          | 100%           | Tests meeting RTO target / total tests             | Per test            |
| Backup verification pass rate | 100%           | Passed verifications / total verifications         | Daily (automated)   |
| Replication lag (average)     | < 5 minutes    | Average replication delay                          | Continuous          |
| Storage utilization           | < 70%          | Used storage / total allocated                     | Monthly             |

### 13.2 Quarterly Report Contents

The CEO reviews the following quarterly:

1. Backup success rate for the quarter
2. Number and results of test restores
3. Any backup failures and their resolution
4. Storage utilization and cost trends
5. Replication health summary
6. Recovery test results (RTO/RPO achievement)
7. Open corrective actions from previous tests
8. Upcoming changes to backup strategy

### 13.3 Annual Review

Annual backup strategy review includes:

1. Backup type and frequency assessment
2. Retention policy review (regulatory compliance check)
3. Storage cost optimization
4. Encryption key rotation verification
5. Disaster recovery capability assessment
6. Vendor SLA compliance review
7. Technology updates and improvements

---

## 14. Platform Integration

### 14.1 Backup Verification Logs Module

The Halogate platform captures and displays backup operational data:

| Feature              | Purpose                     | Data Captured                                              |
| -------------------- | --------------------------- | ---------------------------------------------------------- |
| Backup Job Log       | Track all backup executions | Timestamp, type, duration, size, status, checksum          |
| Verification Log     | Track integrity checks      | Timestamp, backup ID, checksum result, verification method |
| Test Restore Log     | Track restoration tests     | Date, backup used, duration, validation results, pass/fail |
| Alert History        | Track backup-related alerts | Timestamp, alert type, severity, resolution                |
| Compliance Dashboard | Visualize backup health     | Success rate, RTO/RPO trends, storage utilization          |

### 14.2 Automated Evidence Collection

For SOC 2 and ISO 27001 audit readiness, the following evidence is automatically collected:

- [ ] Backup completion records (daily)
- [ ] Checksum verification results (daily)
- [ ] Test restore reports (weekly/monthly/quarterly)
- [ ] Replication health snapshots (continuous)
- [ ] Alert and incident records
- [ ] Retention policy compliance verification

### 14.3 Audit Evidence Structure

```
/evidence/backup-recovery/
├── [YYYY]/
│   ├── backup-logs/
│   │   ├── [MM]-backup-completion-log.csv
│   │   └── [MM]-checksum-verification-log.csv
│   ├── test-restores/
│   │   ├── weekly-restore-[date].pdf
│   │   ├── monthly-recovery-test-[date].pdf
│   │   └── quarterly-cross-region-test-[date].pdf
│   ├── incidents/
│   │   └── REC-[YYYY]-[MM]-[###]-recovery-report.pdf
│   ├── reports/
│   │   ├── monthly-backup-health-[MM].pdf
│   │   └── quarterly-backup-review-Q[#].pdf
│   └── annual-backup-strategy-review-[YYYY].pdf
```

---

## 15. Related Documents

| Document                           | Reference       |
| ---------------------------------- | --------------- |
| Business Continuity Policy         | POL-008         |
| Business Continuity Plan           | GOV-022         |
| ICT Continuity Plan                | GOV-023         |
| Business Continuity Testing SOP    | BCDR-SOP-014    |
| Incident Response Plan             | Operational SOP |
| Data Classification Policy         | POL-004         |
| Encryption & Key Management Policy | POL-010         |

---

## Document Control

| Version | Date              | Author            | Changes         |
| ------- | ----------------- | ----------------- | --------------- |
| 1.0     | February 22, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review Date:** February 2027
**Document Classification:** Internal - Confidential
