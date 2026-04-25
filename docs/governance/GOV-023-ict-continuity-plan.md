# GOV-023: ICT Continuity Plan

| Field                        | Value                                          |
| ---------------------------- | ---------------------------------------------- |
| **Document ID**              | GOV-023                                        |
| **Version**                  | 1.0                                            |
| **Classification**           | Internal                                       |
| **Owner**                    | CTO                                            |
| **Approver**                 | CEO / Founder                                  |
| **Effective Date**           | March 10, 2026                                 |
| **Next Review Date**         | September 10, 2026                             |
| **ISO 27001:2022 Reference** | A.5.30 - ICT readiness for business continuity |

---

## 1. Purpose

This ICT Continuity Plan defines the technical recovery procedures for restoring Halogate's information and communication technology systems following a disruption. It complements the Business Continuity Plan (GOV-022) by providing detailed, step-by-step technical procedures for each system component.

## 2. Scope

This plan covers all ICT systems supporting the Halogate platform:

- PostgreSQL database (Neon-backed)
- Node.js/Express backend application
- React frontend application
- AWS infrastructure services
- Authentication and authorization systems
- Encryption and key management (AWS KMS, BYOK)
- Monitoring and security services
- DNS and networking
- Third-party service integrations

## 3. System Architecture Overview

### 3.1 Component Map

```
                        ┌─────────────┐
                        │  CloudFront │
                        │    (CDN)    │
                        └──────┬──────┘
                               │
                        ┌──────▼──────┐
                        │   AWS WAF   │
                        └──────┬──────┘
                               │
                ┌──────────────▼──────────────┐
                │     Application Layer        │
                │  ┌──────────┐ ┌───────────┐ │
                │  │  React   │ │  Express   │ │
                │  │ Frontend │ │  Backend   │ │
                │  └──────────┘ └─────┬─────┘ │
                └─────────────────────┼───────┘
                               ┌──────▼──────┐
                               │  PostgreSQL  │
                               │  (Neon DB)   │
                               └──────────────┘
        ┌────────────────────────────┼────────────────────────────┐
        │                            │                            │
  ┌─────▼─────┐              ┌──────▼──────┐             ┌──────▼──────┐
  │  AWS KMS  │              │   AWS S3    │             │   AWS SES   │
  │  (BYOK)   │              │  (Storage)  │             │   (Email)   │
  └───────────┘              └─────────────┘             └─────────────┘
        │
  ┌─────▼──────────────────────────────────────────────────────────┐
  │  Security & Monitoring Layer                                    │
  │  GuardDuty │ Security Hub │ Macie │ Config │ Inspector │ WAF  │
  └────────────────────────────────────────────────────────────────┘
```

### 3.2 Dependencies Map

| Component        | Depends On                      | Dependency Type | Failover Available                                |
| ---------------- | ------------------------------- | --------------- | ------------------------------------------------- |
| React Frontend   | CloudFront, Express API         | Runtime         | CDN cache serves static assets independently      |
| Express Backend  | PostgreSQL, AWS KMS, S3         | Runtime         | Circuit breaker patterns for graceful degradation |
| PostgreSQL       | Neon infrastructure, network    | Runtime         | Continuous replication, PITR, automated backups   |
| Authentication   | Replit Auth (OIDC)              | Runtime         | Session cache provides temporary continuity       |
| AWS KMS (BYOK)   | AWS KMS service, IAM            | Runtime         | Multi-region key replication                      |
| AWS S3           | AWS S3 service                  | Runtime         | Cross-region replication enabled                  |
| AWS SES          | AWS SES service                 | Runtime         | Email queued; retries automatically               |
| CloudFront       | AWS CloudFront, origin server   | Runtime         | Edge cache serves during origin failure           |
| Monitoring Stack | GuardDuty, Security Hub, Config | Operational     | Independent AWS services; multi-AZ                |
| CI/CD Pipeline   | GitHub, npm registry            | Deployment      | Package-lock ensures reproducible builds          |

## 4. Technical Recovery Procedures

### 4.1 PostgreSQL Database Recovery

#### 4.1.1 Backup Strategy

| Backup Type                | Frequency          | Retention  | Storage Location                  | Encryption            |
| -------------------------- | ------------------ | ---------- | --------------------------------- | --------------------- |
| Continuous WAL Replication | Real-time          | 7 days     | Neon infrastructure (separate AZ) | AES-256 at rest       |
| Automated Snapshots        | Daily              | 30 days    | Neon backup storage               | AES-256 at rest       |
| Logical Backups (pg_dump)  | Weekly             | 90 days    | AWS S3 (separate region)          | SSE-KMS               |
| Schema-only Backup         | On every migration | Indefinite | Git repository                    | Repository encryption |

#### 4.1.2 Point-in-Time Recovery (PITR) Procedure

**When to use:** Data corruption, accidental deletion, or partial data loss

1. [ ] Identify the last known good timestamp (check audit logs, application logs)
2. [ ] Notify team: database recovery in progress, platform will be briefly unavailable
3. [ ] Access Neon dashboard or CLI
4. [ ] Create a new branch from the target recovery point:
   ```
   neonctl branches create --project-id <PROJECT_ID> --parent-timestamp <ISO_TIMESTAMP>
   ```
5. [ ] Verify recovered data integrity:
   - Check record counts for critical tables
   - Verify tenant isolation (spot-check cross-tenant queries)
   - Validate audit log continuity
   - Check BYOK key references are intact
6. [ ] Update application DATABASE_URL to point to recovered branch
7. [ ] Restart application services
8. [ ] Run automated health checks
9. [ ] Verify platform functionality via manual smoke test
10. [ ] Update original branch or promote recovered branch to primary

**Expected duration:** 15-45 minutes
**RPO achieved:** < 15 minutes (continuous WAL replication)

#### 4.1.3 Full Database Restoration from Backup

**When to use:** Complete database loss, provider infrastructure failure

1. [ ] Provision new PostgreSQL instance (Neon or alternative provider)
2. [ ] Restore from most recent logical backup (S3):
   ```
   aws s3 cp s3://halogate-backups/db/latest.sql.gz ./
   gunzip latest.sql.gz
   psql $NEW_DATABASE_URL < latest.sql
   ```
3. [ ] Apply Drizzle ORM migrations to ensure schema is current:
   ```
   npx drizzle-kit push
   ```
4. [ ] Verify data integrity:
   - Row counts match pre-failure records
   - Foreign key constraints valid
   - Tenant isolation intact
   - Encryption key references valid
5. [ ] Update DATABASE_URL environment variable
6. [ ] Restart application
7. [ ] Run full integration test suite

**Expected duration:** 1-2 hours
**RPO achieved:** < 24 hours (daily snapshots) or < 7 days (weekly logical backups)

#### 4.1.4 Database Failover Procedure

**When to use:** Primary database unresponsive, provider-level failure

1. [ ] Confirm primary database is unreachable (wait 5 minutes for transient issues)
2. [ ] Check Neon status page for known incidents
3. [ ] If Neon infrastructure issue:
   - Neon handles automatic failover within their infrastructure
   - Monitor for automatic recovery (typically < 5 minutes)
4. [ ] If prolonged outage (>30 minutes):
   - Activate standby database from most recent backup
   - Follow Full Database Restoration procedure (4.1.3)
5. [ ] Update connection strings and restart applications
6. [ ] Verify data consistency after failover

### 4.2 Application Recovery

#### 4.2.1 Application Redeployment from Repository

**When to use:** Application corruption, infrastructure rebuild, scaling

The Halogate application is stateless and can be fully rebuilt from the Git repository.

1. [ ] Clone repository from GitHub:
   ```
   git clone <REPOSITORY_URL>
   ```
2. [ ] Install dependencies (deterministic via package-lock.json):
   ```
   npm ci
   ```
3. [ ] Set environment variables:
   - DATABASE_URL
   - AWS credentials (via IAM role or Secrets Manager)
   - Replit Auth configuration
   - API keys (from AWS Secrets Manager)
4. [ ] Build frontend:
   ```
   npm run build
   ```
5. [ ] Run database migrations:
   ```
   npx drizzle-kit push
   ```
6. [ ] Start application:
   ```
   npm run start
   ```
7. [ ] Verify health endpoint responds: `GET /api/health`
8. [ ] Run smoke tests against critical endpoints
9. [ ] Verify audit logging is operational

**Expected duration:** 30-60 minutes

#### 4.2.2 Infrastructure-as-Code Rebuild

**When to use:** Complete infrastructure loss, new region deployment

1. [ ] Provision compute environment (Replit or alternative)
2. [ ] Configure AWS IAM roles and policies
3. [ ] Deploy application per Section 4.2.1
4. [ ] Configure AWS services:
   - S3 buckets with encryption and versioning
   - KMS keys (restore from multi-region replicas)
   - SES email configuration and domain verification
   - CloudFront distribution pointing to new origin
   - WAF rules (restore from documented configuration)
   - Lambda functions (deploy from repository)
   - Step Functions (deploy state machine definitions)
   - EventBridge rules (restore from documented configuration)
   - SNS topics and subscriptions
5. [ ] Enable monitoring services:
   - GuardDuty
   - Security Hub
   - AWS Config rules
   - Inspector assessments
   - Macie data discovery
6. [ ] Configure CloudWatch alarms and dashboards
7. [ ] Update DNS records (Section 4.3)
8. [ ] Run full integration test suite
9. [ ] Validate security posture via Security Hub

**Expected duration:** 4-8 hours

### 4.3 DNS Failover Procedures

#### 4.3.1 DNS Configuration

| Record              | Type    | TTL          | Purpose                   |
| ------------------- | ------- | ------------ | ------------------------- |
| halogate.dev        | A/CNAME | 300s (5 min) | Primary application       |
| api.halogate.dev    | CNAME   | 300s (5 min) | API endpoints             |
| status.halogate.dev | CNAME   | 60s (1 min)  | Status page (independent) |

**Low TTL rationale:** 5-minute TTL ensures DNS changes propagate quickly during failover, minimizing the window of misdirected traffic.

#### 4.3.2 DNS Failover Procedure

1. [ ] Identify new target IP/hostname for application
2. [ ] Update DNS records via DNS provider dashboard or API
3. [ ] Verify propagation:
   ```
   dig halogate.dev +short
   nslookup halogate.dev
   ```
4. [ ] Monitor for remaining connections to old infrastructure
5. [ ] After 2x TTL period (10 minutes), confirm all traffic routes to new target
6. [ ] Update CloudFront distribution with new origin if applicable

#### 4.3.3 TTL Management During Incidents

- **Pre-incident (normal operation):** TTL at 300 seconds
- **During incident preparation:** Reduce TTL to 60 seconds (allow 5 minutes for propagation of lower TTL)
- **During failover:** Update DNS records to new target
- **Post-recovery:** Maintain low TTL for 24 hours, then restore to 300 seconds

### 4.4 AWS KMS / BYOK Key Recovery

#### 4.4.1 Key Architecture

Halogate uses envelope encryption with AWS KMS:

- **Customer Master Keys (CMKs):** Stored in AWS KMS with multi-region replication
- **Data Encryption Keys (DEKs):** Generated per-tenant, encrypted by CMKs
- **BYOK Keys:** Customer-provided keys imported into KMS via 3-point handshake

#### 4.4.2 Key Recovery Procedure

1. [ ] Verify KMS key status in primary region:
   ```
   aws kms describe-key --key-id <KEY_ID>
   ```
2. [ ] If key is in "PendingDeletion" state:
   - Cancel deletion immediately:
     ```
     aws kms cancel-key-deletion --key-id <KEY_ID>
     ```
   - Re-enable key:
     ```
     aws kms enable-key --key-id <KEY_ID>
     ```
3. [ ] If primary region unavailable:
   - Switch to multi-region replica key in backup region
   - Update application key references
4. [ ] For BYOK keys: contact customer for key re-import if original key material lost
5. [ ] Verify encryption/decryption operations functional
6. [ ] Audit key usage logs via CloudTrail

### 4.5 Monitoring and Security Service Recovery

#### 4.5.1 Security Monitoring Stack

| Service      | Recovery Priority | Recovery Procedure                                |
| ------------ | ----------------- | ------------------------------------------------- |
| GuardDuty    | High              | Re-enable in new region; findings preserved in S3 |
| Security Hub | High              | Re-enable; import CIS/PCI standards               |
| AWS Config   | Medium            | Re-deploy config rules from documented baseline   |
| Inspector    | Medium            | Re-run assessments on restored infrastructure     |
| Macie        | Medium            | Re-configure data discovery jobs                  |
| CloudTrail   | Critical          | Verify trail is active; check log delivery to S3  |

#### 4.5.2 Application Monitoring Recovery

1. [ ] Verify circuit breaker patterns are in closed (normal) state
2. [ ] Confirm database connection pool monitoring is active
3. [ ] Validate Breach Sentinel is receiving and processing events
4. [ ] Check automated security scan schedule (weekly npm audit)
5. [ ] Verify CloudWatch alarms are in OK state
6. [ ] Confirm audit logging is writing to database

## 5. Backup Verification Testing Schedule

| Test                         | Frequency     | Procedure                                                   | Success Criteria                                                | Owner    |
| ---------------------------- | ------------- | ----------------------------------------------------------- | --------------------------------------------------------------- | -------- |
| Database PITR Test           | Monthly       | Restore to random point in past 24 hours; validate data     | Data matches expected state; tenant isolation intact            | CTO      |
| Logical Backup Restore       | Quarterly     | Restore weekly pg_dump to test instance; run queries        | All tables restored; row counts match; migrations apply cleanly | CTO      |
| S3 Cross-Region Verification | Monthly       | Compare object counts and checksums between regions         | Objects match; no replication lag > 1 hour                      | Engineer |
| KMS Key Verification         | Monthly       | Encrypt/decrypt test data with each active CMK              | All keys functional; BYOK keys accessible                       | CTO      |
| Application Rebuild Test     | Semi-annually | Clone repo, build, deploy to test environment               | Application starts; health check passes; can process requests   | CTO      |
| Full Recovery Drill          | Annually      | Simulate complete infrastructure loss; rebuild from scratch | All systems operational within RTO targets                      | All team |

### 5.1 Backup Test Documentation

Each backup verification test must produce a record containing:

- Date and time of test
- Test type and procedure followed
- Results (pass/fail with details)
- Issues discovered
- Corrective actions taken
- Tester name and sign-off

Records are maintained in the compliance database for ISO 27001 audit evidence.

## 6. Monitoring and Alerting for Continuity Threats

### 6.1 Automated Alerts

| Alert                             | Source                  | Threshold                      | Notification Channel | Response                                   |
| --------------------------------- | ----------------------- | ------------------------------ | -------------------- | ------------------------------------------ |
| Database connection failure       | Connection pool monitor | 3 consecutive failures         | Slack + Email        | Check DB status; activate circuit breaker  |
| Application health check failure  | CloudWatch              | 2 consecutive failures (1 min) | Slack + Email        | Investigate; restart if needed             |
| Disk/storage approaching capacity | CloudWatch              | >80% utilization               | Email                | Expand storage; archive old data           |
| Unusual API error rate            | CloudWatch              | >5% error rate over 5 min      | Slack + Email        | Investigate; check dependencies            |
| Security finding (Critical)       | GuardDuty/Security Hub  | Any Critical finding           | Slack + Email + SMS  | Immediate investigation                    |
| Backup failure                    | Automated backup job    | Any failure                    | Email                | Re-run backup; investigate cause           |
| SSL certificate expiry            | Certificate monitor     | <30 days to expiry             | Email                | Renew certificate                          |
| DDoS detection                    | AWS WAF/Shield          | Anomalous traffic pattern      | Slack + Email        | Activate DDoS response (BCP 4.3)           |
| KMS key scheduled deletion        | CloudTrail              | Any deletion event             | Email + SMS          | Verify intentional; cancel if unauthorized |

### 6.2 Manual Monitoring Checks

| Check                         | Frequency                         | Owner                  | Procedure                                        |
| ----------------------------- | --------------------------------- | ---------------------- | ------------------------------------------------ |
| AWS Health Dashboard review   | Daily                             | CTO                    | Check for scheduled maintenance or known issues  |
| Security Hub findings review  | Weekly                            | CTO                    | Review and remediate new findings                |
| Backup status verification    | Weekly                            | Engineer               | Confirm all backup jobs completed successfully   |
| Database performance review   | Weekly                            | CTO                    | Review query performance, connection pool health |
| Dependency vulnerability scan | Weekly (automated Sunday 2am UTC) | Automated / CTO review | npm audit results reviewed Monday morning        |

## 7. Capacity for Simultaneous Recovery

### 7.1 Simultaneous Recovery Assessment

As a 3-person team, simultaneous recovery of all systems requires prioritization. The following matrix defines which recoveries can be executed in parallel:

| Recovery Task                  | Can Run Simultaneously With                   | Requires Dedicated Attention         |
| ------------------------------ | --------------------------------------------- | ------------------------------------ |
| Database restoration           | DNS changes, monitoring setup                 | Yes - CTO leads                      |
| Application redeployment       | Database restoration (after DB is ready), DNS | Partially - automated via CI/CD      |
| DNS failover                   | Any task (takes <5 minutes)                   | No - quick manual change             |
| KMS key recovery               | Application redeployment                      | Partially - verify after app is up   |
| Monitoring restoration         | Application redeployment                      | No - can be done after core recovery |
| Security service re-enablement | Any task                                      | No - post-recovery hardening         |

### 7.2 Parallel Recovery Plan (Worst Case: Total Infrastructure Loss)

**Hour 0-1: Foundation (CTO leads, CEO coordinates)**

- CTO: Initiate database restoration from backup
- Engineer: Prepare application deployment environment
- CEO: Activate communication plan, notify customers

**Hour 1-2: Core Services (All hands)**

- CTO: Complete database restoration, verify integrity
- Engineer: Deploy application, configure environment variables
- CEO: Update DNS records, monitor propagation

**Hour 2-4: Validation and Hardening**

- CTO: Verify KMS keys, encryption operations
- Engineer: Enable monitoring services, security stack
- CEO: Customer status update, verify audit logging

**Hour 4-8: Stabilization**

- All: Run integration tests, verify all services
- CTO: Review security posture, check for gaps
- CEO: Final customer communication, schedule post-incident review

## 8. Plan Maintenance

### 8.1 Review Triggers

This plan must be reviewed and updated when:

- Any infrastructure change is made (new AWS service, provider change)
- Team composition changes (new hire, departure)
- After any continuity incident or test
- Semi-annually as scheduled review
- When new regulatory requirements affect continuity obligations

### 8.2 Change Log

| Date           | Version | Change Description                   | Author |
| -------------- | ------- | ------------------------------------ | ------ |
| March 10, 2026 | 1.0     | Initial ICT Continuity Plan creation | CTO    |

## 9. Related Documents

| Document                     | Reference |
| ---------------------------- | --------- |
| Business Continuity Plan     | GOV-022   |
| Asset Register               | GOV-024   |
| Post-Incident Review Process | GOV-026   |
| Authority Contact Register   | GOV-029   |

---

## 10. Approval and Signature

| Role                 | Name          | Signature         | Date           |
| -------------------- | ------------- | ----------------- | -------------- |
| **Document Owner**   | CTO           | Geoffrey Madu Jr. | March 10, 2026 |
| **Approver**         | CEO / Founder | Geoffrey Madu Jr. | March 10, 2026 |
| **Technical Review** | Engineer      | Geoffrey Madu Jr. | March 10, 2026 |

**Approval Statement:** I have reviewed this ICT Continuity Plan and confirm it accurately reflects Halogate's technical infrastructure, recovery procedures, and backup capabilities. I authorize its implementation and commit to the testing schedule defined herein.

**CEO Signature:** Geoffrey Madu Jr.

**Date:** March 10, 2026

---

_This document is classified as Internal and must not be shared outside of Halogate without explicit CEO approval. It contains sensitive infrastructure details and recovery procedures._
