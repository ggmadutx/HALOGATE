# Replit Deployment Guide: ClamAV & Production Setup

## Overview

This guide covers deploying Halogate with full production features on Replit, including:

- ✅ ClamAV malware scanning
- ✅ Automated encrypted backups
- ✅ File encryption (AES-256-GCM)
- ✅ PostgreSQL database
- ✅ Production-ready configuration

---

## Prerequisites

- [x] Replit account with Hacker plan (recommended for production)
- [x] Git repository pushed (already done)
- [x] PostgreSQL database configured
- [x] Environment variables set

---

## Step 1: Configure Replit.nix for ClamAV

The `replit.nix` file has been created with ClamAV dependency:

```nix
{ pkgs }: {
  deps = [
    pkgs.clamav
  ];
}
```

**Action Required:** Restart your Repl to install ClamAV.

### How to Restart Repl:

1. Click the **Stop** button (red square icon)
2. Wait for the Repl to fully stop
3. Click the **Run** button (green play icon)
4. Wait for the Repl to restart (~30-60 seconds)

---

## Step 2: Run ClamAV Setup Script

After the Repl restarts with ClamAV installed:

```bash
./scripts/setup-clamav.sh
```

This script will:

1. ✅ Verify ClamAV installation
2. ✅ Create necessary directories
3. ✅ Configure ClamAV daemon
4. ✅ Update virus definitions (~200MB download)
5. ✅ Start ClamAV daemon
6. ✅ Test malware detection with EICAR test file
7. ✅ Update `.env` with ClamAV settings

**Expected output:**

```
🦠 Halogate ClamAV Setup Script
================================

📋 Step 1: Checking ClamAV installation...
✅ ClamAV installed: ClamAV 1.0.4

📁 Step 2: Creating directories...
✅ Directories created

⚙️  Step 3: Creating ClamAV configuration...
✅ Configuration files created

🔄 Step 4: Updating virus definitions (this may take a few minutes)...
✅ Virus definitions updated successfully

🚀 Step 5: Starting ClamAV daemon...
✅ ClamAV daemon started (PID: 12345)

⏳ Waiting for daemon to initialize...

🧪 Step 6: Testing ClamAV daemon...
✅ ClamAV daemon is responsive

🦠 Step 7: Creating EICAR test virus file...
✅ Test file created: /tmp/eicar.txt

🔍 Step 8: Testing malware scan...
✅ ClamAV successfully detected test virus!

📝 Step 9: Updating environment configuration...
✅ .env file updated

✨ ClamAV Setup Complete!
```

---

## Step 3: Configure Environment Variables

The setup script automatically adds ClamAV configuration to `.env`. Verify these settings:

```bash
# View ClamAV configuration
grep MALWARE .env
grep CLAMAV .env
grep QUARANTINE .env
```

**Expected output:**

```bash
MALWARE_SCAN_ENABLED=true
MALWARE_SCAN_TIMEOUT=30000
QUARANTINE_DIR=./quarantine
CLAMAV_SOCKET=/tmp/clamav/socket/clamd.ctl
```

### Additional Environment Variables to Set

Ensure you have the following in your `.env` file or Replit Secrets:

```bash
# File Encryption (REQUIRED)
FILE_ENCRYPTION_KEY=<your-generated-key-from-env-example>

# Backup Configuration
BACKUP_ENABLED=true
BACKUP_DIR=./backups
BACKUP_RETENTION_DAYS=30
BACKUP_ENCRYPTION_ENABLED=true

# Database (should already be set)
DATABASE_URL=<your-replit-postgres-url>

# Node Environment
NODE_ENV=production
```

To add secrets in Replit:

1. Click the **Lock icon** (Secrets) in the left sidebar
2. Add each environment variable as a key-value pair
3. Click **Add secret** for each

---

## Step 4: Restart Application

After ClamAV setup, restart the application:

```bash
npm run dev
```

**Or** click the green **Run** button in Replit.

---

## Step 5: Verify Installation

### Test ClamAV Health

```bash
curl -X GET http://localhost:5000/api/malware/health
```

**Expected response:**

```json
{
  "success": true,
  "data": {
    "healthy": true,
    "enabled": true
  }
}
```

### Test File Upload with Malware Scan

Upload a test file (will be scanned automatically):

```bash
echo "Test file content" > test.txt

curl -X POST http://localhost:5000/api/files/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@test.txt" \
  -F "category=test"
```

**Expected response:**

```json
{
  "success": true,
  "data": {
    "id": "abc123...",
    "originalFilename": "test.txt",
    "size": 17,
    "encryptedSize": 49,
    "category": "test"
  }
}
```

### Test Backup Creation

```bash
curl -X POST http://localhost:5000/api/backups/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type": "database"}'
```

**Expected response:**

```json
{
  "success": true,
  "data": {
    "type": "database",
    "results": [
      {
        "status": "completed",
        "size": 52428800,
        "duration": 5432
      }
    ]
  }
}
```

---

## Step 6: Monitor ClamAV Daemon

### Check if daemon is running:

```bash
pgrep -fl clamd
```

**Expected output:**

```
12345 clamd --config-file=/tmp/clamav/clamd.conf
```

### View daemon logs:

```bash
tail -f /tmp/clamav/clamd.log
```

### Restart ClamAV daemon if needed:

```bash
pkill clamd
clamd --config-file=/tmp/clamav/clamd.conf &
```

---

## Important Notes for Replit

### 🔄 ClamAV Persistence

**Problem:** ClamAV daemon stops when Repl stops/sleeps.

**Solution:** Re-run setup script when Repl restarts:

```bash
./scripts/setup-clamav.sh
```

**Automated Solution:** Add to `.replit` file (already configured):

```toml
[workflows.workflow.tasks]
task = "shell.exec"
args = "bash -c 'if [ -f scripts/setup-clamav.sh ]; then ./scripts/setup-clamav.sh; fi && npm run dev'"
```

### 💾 Database Backups

**Location:** Backups stored in `./backups` directory

**Persistence:** Backed up with Replit storage (persists across restarts)

**Cloud Backup:** For production, configure external backup storage:

- Replit Database backups (automatic)
- AWS S3 (recommended for long-term)
- Azure Blob Storage

### 🦠 Virus Definition Updates

**Frequency:** Update definitions daily for best protection

**Manual update:**

```bash
freshclam --config-file=/tmp/clamav/freshclam.conf
```

**Automated update:** Add cron job or scheduled workflow

---

## Deployment Checklist

- [ ] Restart Repl to install ClamAV (via replit.nix)
- [ ] Run `./scripts/setup-clamav.sh`
- [ ] Verify ClamAV daemon is running
- [ ] Test malware health endpoint
- [ ] Configure environment variables (.env or Secrets)
- [ ] Test file upload with malware scan
- [ ] Test backup creation
- [ ] Test backup restoration (on staging first!)
- [ ] Configure monitoring alerts (Replit or external)
- [ ] Document ClamAV restart procedure for team
- [ ] Set up scheduled virus definition updates

---

## Troubleshooting

### ClamAV not found after restart

**Cause:** Replit.nix not loaded or syntax error

**Solution:**

1. Check `replit.nix` syntax is correct
2. Force stop and restart Repl
3. Check Repl console for errors

### ClamAV daemon won't start

**Cause:** Port already in use or permission issue

**Solution:**

```bash
# Kill existing daemon
pkill clamd

# Check if port 3310 is free
lsof -i :3310

# Start daemon manually
clamd --config-file=/tmp/clamav/clamd.conf &
```

### Malware scan timeouts

**Cause:** Large files or slow virus definition database

**Solution:**

- Increase timeout: `MALWARE_SCAN_TIMEOUT=60000` (60 seconds)
- Check ClamAV logs: `tail /tmp/clamav/clamd.log`

### Freshclam fails (rate limiting)

**Cause:** ClamAV servers rate-limit frequent updates

**Solution:**

- Wait 1-2 hours before retrying
- Use existing virus definitions (daemon can still work)
- Update once daily max

### Backups fail

**Cause:** Insufficient disk space or database connection issue

**Solution:**

```bash
# Check disk space
df -h

# Test database connection
psql $DATABASE_URL -c "SELECT 1;"

# Check backup logs
ls -lh backups/
```

---

## Production Recommendations

### For Serious Production Use:

1. **Use Replit Deployments:** Enable autoscale deployment
2. **External Database:** Use managed PostgreSQL (AWS RDS, Supabase, etc.)
3. **Cloud Backups:** Store backups in S3/Azure, not just Repl storage
4. **Monitoring:** Sentry is already configured for error monitoring. Consider additional APM if needed
5. **Secrets Management:** Use Replit Secrets for all sensitive data
6. **Health Checks:** Configure uptime monitoring (Pingdom, UptimeRobot)
7. **Log Aggregation:** Forward logs to external service (LogDNA, Papertrail)

### Replit Deployment Configuration

Already configured in `.replit`:

```toml
[deployment]
deploymentTarget = "autoscale"
run = ["node", "./dist/index.cjs"]
build = ["npm", "run", "build"]
```

**Deploy command:**

```bash
replit deploy
```

---

## Support

### Documentation

- **ClamAV Testing Guide:** `CLAMAV_TESTING.md` - Comprehensive malware scanning test procedures
- **Encrypted File Storage:** `ENCRYPTED_FILE_STORAGE.md`
- **Production Hardening:** `PRODUCTION_HARDENING.md`
- **Implementation Summary:** `IMPLEMENTATION_SUMMARY.md`

### Replit Resources

- [Replit Docs - Nix Packages](https://docs.replit.com/programming-ide/configuring-repl)
- [Replit Deployments](https://docs.replit.com/hosting/deployments/about-deployments)
- [Replit Database](https://docs.replit.com/hosting/databases/postgresql)

### Halogate Support

- **Email:** support@halogate.io
- **GitHub Issues:** https://github.com/yourusername/halogate/issues

---

**Last Updated:** January 8, 2026
**Version:** 1.0.0
