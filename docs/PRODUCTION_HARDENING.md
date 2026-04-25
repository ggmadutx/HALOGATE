# Production Hardening Guide

## Overview

This guide covers **production-ready security hardening** features for Halogate:

✅ **Automated Encrypted Backups** - Scheduled backups with retention policies
✅ **Malware Scanning** - ClamAV integration for virus detection
✅ **Encrypted File Storage** - AES-256-GCM encryption at rest
✅ **Organization Isolation** - Multi-tenant data separation
✅ **Audit Logging** - Complete activity tracking
✅ **Disaster Recovery** - Point-in-time restoration

---

## Table of Contents

1. [Automated Backups](#automated-backups)
2. [Malware Scanning](#malware-scanning)
3. [Production Deployment](#production-deployment)
4. [Monitoring & Alerts](#monitoring--alerts)
5. [Disaster Recovery](#disaster-recovery)
6. [Security Checklist](#security-checklist)

---

## Automated Backups

### Features

- **Scheduled backups** with cron-like scheduling
- **Three backup types**: Full, Database, Files
- **Compression** with gzip (reduces storage by ~70%)
- **Encryption** for database backups (AES-256-GCM)
- **Retention policies** with automatic cleanup
- **Point-in-time recovery** with restore capabilities

### Setup

#### 1. Configure Environment Variables

Add to `.env`:

```bash
# Enable automated backups
BACKUP_ENABLED=true

# Backup directory
BACKUP_DIR=/path/to/backups

# Retention period (30 days)
BACKUP_RETENTION_DAYS=30

# Enable encryption for database backups
BACKUP_ENCRYPTION_ENABLED=true

# Backup schedules (cron format)
BACKUP_SCHEDULE_FULL=0 2 * * *           # Daily at 2:00 AM
BACKUP_SCHEDULE_DATABASE=0 */6 * * *     # Every 6 hours
BACKUP_SCHEDULE_FILES=0 3 * * *          # Daily at 3:00 AM
BACKUP_CLEANUP_SCHEDULE=0 4 * * 0        # Weekly on Sunday 4:00 AM
```

#### 2. Create Backup Directory

```bash
mkdir -p /path/to/backups
chmod 700 /path/to/backups
```

#### 3. Verify Backup Service

The backup scheduler starts automatically when the application starts (if `BACKUP_ENABLED=true`).

Check scheduler status:

```bash
curl -X GET http://localhost:5000/api/backups/scheduler/status \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Manual Backups

Create immediate backup via API:

```bash
# Full backup (database + files)
curl -X POST http://localhost:5000/api/backups/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type": "full"}'

# Database only
curl -X POST http://localhost:5000/api/backups/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type": "database"}'

# Files only
curl -X POST http://localhost:5000/api/backups/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type": "files"}'
```

### List Backups

```bash
curl -X GET http://localhost:5000/api/backups \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "database-2026-01-08T02-00-00-000Z.sql.gz.enc",
      "type": "database",
      "timestamp": "2026-01-08T02:00:00.000Z",
      "size": 52428800,
      "compressed": true,
      "encrypted": true,
      "filePath": "/backups/database/database-2026-01-08T02-00-00-000Z.sql.gz.enc",
      "checksum": "a1b2c3d4...",
      "status": "completed",
      "duration": 5432
    }
  ]
}
```

### Restore from Backup

```bash
curl -X POST http://localhost:5000/api/backups/restore \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "backupPath": "/backups/database/database-2026-01-08T02-00-00-000Z.sql.gz.enc",
    "type": "database"
  }'
```

**⚠️ WARNING:** Restoring a database backup will overwrite the current database!

### Backup Storage Strategies

#### Local Disk

Default configuration stores backups on local disk:

- **Pros**: Fast, simple, no external dependencies
- **Cons**: Single point of failure, limited by disk space

#### Network Attached Storage (NAS)

Mount NAS and point `BACKUP_DIR` to mounted directory:

```bash
# Mount NAS
mount -t nfs nas.example.com:/backups /mnt/backups

# Configure
BACKUP_DIR=/mnt/backups
```

#### Cloud Storage (S3/Azure)

Use post-backup script to sync to cloud:

```bash
# Add to cron or systemd timer
#!/bin/bash
aws s3 sync /backups s3://your-bucket/halogate-backups/ \
  --storage-class STANDARD_IA \
  --sse AES256
```

#### Recommended Strategy

**3-2-1 Backup Rule:**

- **3** copies of data (production + 2 backups)
- **2** different media types (local disk + cloud storage)
- **1** off-site copy (cloud or remote datacenter)

---

## Malware Scanning

### Features

- **ClamAV integration** for virus and malware detection
- **Real-time scanning** before file encryption
- **Automatic quarantine** of infected files
- **Virus definition updates** (automated via freshclam)
- **Audit trail** for scan results

### Setup

#### 1. Install ClamAV

**Ubuntu/Debian:**

```bash
sudo apt-get update
sudo apt-get install clamav clamav-daemon
```

**macOS:**

```bash
brew install clamav
```

**CentOS/RHEL:**

```bash
sudo yum install clamav clamd
```

#### 2. Start ClamAV Daemon

```bash
# Ubuntu/Debian
sudo systemctl start clamav-daemon
sudo systemctl enable clamav-daemon

# Check status
sudo systemctl status clamav-daemon
```

#### 3. Update Virus Definitions

```bash
sudo freshclam
```

This downloads the latest virus signatures (~200MB).

#### 4. Configure Environment

Add to `.env`:

```bash
# Enable malware scanning
MALWARE_SCAN_ENABLED=true

# Scan timeout (30 seconds)
MALWARE_SCAN_TIMEOUT=30000

# Quarantine directory
QUARANTINE_DIR=./quarantine

# ClamAV socket path
CLAMAV_SOCKET=/var/run/clamav/clamd.ctl
```

#### 5. Create Quarantine Directory

```bash
mkdir -p quarantine
chmod 700 quarantine
```

### Verify Malware Scanner

Check ClamAV health:

```bash
curl -X GET http://localhost:5000/api/malware/health \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Response:

```json
{
  "success": true,
  "data": {
    "healthy": true,
    "enabled": true
  }
}
```

### How It Works

1. **File Upload** → User uploads file via API
2. **Malware Scan** → File scanned by ClamAV before encryption
3. **If Clean** → File encrypted and stored
4. **If Infected** → File quarantined, upload rejected, user notified

### List Quarantined Files

```bash
curl -X GET http://localhost:5000/api/malware/quarantined \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "filename": "2026-01-08T12-00-00-000Z-Eicar-Test-Signature-malicious.pdf",
      "quarantinedAt": "2026-01-08T12:00:00.000Z",
      "virusName": "Eicar-Test-Signature",
      "fileSize": 68
    }
  ]
}
```

### Delete Quarantined File

```bash
curl -X DELETE http://localhost:5000/api/malware/quarantined/FILENAME \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Virus Definitions

Manually trigger update via API:

```bash
curl -X POST http://localhost:5000/api/malware/update-definitions \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Automated Updates:**
Set up cron job to update definitions daily:

```bash
# Add to /etc/cron.daily/freshclam
#!/bin/bash
/usr/bin/freshclam --quiet
```

### Performance Considerations

- **Scan time**: ~2-10ms per MB (depends on CPU)
- **Memory usage**: ~200-500MB for ClamAV daemon
- **CPU usage**: Spikes during scan (~20-50% single core)

For high-volume uploads (>1000 files/hour), consider:

- Dedicated scanning server
- Asynchronous scanning queue
- Multiple ClamAV daemon instances

---

## Production Deployment

### Pre-Deployment Checklist

#### Security

- [ ] Generate new `FILE_ENCRYPTION_KEY` (never reuse dev keys)
- [ ] Generate new `SESSION_SECRET`
- [ ] Enable HTTPS (SSL/TLS certificates)
- [ ] Configure firewall rules (allow only necessary ports)
- [ ] Enable database encryption at rest
- [ ] Set restrictive file permissions (chmod 600 for sensitive files)
- [ ] Disable debug mode (`DEBUG=false`)
- [ ] Configure rate limiting
- [ ] Enable audit logging

#### Backup Configuration

- [ ] Set `BACKUP_ENABLED=true`
- [ ] Configure backup schedules for production hours
- [ ] Test backup creation manually
- [ ] Test restore process on staging
- [ ] Configure off-site backup storage (S3/Azure)
- [ ] Set up backup monitoring and alerts

#### Malware Scanning

- [ ] Install ClamAV on production servers
- [ ] Start ClamAV daemon and verify status
- [ ] Update virus definitions (`freshclam`)
- [ ] Set `MALWARE_SCAN_ENABLED=true`
- [ ] Test scan with EICAR test file
- [ ] Configure automated definition updates

#### Monitoring

- [ ] Set up health check endpoints
- [ ] Verify Sentry error monitoring is configured (already set up via SENTRY_DSN)
- [ ] Set up log aggregation (e.g., ELK, Splunk)
- [ ] Configure alert rules for:
  - Backup failures
  - Malware detections
  - Disk space warnings
  - Database connection issues
  - High error rates

### Environment Configuration

Production `.env` template:

```bash
NODE_ENV=production
PORT=5000

# Database (use managed PostgreSQL in production)
DATABASE_URL=postgresql://user:password@production-db.example.com:5432/halogate

# File Encryption (MUST be different from dev/staging)
FILE_ENCRYPTION_KEY=YOUR_PRODUCTION_KEY_HERE
UPLOAD_DIR=/var/lib/halogate/secure-uploads
MAX_FILE_AGE_DAYS=365

# Backups
BACKUP_ENABLED=true
BACKUP_DIR=/var/lib/halogate/backups
BACKUP_RETENTION_DAYS=30
BACKUP_ENCRYPTION_ENABLED=true
BACKUP_SCHEDULE_FULL=0 2 * * *
BACKUP_SCHEDULE_DATABASE=0 */6 * * *
BACKUP_SCHEDULE_FILES=0 3 * * *
BACKUP_CLEANUP_SCHEDULE=0 4 * * 0

# Malware Scanning
MALWARE_SCAN_ENABLED=true
MALWARE_SCAN_TIMEOUT=30000
QUARANTINE_DIR=/var/lib/halogate/quarantine
CLAMAV_SOCKET=/var/run/clamav/clamd.ctl

# Monitoring
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
LOG_LEVEL=info
```

### Systemd Service

Create `/etc/systemd/system/halogate.service`:

```ini
[Unit]
Description=Halogate Compliance Platform
After=network.target postgresql.service clamav-daemon.service

[Service]
Type=simple
User=halogate
WorkingDirectory=/opt/halogate
EnvironmentFile=/opt/halogate/.env
ExecStart=/usr/bin/node /opt/halogate/dist/server/index.js
Restart=always
RestartSec=10

# Security hardening
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/var/lib/halogate

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl enable halogate
sudo systemctl start halogate
sudo systemctl status halogate
```

---

## Monitoring & Alerts

### Health Check Endpoints

Monitor these endpoints for uptime:

```bash
# Application health
GET /api/health

# Database health
GET /api/health/database

# File encryption health
GET /api/health/encryption

# ClamAV health
GET /api/malware/health

# Backup scheduler status
GET /api/backups/scheduler/status
```

### Metrics to Monitor

| Metric                | Threshold | Alert    |
| --------------------- | --------- | -------- |
| Backup success rate   | <95%      | Critical |
| Malware detections    | >10/day   | Warning  |
| Disk space (backups)  | <10% free | Critical |
| Disk space (uploads)  | <20% free | Warning  |
| ClamAV daemon status  | Down      | Critical |
| Database backup age   | >24 hours | Warning  |
| Failed login attempts | >100/hour | Warning  |
| API error rate        | >5%       | Critical |

### Alert Configuration Examples

**PagerDuty:**

```bash
curl -X POST https://events.pagerduty.com/v2/enqueue \
  -H "Content-Type: application/json" \
  -d '{
    "routing_key": "YOUR_ROUTING_KEY",
    "event_action": "trigger",
    "payload": {
      "summary": "Halogate backup failed",
      "severity": "critical",
      "source": "halogate-prod",
      "custom_details": {
        "backup_type": "database",
        "error": "Connection timeout"
      }
    }
  }'
```

**Slack Webhook:**

```bash
curl -X POST https://hooks.slack.com/services/YOUR/WEBHOOK/URL \
  -H "Content-Type: application/json" \
  -d '{
    "text": ":warning: Halogate: Malware detected",
    "attachments": [{
      "color": "danger",
      "fields": [
        {"title": "Virus", "value": "Eicar-Test-Signature", "short": true},
        {"title": "File", "value": "document.pdf", "short": true}
      ]
    }]
  }'
```

---

## Disaster Recovery

### Recovery Time Objective (RTO)

Target: **< 1 hour** to restore full service

### Recovery Point Objective (RPO)

Target: **< 6 hours** of data loss (based on backup frequency)

### Disaster Scenarios

#### 1. Database Corruption

**Detection**: Failed queries, data integrity errors

**Recovery:**

```bash
# 1. Stop application
sudo systemctl stop halogate

# 2. Identify latest backup
curl -X GET http://localhost:5000/api/backups

# 3. Restore database
curl -X POST http://localhost:5000/api/backups/restore \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"backupPath": "/backups/database/latest.sql.gz.enc", "type": "database"}'

# 4. Verify database integrity
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"

# 5. Restart application
sudo systemctl start halogate
```

**Time Estimate**: 15-30 minutes

#### 2. File Storage Loss

**Detection**: Missing files, encryption errors

**Recovery:**

```bash
# 1. Stop application
sudo systemctl stop halogate

# 2. Restore files from backup
curl -X POST http://localhost:5000/api/backups/restore \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"backupPath": "/backups/files/latest.tar.gz", "type": "files"}'

# 3. Verify file count
find secure-uploads -type f | wc -l

# 4. Restart application
sudo systemctl start halogate
```

**Time Estimate**: 10-20 minutes

#### 3. Complete System Failure

**Recovery:**

```bash
# 1. Provision new server
# 2. Install dependencies (Node.js, PostgreSQL, ClamAV)
# 3. Deploy application code
# 4. Restore database from backup
# 5. Restore files from backup
# 6. Restore configuration from version control
# 7. Start services
# 8. Verify health checks
```

**Time Estimate**: 30-60 minutes

---

## Security Checklist

### Production Security Hardening

- [x] **File encryption at rest** (AES-256-GCM)
- [x] **Encrypted database backups**
- [x] **Malware scanning on uploads**
- [x] **Organization data isolation**
- [x] **Audit logging** (all operations)
- [x] **Automated backup retention**
- [ ] **HTTPS/TLS** (SSL certificates)
- [ ] **Database connection pooling**
- [ ] **Rate limiting** (API endpoints)
- [ ] **DDoS protection** (Cloudflare/AWS Shield)
- [ ] **Intrusion detection** (fail2ban)
- [ ] **Log rotation** (logrotate)
- [ ] **Secrets management** (Vault/AWS Secrets Manager)
- [ ] **Container security** (if using Docker)
- [ ] **Network segmentation** (VPC/firewall rules)
- [ ] **Penetration testing**
- [ ] **Security audit** (third-party)
- [ ] **SOC 2 Type II certification**

### Compliance Requirements

| Requirement                            | Implemented | Notes                 |
| -------------------------------------- | ----------- | --------------------- |
| **GDPR Art. 32** - Encryption at rest  | ✅          | AES-256-GCM           |
| **GDPR Art. 32** - Backup and recovery | ✅          | Automated backups     |
| **GDPR Art. 33** - Breach notification | ⚠️          | Manual process        |
| **SOC 2** - Access controls            | ✅          | Org isolation         |
| **SOC 2** - Change management          | ✅          | Audit logs            |
| **SOC 2** - Backup & recovery          | ✅          | Automated + tested    |
| **ISO 27001** - Malware protection     | ✅          | ClamAV scanning       |
| **ISO 27001** - Incident response      | ⚠️          | Documented procedures |
| **HIPAA** - Data integrity             | ✅          | Auth tags, checksums  |
| **PCI DSS** - Encryption               | ✅          | AES-256-GCM           |

**Legend:**

- ✅ Fully implemented
- ⚠️ Partially implemented
- ❌ Not implemented

---

## Support

For production deployment assistance:

- **Email**: support@halogate.io
- **Documentation**: https://docs.halogate.io
- **Emergency Support**: +1 (555) 123-4567

---

**Last Updated:** January 8, 2026
**Version:** 1.0.0
