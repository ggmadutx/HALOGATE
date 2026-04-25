# AI Phase 3 Deployment Runbook

**Version:** 1.0.0
**Last Updated:** January 6, 2026
**Owner:** AI Quality Lead
**Purpose:** Step-by-step guide for deploying AI template infrastructure to production

---

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Deployment Schedule](#deployment-schedule)
3. [Step-by-Step Deployment](#step-by-step-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Verification Procedures](#verification-procedures)
6. [Rollback Procedures](#rollback-procedures)
7. [Post-Deployment Monitoring](#post-deployment-monitoring)
8. [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Checklist

### 1. Team Preparation

- [ ] **AI Quality Lead** assigned and available
- [ ] **On-Call Engineer** identified for 24hr post-deployment
- [ ] **DevOps Engineer** available for infrastructure support
- [ ] **Database Administrator** on standby
- [ ] All team members briefed on deployment plan
- [ ] Emergency contact list distributed

### 2. Environment Validation

- [ ] Staging environment matches production
- [ ] Database backups completed
- [ ] Rollback scripts tested in staging
- [ ] Load testing completed (target: 2,000 req/min)
- [ ] Security scan passed
- [ ] Code freeze in effect (no other deployments)

### 3. Dependencies

- [ ] PostgreSQL ≥14.0
- [ ] Node.js ≥18.0
- [ ] npm packages up to date
- [ ] Environment variables configured
- [ ] Slack webhooks tested
- [ ] Email delivery tested
- [ ] PagerDuty integration tested

### 4. Documentation

- [ ] This runbook reviewed by team
- [ ] Alert configuration reviewed
- [ ] Monitoring procedures reviewed
- [ ] On-call engineer trained

### 5. Timing

- [ ] Deployment window scheduled (recommend: Saturday 2am-6am UTC)
- [ ] User notification sent (if applicable)
- [ ] Stakeholders informed
- [ ] Post-deployment review scheduled

---

## Deployment Schedule

### Timeline Overview

```
Hour 0 (2:00 AM UTC):  Pre-deployment checks
Hour 0.5 (2:30 AM):    Database migration
Hour 1 (3:00 AM):      Seed v1.0.0 templates
Hour 1.5 (3:30 AM):    Seed v1.1.0 templates
Hour 2 (4:00 AM):      Install monitoring cron
Hour 2.5 (4:30 AM):    Verification testing
Hour 3 (5:00 AM):      Smoke tests
Hour 4 (6:00 AM):      Go/No-Go decision
```

### Rollback Decision Points

- **After migration**: Can rollback database
- **After seeding**: Can delete templates
- **After monitoring**: Can disable cron
- **After 2 hours**: Monitor for critical alerts

---

## Step-by-Step Deployment

### Phase 1: Pre-Deployment (30 minutes)

#### Step 1.1: Final Staging Validation

```bash
# Run all tests in staging
npm test

# Run integration tests
npm test server/tests/ai-deployment.test.ts

# Verify test coverage
npm run test:coverage
```

**Expected:** All tests pass, coverage ≥80%

**Go/No-Go:** ✅ PASS → Continue | ❌ FAIL → Investigate and fix

#### Step 1.2: Database Backup

```bash
# Create full database backup
pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME -F c -f backup_$(date +%Y%m%d_%H%M%S).dump

# Verify backup
pg_restore --list backup_*.dump | head -20

# Upload to S3
aws s3 cp backup_*.dump s3://backups/ai-deployment/
```

**Expected:** Backup file created, S3 upload successful

**Go/No-Go:** ✅ PASS → Continue | ❌ FAIL → FIX IMMEDIATELY

#### Step 1.3: Enable Maintenance Mode (Optional)

```bash
# If deploying during business hours, enable maintenance mode
# (Not needed for 2am UTC deployment)

# Set maintenance flag
psql -c "UPDATE system_config SET maintenance_mode = true WHERE key = 'global';"
```

---

### Phase 2: Database Migration (30 minutes)

#### Step 2.1: Review Migration Script

```bash
# Review migration one final time
cat server/migrations/0005_create_ai_tables.sql | less
```

**Check for:**

- ✅ CREATE TABLE statements
- ✅ Index definitions
- ✅ Trigger definitions
- ✅ Grant permissions
- ✅ Rollback script at bottom

#### Step 2.2: Execute Migration

```bash
# Run migration in production
psql -h $PROD_DB_HOST -U $PROD_DB_USER -d $PROD_DB_NAME \
  -f server/migrations/0005_create_ai_tables.sql \
  2>&1 | tee migration_output.log

# Check for errors
if grep -i "error" migration_output.log; then
  echo "❌ MIGRATION FAILED - Review errors"
  exit 1
else
  echo "✅ Migration successful"
fi
```

**Expected Output:**

```
CREATE TYPE
CREATE TYPE
CREATE TYPE
CREATE TYPE
CREATE TABLE
CREATE TABLE
CREATE TABLE
CREATE TABLE
CREATE INDEX (multiple)
CREATE TRIGGER
CREATE MATERIALIZED VIEW
GRANT
```

**Verification:**

```bash
# Verify tables created
psql -c "SELECT tablename FROM pg_tables WHERE tablename LIKE 'ai_%' ORDER BY tablename;"

# Expected:
# ai_content_feedback
# ai_generation_history
# ai_prompt_templates
# ai_prompt_variables

# Verify indexes
psql -c "SELECT indexname FROM pg_indexes WHERE tablename LIKE 'ai_%' ORDER BY indexname LIMIT 10;"

# Verify materialized view
psql -c "SELECT * FROM ai_quality_dashboard LIMIT 1;"
```

**Go/No-Go:** ✅ PASS (all tables/indexes exist) → Continue | ❌ FAIL → ROLLBACK

**Rollback if needed:**

```bash
# Run rollback section from migration script
psql -c "DROP MATERIALIZED VIEW ai_quality_dashboard;"
psql -c "DROP TABLE ai_generation_history CASCADE;"
psql -c "DROP TABLE ai_prompt_variables CASCADE;"
psql -c "DROP TABLE ai_prompt_templates CASCADE;"
psql -c "DROP TABLE ai_content_feedback CASCADE;"
psql -c "DROP TYPE prompt_template_status;"
psql -c "DROP TYPE ai_feedback_status;"
psql -c "DROP TYPE ai_content_type;"
psql -c "DROP TYPE ai_service_type;"
```

---

### Phase 3: Seed v1.0.0 Templates (30 minutes)

#### Step 3.1: Seed Baseline Templates

```bash
# Seed v1.0.0 templates
npx tsx server/scripts/seed-ai-templates-v1.0.0.ts 2>&1 | tee seed_v1.0.0.log

# Check for errors
if grep -i "error\|failed" seed_v1.0.0.log; then
  echo "❌ SEEDING FAILED"
  exit 1
else
  echo "✅ v1.0.0 templates seeded"
fi
```

**Expected Output:**

```
==============================================================================
  AI Prompt Templates Seeder - v1.0.0 (Baseline)
==============================================================================

📦 Seeding 7 v1.0.0 templates...

  ✅ Created: policy_suggestion v1.0.0
  ✅ Created: control_implementation_guidance v1.0.0
  ✅ Created: control_assessment v1.0.0
  ✅ Created: compliance_narrative v1.0.0
  ✅ Created: risk_analysis v1.0.0
  ✅ Created: policy_autofill v1.0.0
  ✅ Created: policy_gap_analysis v1.0.0

==============================================================================
  Summary:
  Created: 7 templates
  Skipped: 0 templates
  Errors:  0 templates
==============================================================================

🔍 Verifying templates...

  Found 7 v1.0.0 templates in database
    - policy_suggestion v1.0.0 (active, 100% traffic)
    ...

✅ v1.0.0 template seeding completed successfully!
```

#### Step 3.2: Verification Query

```bash
# Verify all 7 templates seeded
psql -c "
SELECT template_name, version, status, traffic_percentage, version_hash
FROM ai_prompt_templates
WHERE version = '1.0.0'
ORDER BY template_name;
" | tee v1.0.0_verification.txt
```

**Expected:** 7 rows, all with status='active', traffic_percentage=100

**Go/No-Go:** ✅ PASS → Continue | ❌ FAIL → DELETE and retry

**Rollback if needed:**

```bash
# Delete v1.0.0 templates
psql -c "DELETE FROM ai_prompt_templates WHERE version = '1.0.0';"

# Retry seeding
npx tsx server/scripts/seed-ai-templates-v1.0.0.ts
```

---

### Phase 4: Seed v1.1.0 Templates (30 minutes)

#### Step 4.1: Seed Improved Templates

```bash
# Seed v1.1.0 templates (as drafts)
npx tsx server/scripts/seed-ai-templates-v1.1.0.ts 2>&1 | tee seed_v1.1.0.log

# Check for errors
if grep -i "error\|failed" seed_v1.1.0.log; then
  echo "❌ SEEDING FAILED"
  exit 1
else
  echo "✅ v1.1.0 templates seeded"
fi
```

**Expected Output:**

```
==============================================================================
  AI Prompt Templates Seeder - v1.1.0 (Improved)
==============================================================================

📝 Improvements in v1.1.0:
  • policy_suggestion: Specific citations, concrete details
  • control_implementation: Deliverables, effort estimates, tool names
  • control_assessment: Conservative scoring, detailed gap analysis

📦 Seeding v1.1.0 templates...

✅ Successfully seeded 3 v1.1.0 templates

🔍 Verified v1.1.0 templates:

  ✓ policy_suggestion v1.1.0
    Status: draft
    Traffic: 0%
    Previous: v1.0.0

  ✓ control_implementation_guidance v1.1.0
    Status: draft
    Traffic: 0%
    Previous: v1.0.0

  ✓ control_assessment v1.1.0
    Status: draft
    Traffic: 0%
    Previous: v1.0.0
```

#### Step 4.2: Verification

```bash
# Verify v1.1.0 templates
psql -c "
SELECT template_name, version, status, traffic_percentage, previous_version
FROM ai_prompt_templates
WHERE version = '1.1.0'
ORDER BY template_name;
" | tee v1.1.0_verification.txt
```

**Expected:** 3 rows, all with status='draft', traffic_percentage=0, previous_version='1.0.0'

**Go/No-Go:** ✅ PASS → Continue | ❌ FAIL → Investigate

---

### Phase 5: Install Monitoring (30 minutes)

#### Step 5.1: Configure Environment Variables

```bash
# Set environment variables for notifications
export SLACK_AI_QUALITY_WEBHOOK="https://hooks.slack.com/services/YOUR/WEBHOOK/URL"
export AI_QUALITY_EMAIL_ALERTS="ai-quality@company.com,oncall@company.com"
export PAGERDUTY_AI_QUALITY_KEY="your-pagerduty-integration-key"

# Verify variables set
echo "Slack webhook: ${SLACK_AI_QUALITY_WEBHOOK:0:30}..."
echo "Email alerts: $AI_QUALITY_EMAIL_ALERTS"
echo "PagerDuty key: ${PAGERDUTY_AI_QUALITY_KEY:0:10}..."

# Add to environment file
cat >> /etc/environment <<EOF
SLACK_AI_QUALITY_WEBHOOK="$SLACK_AI_QUALITY_WEBHOOK"
AI_QUALITY_EMAIL_ALERTS="$AI_QUALITY_EMAIL_ALERTS"
PAGERDUTY_AI_QUALITY_KEY="$PAGERDUTY_AI_QUALITY_KEY"
EOF
```

#### Step 5.2: Test Monitoring Script

```bash
# Test monitoring script manually (dry run)
npx tsx server/scripts/run-daily-quality-check.ts 2>&1 | tee monitoring_test.log

# Should complete without errors (may have 0 alerts initially)
```

**Expected Output:**

```
==============================================================================
  AI Quality Monitoring - Daily Check
==============================================================================

🔍 Generating daily quality report...

📋 Summary:
  Templates Checked: 7
  Total Alerts: 0
  Critical: 0
  High: 0

📊 Refreshing materialized view...
  ✅ Materialized view refreshed

==============================================================================
  ✅ Daily quality check completed in 2.34s
==============================================================================

✅ No critical or high alerts - All systems operating normally
```

#### Step 5.3: Install Cron Job

```bash
# Install cron job
chmod +x server/scripts/install-cron.sh
./server/scripts/install-cron.sh 2>&1 | tee cron_install.log

# Verify cron installed
crontab -l | grep "run-daily-quality-check"
```

**Expected Output:**

```
==============================================================================
  AI Quality Monitoring - Cron Installation
==============================================================================

📁 Creating log directory...
  ✓ Created log directory: /var/log/ai-quality

🔍 Verifying dependencies...
  ✓ Node.js found: v18.17.0
  ✓ npx found: 9.8.1

📦 Checking TypeScript execution...
  ✓ tsx found: 3.12.7

📅 Installing cron job...
  Schedule: 0 2 * * * (2am UTC daily)
  ✓ Cron job installed successfully!

Current crontab:
0 2 * * * cd /path/to/project && npx tsx server/scripts/run-daily-quality-check.ts >> /var/log/ai-quality/daily-check.log 2>&1
```

#### Step 5.4: Send Test Alerts

```bash
# Force a test alert (create temporary low-quality data)
# This validates notification channels work

# Test Slack
curl -X POST $SLACK_AI_QUALITY_WEBHOOK \
  -H 'Content-Type: application/json' \
  -d '{"text":"🧪 Test alert from AI Quality Monitoring deployment"}'

# Expected: Message appears in #ai-quality-alerts channel

# Test Email (if configured)
# Expected: Email received by AI_QUALITY_EMAIL_ALERTS recipients
```

**Go/No-Go:** ✅ PASS (notifications received) → Continue | ⚠️ WARN (no notifications) → Continue but investigate

---

### Phase 6: Verification Testing (30 minutes)

#### Step 6.1: Smoke Tests

```bash
# 1. Verify template retrieval works
psql -c "
SELECT template_name, version, status, traffic_percentage
FROM ai_prompt_templates
WHERE status = 'active'
ORDER BY template_name, version;
"

# Expected: 7 v1.0.0 templates, all active with 100% traffic

# 2. Test template routing logic
# (In application code or via API endpoint if available)

# 3. Verify monitoring dashboard accessible
# curl http://localhost:3000/admin/ai-monitoring
# Expected: Dashboard loads without errors
```

#### Step 6.2: End-to-End Test

```bash
# Run integration test suite
npm test server/tests/ai-deployment.test.ts

# Expected: All tests pass
```

**Expected Output:**

```
 ✓ 1. Database Schema Validation (5 tests)
 ✓ 2. Template Seeding v1.0.0 (2 tests)
 ✓ 3. Template Seeding v1.1.0 (1 test)
 ✓ 4. Template Retrieval & Routing (3 tests)
 ✓ 5. Generation History Tracking (2 tests)
 ✓ 6. Feedback Collection (2 tests)
 ✓ 7. Quality Monitoring (3 tests)
 ✓ 8. Alert Generation (2 tests)
 ✓ 9. End-to-End Deployment Validation (3 tests)

Test Files  1 passed (1)
     Tests  23 passed (23)
```

**Go/No-Go:** ✅ PASS → Continue to Go-Live | ❌ FAIL → ROLLBACK

---

### Phase 7: Go-Live Decision (15 minutes)

#### Decision Criteria

**✅ GO-LIVE if ALL true:**

- [ ] Database migration successful
- [ ] All 7 v1.0.0 templates seeded and active
- [ ] All 3 v1.1.0 templates seeded as drafts
- [ ] Monitoring cron job installed
- [ ] Test alerts delivered successfully
- [ ] Integration tests passed
- [ ] No errors in any logs
- [ ] Team confident

**🛑 NO-GO if ANY true:**

- [ ] Database errors
- [ ] Missing templates
- [ ] Cron job not working
- [ ] Notifications not delivering
- [ ] Tests failing
- [ ] Unexplained errors
- [ ] Team not confident

#### Go-Live Approval

```
Date/Time: _________________
Decision: GO / NO-GO (circle one)
Approved by:
  AI Quality Lead: _________________ (signature)
  DevOps Lead: _________________ (signature)
  On-Call Engineer: _________________ (signature)
```

---

## Environment Configuration

### Required Environment Variables

```bash
# Database
DATABASE_URL="postgresql://user:pass@host:5432/dbname"

# AI Quality Monitoring
SLACK_AI_QUALITY_WEBHOOK="https://hooks.slack.com/services/..."
AI_QUALITY_EMAIL_ALERTS="oncall@company.com,ai-quality@company.com"
PAGERDUTY_AI_QUALITY_KEY="your-integration-key"

# OpenAI (for AI generation)
OPENAI_API_KEY="sk-..."

# Application
NODE_ENV="production"
```

### Configuration Files

- **Alert Config:** `server/config/ai-alerts.json`
- **Database Config:** `server/db.ts`
- **Monitoring Config:** Embedded in `aiQualityMonitor.ts`

---

## Verification Procedures

### Post-Deployment Checks (First 24 Hours)

#### Hour 1: Immediate Verification

```bash
# Check database
psql -c "SELECT COUNT(*) FROM ai_prompt_templates WHERE status = 'active';"
# Expected: 7

# Check logs
tail -f /var/log/ai-quality/daily-check.log

# Check application logs
# (No AI-related errors)
```

#### Hour 4: Early Monitoring

```bash
# Check for any generations
psql -c "SELECT COUNT(*) FROM ai_generation_history WHERE created_at >= NOW() - INTERVAL '4 hours';"

# Check for feedback
psql -c "SELECT COUNT(*) FROM ai_content_feedback WHERE created_at >= NOW() - INTERVAL '4 hours';"

# Check dashboard
# Visit: https://app.company.com/admin/ai-monitoring
```

#### Hour 24: Full Day Review

```bash
# Run quality check manually
npx tsx server/scripts/run-daily-quality-check.ts

# Review metrics
psql -c "
SELECT
  template_name,
  COUNT(*) as generations,
  AVG(cost_usd::float) as avg_cost,
  AVG(latency_ms) as avg_latency
FROM ai_generation_history
WHERE created_at >= NOW() - INTERVAL '24 hours'
GROUP BY template_name
ORDER BY generations DESC;
"
```

### Success Criteria

**✅ Deployment Successful if:**

- Zero critical production incidents
- Zero data loss
- All templates operational
- Monitoring running correctly
- No unexpected errors in logs
- Team satisfied with deployment

---

## Rollback Procedures

### When to Rollback

**Immediate Rollback if:**

- ❌ Database corruption detected
- ❌ Data loss occurring
- ❌ Critical production incident
- ❌ Multiple critical alerts
- ❌ Complete system failure

**Consider Rollback if:**

- ⚠️ Persistent errors in logs
- ⚠️ Performance degradation
- ⚠️ Monitoring not working
- ⚠️ Unexpected behavior

### Rollback Procedure

#### Step 1: Disable Monitoring (1 minute)

```bash
# Remove cron job
crontab -l | grep -v 'run-daily-quality-check' | crontab -

# Verify removed
crontab -l | grep 'run-daily-quality-check'
# Expected: no output
```

#### Step 2: Remove Templates (2 minutes)

```bash
# Delete all AI templates
psql -c "DELETE FROM ai_content_feedback;"
psql -c "DELETE FROM ai_generation_history;"
psql -c "DELETE FROM ai_prompt_variables;"
psql -c "DELETE FROM ai_prompt_templates;"

# Verify deleted
psql -c "SELECT COUNT(*) FROM ai_prompt_templates;"
# Expected: 0
```

#### Step 3: Rollback Database (5 minutes)

```bash
# Drop all AI tables
psql <<EOF
DROP MATERIALIZED VIEW ai_quality_dashboard;
DROP TABLE ai_generation_history CASCADE;
DROP TABLE ai_prompt_variables CASCADE;
DROP TABLE ai_prompt_templates CASCADE;
DROP TABLE ai_content_feedback CASCADE;
DROP TYPE prompt_template_status;
DROP TYPE ai_feedback_status;
DROP TYPE ai_content_type;
DROP TYPE ai_service_type;
DROP FUNCTION refresh_ai_quality_dashboard();
DROP FUNCTION update_ai_updated_at();
EOF

# Verify tables dropped
psql -c "SELECT tablename FROM pg_tables WHERE tablename LIKE 'ai_%';"
# Expected: no rows
```

#### Step 4: Restore from Backup (if needed)

```bash
# If data corruption, restore from backup
aws s3 cp s3://backups/ai-deployment/backup_YYYYMMDD_HHMMSS.dump ./

# Restore (this restores entire database to backup state)
pg_restore -h $DB_HOST -U $DB_USER -d $DB_NAME backup_*.dump

# CAUTION: This restores entire database, may lose other recent changes
```

#### Step 5: Notify Team

```bash
# Post to Slack
curl -X POST $SLACK_WEBHOOK \
  -d '{"text":"🚨 AI Deployment ROLLED BACK - All AI features disabled"}'

# Send email
# Subject: URGENT: AI Deployment Rollback
# Body: AI deployment has been rolled back due to [reason]. All AI features are disabled...
```

---

## Post-Deployment Monitoring

### First 24 Hours

**Hourly checks:**

- Monitor dashboard for anomalies
- Check logs for errors
- Review alert channel
- Track generation volume
- Monitor costs

**Responsibilities:**

- **On-Call Engineer:** Monitor continuously
- **AI Quality Lead:** Check every 4 hours
- **DevOps:** Available for escalation

### First Week

**Daily checks:**

- Review daily quality report (arrives at 9am)
- Check cost trends
- Review any alerts
- Spot-check AI outputs

**Weekly meeting (Friday):**

- Review week's metrics
- Discuss any issues
- Plan improvements
- Decide on A/B test timing

### First Month

**Weekly:** Continue daily checks
**Bi-weekly:** Review trends
**Monthly:** Comprehensive review, prepare for Sprint 2

---

## Troubleshooting

### Issue: Migration Failed

**Symptoms:** Error during migration execution

**Diagnosis:**

```bash
grep -i "error" migration_output.log
psql -c "\dt ai_*" # Check which tables created
```

**Solution:**

1. Review error message
2. Fix issue (permissions, syntax, etc.)
3. Run rollback section
4. Re-run migration
5. If persists, escalate to DBA

---

### Issue: Templates Not Seeding

**Symptoms:** Seed script reports errors

**Diagnosis:**

```bash
grep -i "error" seed_v1.0.0.log
psql -c "SELECT * FROM ai_prompt_templates LIMIT 5;"
```

**Solution:**

1. Check for unique constraint violations (re-running seed?)
2. Verify database connection
3. Check user permissions
4. Delete partial templates and retry:
   ```bash
   psql -c "DELETE FROM ai_prompt_templates WHERE version = '1.0.0';"
   npx tsx server/scripts/seed-ai-templates-v1.0.0.ts
   ```

---

### Issue: Monitoring Not Running

**Symptoms:** No daily quality reports, logs empty

**Diagnosis:**

```bash
# Check cron job exists
crontab -l | grep 'run-daily-quality-check'

# Check log file permissions
ls -la /var/log/ai-quality/

# Test script manually
npx tsx server/scripts/run-daily-quality-check.ts
```

**Solution:**

1. Verify cron job installed correctly
2. Check log directory permissions: `sudo chmod 755 /var/log/ai-quality`
3. Verify environment variables available to cron
4. Test script manually, check for errors
5. Re-install cron if needed:
   ```bash
   ./server/scripts/install-cron.sh
   ```

---

### Issue: Alerts Not Delivering

**Symptoms:** No Slack/Email notifications received

**Diagnosis:**

```bash
# Check environment variables
echo $SLACK_AI_QUALITY_WEBHOOK | cut -c1-30
echo $AI_QUALITY_EMAIL_ALERTS

# Test Slack webhook
curl -X POST $SLACK_AI_QUALITY_WEBHOOK \
  -H 'Content-Type: application/json' \
  -d '{"text":"Test"}'
```

**Solution:**

1. Verify environment variables set correctly
2. Test webhook URLs manually
3. Check Slack/Email service status
4. Verify firewall allows outbound HTTPS
5. Check alert configuration: `cat server/config/ai-alerts.json`

---

### Issue: High Error Rate

**Symptoms:** Many errors in application logs

**Diagnosis:**

```bash
# Check application logs
tail -f /var/log/application.log | grep -i "ai\|template"

# Check database errors
psql -c "SELECT * FROM ai_generation_history WHERE created_at >= NOW() - INTERVAL '1 hour' LIMIT 10;"
```

**Solution:**

1. Identify error pattern
2. If template-related: Disable problematic template
   ```sql
   UPDATE ai_prompt_templates
   SET status = 'draft', traffic_percentage = 0
   WHERE template_name = 'problematic_template';
   ```
3. If database-related: Check connections, permissions
4. If OpenAI-related: Check API key, rate limits
5. Escalate if unable to resolve

---

## Appendix

### Contact List

| Role             | Name | Email | Phone | Slack |
| ---------------- | ---- | ----- | ----- | ----- |
| AI Quality Lead  | TBD  | TBD   | TBD   | @tbd  |
| On-Call Engineer | TBD  | TBD   | TBD   | @tbd  |
| DevOps Lead      | TBD  | TBD   | TBD   | @tbd  |
| Database Admin   | TBD  | TBD   | TBD   | @tbd  |
| VP Engineering   | TBD  | TBD   | TBD   | @tbd  |

### Reference Documents

- [AI Phase 3 Plan](./AI_PHASE3_PLAN.md)
- [AI Quality Monitoring Runbook](./AI_QUALITY_MONITORING.md)
- [AI Maintenance Procedures](./AI_MAINTENANCE_PROCEDURES.md)
- [AI Prompt Engineering Guide](./AI_PROMPT_ENGINEERING_GUIDE.md)
- [AI A/B Testing Playbook](./AI_AB_TESTING_PLAYBOOK.md)

### Change Log

| Version | Date       | Author          | Changes                    |
| ------- | ---------- | --------------- | -------------------------- |
| 1.0.0   | 2026-01-06 | AI Quality Team | Initial deployment runbook |

---

**END OF RUNBOOK**

_This document should be reviewed and updated after each deployment._
_Lessons learned should be incorporated for future deployments._
