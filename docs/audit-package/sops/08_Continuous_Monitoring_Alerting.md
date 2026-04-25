# Continuous Monitoring and Alerting Procedures

**Document ID:** SECURITY-SOP-008
**Version:** 1.0
**Last Updated:** February 5, 2026
**Owner:** Engineering Lead / Security Lead
**Review Frequency:** Quarterly
**SOC 2 Criteria:** CC4.1, CC4.2, CC7.2, CC7.3

---

## Purpose

This document establishes Halogate's continuous monitoring and alerting procedures to detect security events, performance issues, and operational anomalies in real-time, enabling rapid response and maintaining system availability.

---

## Monitoring Architecture

### Monitoring Stack

| Layer            | Tool                                      | Purpose                              |
| ---------------- | ----------------------------------------- | ------------------------------------ |
| Application Logs | Replit Logs + Sentry                      | Error tracking, application events   |
| Infrastructure   | AWS CloudWatch                            | Resource metrics, AWS service health |
| Security Events  | AWS CloudTrail + GuardDuty                | API activity, threat detection       |
| Uptime           | External monitoring (UptimeRobot/Pingdom) | Availability checks                  |
| Database         | PostgreSQL logs + metrics                 | Query performance, connections       |
| API Performance  | Application instrumentation               | Response times, error rates          |

### Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                     MONITORING DATA FLOW                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────────────────┐ │
│  │ APPLICATION  │   │ INFRASTRUCTURE│   │   SECURITY EVENTS        │ │
│  │              │   │              │   │                          │ │
│  │ • App logs   │   │ • CloudWatch │   │ • CloudTrail             │ │
│  │ • Sentry     │   │ • DB metrics │   │ • GuardDuty              │ │
│  │ • API metrics│   │ • Container  │   │ • WAF logs               │ │
│  └──────┬───────┘   └──────┬───────┘   └────────────┬─────────────┘ │
│         │                  │                        │               │
│         └──────────────────┼────────────────────────┘               │
│                            ▼                                         │
│                   ┌─────────────────┐                               │
│                   │ CENTRALIZED     │                               │
│                   │ LOG AGGREGATION │                               │
│                   │                 │                               │
│                   │ • Structured    │                               │
│                   │ • Searchable    │                               │
│                   │ • Retained 2yrs │                               │
│                   └────────┬────────┘                               │
│                            │                                         │
│              ┌─────────────┼─────────────┐                          │
│              ▼             ▼             ▼                          │
│      ┌───────────┐  ┌───────────┐  ┌───────────┐                   │
│      │ DASHBOARDS│  │  ALERTS   │  │ REPORTS   │                   │
│      │           │  │           │  │           │                   │
│      │ Real-time │  │ Threshold │  │ Daily     │                   │
│      │ metrics   │  │ triggered │  │ Weekly    │                   │
│      └───────────┘  └───────────┘  └───────────┘                   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Alert Categories and Severity

### Alert Severity Levels

| Level | Name     | Response Time     | Examples                                          |
| ----- | -------- | ----------------- | ------------------------------------------------- |
| P1    | Critical | 15 minutes        | Service down, security breach, data loss          |
| P2    | High     | 1 hour            | Degraded performance, failed authentication spike |
| P3    | Medium   | 4 hours           | Elevated error rates, approaching capacity        |
| P4    | Low      | Next business day | Minor anomalies, informational                    |

### Alert Categories

| Category         | Description                               | Default Severity |
| ---------------- | ----------------------------------------- | ---------------- |
| **Availability** | Service up/down, health checks            | P1-P2            |
| **Security**     | Authentication failures, threat detection | P1-P2            |
| **Performance**  | Response times, throughput                | P2-P3            |
| **Capacity**     | Resource utilization, limits              | P2-P3            |
| **Data**         | Database issues, backup failures          | P1-P2            |
| **Compliance**   | Policy violations, audit events           | P2-P3            |

---

## Alert Definitions

### Availability Alerts

| Alert                    | Condition                              | Severity | Notification        |
| ------------------------ | -------------------------------------- | -------- | ------------------- |
| Service Down             | Health check fails 3 consecutive times | P1       | Slack + SMS + Email |
| High Error Rate          | 5xx errors >5% over 5 minutes          | P2       | Slack + Email       |
| Health Check Degraded    | Response time >5s                      | P3       | Slack               |
| SSL Certificate Expiring | <14 days to expiration                 | P2       | Slack + Email       |
| SSL Certificate Expired  | Certificate expired                    | P1       | Slack + SMS + Email |

### Security Alerts

| Alert                    | Condition                               | Severity | Notification        |
| ------------------------ | --------------------------------------- | -------- | ------------------- |
| Brute Force Detected     | >10 failed logins from same IP in 5 min | P1       | Slack + SMS         |
| Unusual Admin Activity   | Admin action outside business hours     | P2       | Slack + Email       |
| GuardDuty Finding (High) | High severity GuardDuty alert           | P1       | Slack + SMS + Email |
| GuardDuty Finding (Med)  | Medium severity GuardDuty alert         | P2       | Slack + Email       |
| Unauthorized API Access  | 403 errors >10/min from same source     | P2       | Slack               |
| Data Exfiltration Risk   | Unusual large data download             | P1       | Slack + SMS         |
| Root Account Usage       | Any root account API activity           | P1       | Slack + SMS + Email |

### Performance Alerts

| Alert                  | Condition                     | Severity | Notification |
| ---------------------- | ----------------------------- | -------- | ------------ |
| High Response Time     | p95 latency >2s for 5 minutes | P2       | Slack        |
| Database Slow Queries  | Queries >5s detected          | P3       | Slack        |
| API Rate Limit Reached | Rate limit triggered          | P3       | Slack        |
| Memory Pressure        | Memory usage >85%             | P2       | Slack        |
| CPU Spike              | CPU >90% for 10 minutes       | P2       | Slack        |

### Capacity Alerts

| Alert                | Condition              | Severity | Notification  |
| -------------------- | ---------------------- | -------- | ------------- |
| Database Storage     | >80% storage used      | P2       | Slack + Email |
| Database Connections | >80% max connections   | P2       | Slack         |
| Object Storage Quota | >80% quota used        | P3       | Slack         |
| API Quota Warning    | >80% monthly API quota | P3       | Email         |

### Data/Backup Alerts

| Alert                       | Condition                         | Severity | Notification        |
| --------------------------- | --------------------------------- | -------- | ------------------- |
| Backup Failed               | Automated backup did not complete | P1       | Slack + SMS + Email |
| Backup Delayed              | Backup >1 hour late               | P2       | Slack + Email       |
| Replication Lag             | DB replication lag >60s           | P2       | Slack               |
| Data Integrity Check Failed | Checksum mismatch detected        | P1       | Slack + SMS         |

---

## Notification Channels

### Channel Configuration

| Channel                    | Use Case              | Configuration          |
| -------------------------- | --------------------- | ---------------------- |
| **Slack #alerts-critical** | P1 alerts             | @channel notification  |
| **Slack #alerts-high**     | P2 alerts             | @here notification     |
| **Slack #alerts-info**     | P3-P4 alerts          | No mention             |
| **Email**                  | All P1-P3 + summaries | Team distribution list |
| **SMS/PagerDuty**          | P1 only               | On-call rotation       |

### Escalation Matrix

| Time Since Alert | Action                     |
| ---------------- | -------------------------- |
| 0 minutes        | Primary on-call notified   |
| 15 minutes (P1)  | Secondary on-call notified |
| 30 minutes (P1)  | Engineering Lead notified  |
| 1 hour (P1)      | CEO notified               |
| 4 hours (P2)     | Engineering Lead notified  |

### On-Call Rotation

**Schedule:** Weekly rotation (Monday 9AM to Monday 9AM UTC)

**Responsibilities:**

- Monitor alert channels during on-call period
- Acknowledge alerts within response SLA
- Triage and begin remediation or escalate
- Document actions in incident ticket
- Handoff summary to next on-call

---

## Dashboard Requirements

### Operations Dashboard

**Refresh Rate:** Real-time (30-second intervals)

**Panels:**

1. **Service Health Overview**
   - All service status (green/yellow/red)
   - Current uptime percentage
   - Active incidents count

2. **Request Metrics**
   - Requests per second
   - Error rate percentage
   - p50/p95/p99 response times

3. **Resource Utilization**
   - CPU usage trend
   - Memory usage trend
   - Database connections

4. **Recent Alerts**
   - Last 24 hours alerts by severity
   - Unacknowledged alerts
   - Alert trend (increasing/decreasing)

### Security Dashboard

**Refresh Rate:** 5-minute intervals

**Panels:**

1. **Authentication Activity**
   - Login success/failure rates
   - Failed logins by source
   - MFA usage percentage

2. **Threat Detection**
   - GuardDuty findings (last 7 days)
   - Blocked requests (WAF)
   - Suspicious activity events

3. **Access Patterns**
   - API calls by endpoint
   - Admin actions timeline
   - Data access events

4. **Compliance Status**
   - Policy violations
   - Audit log completeness
   - Encryption status

---

## Log Requirements

### Required Log Events

| Category            | Events to Log                             | Retention |
| ------------------- | ----------------------------------------- | --------- |
| **Authentication**  | Login success/failure, logout, MFA events | 2 years   |
| **Authorization**   | Access granted/denied, permission changes | 2 years   |
| **Data Access**     | Read/write/delete of sensitive data       | 2 years   |
| **Admin Actions**   | All administrative operations             | 2 years   |
| **System Events**   | Startup, shutdown, configuration changes  | 1 year    |
| **Security Events** | Alerts, blocked requests, anomalies       | 2 years   |
| **API Calls**       | All API requests with metadata            | 1 year    |
| **Errors**          | All application errors with stack traces  | 1 year    |

### Log Format Standard

```json
{
  "timestamp": "2026-02-05T14:30:00.000Z",
  "level": "INFO|WARN|ERROR|DEBUG",
  "service": "api|worker|scheduler",
  "traceId": "abc123",
  "userId": "user_id (if applicable)",
  "orgId": "org_id (tenant isolation)",
  "action": "action_performed",
  "resource": "resource_type/resource_id",
  "outcome": "success|failure",
  "metadata": {
    "ip": "client_ip",
    "userAgent": "browser/version",
    "duration_ms": 123
  },
  "message": "Human readable description"
}
```

### PII Masking

**Always Mask:**

- Email addresses → `j***@example.com`
- Phone numbers → `***-***-1234`
- API keys → `sk-***...***abc`
- Passwords → `[REDACTED]`
- SSN/Tax IDs → `***-**-1234`

---

## Alert Response Procedures

### P1 Critical Alert Response

```
┌─────────────────────────────────────────────────────────────────┐
│                 P1 CRITICAL ALERT RESPONSE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  T+0 min    ┌─────────────────────────────────────────────┐    │
│             │ ALERT TRIGGERED                              │    │
│             │ • On-call receives notification              │    │
│             │ • Acknowledge within 5 minutes               │    │
│             └─────────────────────────────────────────────┘    │
│                              │                                   │
│  T+5 min    ┌─────────────────────────────────────────────┐    │
│             │ INITIAL TRIAGE                               │    │
│             │ • Verify alert is genuine (not false positive)│    │
│             │ • Assess impact and scope                    │    │
│             │ • Open incident channel: #incident-YYYYMMDD  │    │
│             └─────────────────────────────────────────────┘    │
│                              │                                   │
│  T+15 min   ┌─────────────────────────────────────────────┐    │
│             │ CONTAINMENT                                  │    │
│             │ • Implement immediate mitigation             │    │
│             │ • Escalate if unable to contain              │    │
│             │ • Update status page if customer-impacting   │    │
│             └─────────────────────────────────────────────┘    │
│                              │                                   │
│  T+30 min   ┌─────────────────────────────────────────────┐    │
│             │ COMMUNICATION                                │    │
│             │ • Notify stakeholders of incident            │    │
│             │ • Provide initial assessment                 │    │
│             │ • Set expectation for next update            │    │
│             └─────────────────────────────────────────────┘    │
│                              │                                   │
│  Ongoing    ┌─────────────────────────────────────────────┐    │
│             │ RESOLUTION                                   │    │
│             │ • Work to full resolution                    │    │
│             │ • Update every 30 minutes until resolved     │    │
│             │ • Document all actions taken                 │    │
│             └─────────────────────────────────────────────┘    │
│                              │                                   │
│  Post       ┌─────────────────────────────────────────────┐    │
│             │ POST-INCIDENT                                │    │
│             │ • Close incident channel                     │    │
│             │ • Create post-incident review ticket         │    │
│             │ • Schedule retrospective within 72 hours     │    │
│             └─────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Alert Acknowledgment Template

```markdown
## Alert Acknowledged

**Alert ID:** [Alert ID]
**Acknowledged By:** [Name]
**Time:** [Timestamp]
**Initial Assessment:** [Brief description]
**Immediate Actions:** [What you're doing now]
**Next Update:** [Time of next update]
```

---

## Monitoring Maintenance

### Daily Checks

- [ ] Review overnight P1/P2 alerts
- [ ] Check dashboard for anomalies
- [ ] Verify all monitoring agents healthy
- [ ] Review alert noise (tune if needed)

### Weekly Reviews

- [ ] Alert volume and trends
- [ ] False positive rate
- [ ] Response time metrics
- [ ] On-call handoff summary
- [ ] Threshold adjustment needs

### Monthly Reviews

- [ ] Dashboard effectiveness
- [ ] New monitoring requirements
- [ ] Tool/integration updates
- [ ] Capacity planning review
- [ ] Alert rule optimization

### Quarterly Reviews

- [ ] Full monitoring coverage audit
- [ ] SLA compliance review
- [ ] Tool evaluation (keep/replace)
- [ ] Training needs assessment

---

## Evidence for SOC 2 Audits

### Documentation to Provide

1. Monitoring architecture diagram
2. Alert definitions and thresholds
3. Notification channel configurations
4. Escalation matrix
5. Sample alert and response records
6. Dashboard screenshots
7. Log retention evidence
8. On-call rotation records

### Sample Evidence Package

```
/evidence/continuous-monitoring/
├── architecture/
│   ├── monitoring-architecture-diagram.pdf
│   └── data-flow-diagram.pdf
├── configurations/
│   ├── alert-definitions.json
│   ├── notification-channels.json
│   └── escalation-matrix.pdf
├── dashboards/
│   ├── operations-dashboard-screenshot.png
│   ├── security-dashboard-screenshot.png
│   └── dashboard-configurations.json
├── alerts/
│   ├── sample-p1-alert-response.pdf
│   ├── sample-p2-alert-response.pdf
│   ├── alert-volume-monthly.csv
│   └── response-time-metrics.pdf
├── logs/
│   ├── log-retention-policy.pdf
│   ├── sample-log-entries.json
│   └── pii-masking-evidence.pdf
├── on-call/
│   ├── rotation-schedule-q1.pdf
│   └── handoff-summaries/
└── reviews/
    ├── weekly-review-samples/
    └── quarterly-review-q1.pdf
```

---

## Alert Tuning Guidelines

### Reducing Alert Fatigue

**Symptoms of Alert Fatigue:**

- Team ignoring or delaying acknowledgment
- High false positive rate (>20%)
- Alerts not leading to action
- On-call burnout

**Tuning Actions:**

1. Raise thresholds for noisy alerts
2. Add time-based conditions (sustained duration)
3. Correlate related alerts into single notification
4. Demote non-actionable alerts to lower severity
5. Create runbooks for common alerts
6. Schedule non-urgent alerts for business hours

### Alert Quality Metrics

| Metric                   | Target      | Action if Missed              |
| ------------------------ | ----------- | ----------------------------- |
| Actionable rate          | >80%        | Tune or remove non-actionable |
| False positive rate      | <20%        | Adjust thresholds             |
| Mean time to acknowledge | <15min (P1) | Review notification channels  |
| Alert-to-incident ratio  | >50% for P1 | Review severity assignments   |

---

## Implementation Checklist

### Phase 1: Foundation (Complete by Feb 15, 2026)

- [ ] Configure Sentry for application error tracking
- [ ] Enable CloudTrail for API activity logging
- [ ] Set up basic uptime monitoring
- [ ] Create #alerts Slack channels
- [ ] Define on-call rotation

### Phase 2: Security Monitoring (Complete by Feb 28, 2026)

- [ ] Enable GuardDuty
- [ ] Configure authentication failure alerts
- [ ] Set up admin activity monitoring
- [ ] Create security dashboard

### Phase 3: Performance & Capacity (Complete by Mar 15, 2026)

- [ ] Implement response time tracking
- [ ] Configure resource utilization alerts
- [ ] Set up database monitoring
- [ ] Create operations dashboard

### Phase 4: Optimization (Ongoing)

- [ ] Weekly alert tuning reviews
- [ ] Monthly coverage audits
- [ ] Quarterly tool evaluation

---

## Document Control

| Version | Date             | Author            | Changes         |
| ------- | ---------------- | ----------------- | --------------- |
| 1.0     | February 5, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review:** May 2026
