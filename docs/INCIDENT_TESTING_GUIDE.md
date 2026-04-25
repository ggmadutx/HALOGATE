# Incident & Breach Management Testing Guide

**Version:** 1.0
**Last Updated:** 2026-01-17
**Customer Launch:** 2 weeks

---

## Pre-Testing Checklist

### Environment Setup

- [ ] Database is running and accessible
- [ ] Backend server is running (`npm run dev`)
- [ ] Frontend is running (Vite dev server)
- [ ] User is logged in with appropriate role (admin/compliance_officer)
- [ ] Organization profile is created

### Test Data Requirements

- [ ] At least 2 test users created
- [ ] Organization has active subscription
- [ ] Test email service configured (for notifications)

---

## Test Suite 1: Incident Tracking

### Test 1.1: Create New Incident

**Objective:** Verify incident creation persists to database

**Steps:**

1. Navigate to `/incidents` page
2. Click "Report Incident" button
3. Fill in incident form:
   - Title: "Test Data Breach - Customer DB Exposure"
   - Description: "Customer database was briefly exposed due to misconfigured S3 bucket"
   - Severity: Select "High"
   - Affected Systems: "Customer Database, S3 Bucket prod-customer-data"
   - Response Actions: "Secured bucket, reviewing access logs"
4. Click "Report Incident"

**Expected Results:**

- ✅ Success toast appears: "Incident Reported"
- ✅ Dialog closes automatically
- ✅ New incident appears in "Open Incidents" list
- ✅ Incident has correct severity badge (High = orange)
- ✅ Incident shows current timestamp
- ✅ Database check: `SELECT * FROM incidents ORDER BY created_at DESC LIMIT 1;` shows new record

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 1.2: View Incident List

**Objective:** Verify incident list displays correctly

**Steps:**

1. Navigate to `/incidents` page
2. Observe "Open Incidents" section
3. Check stats cards at top

**Expected Results:**

- ✅ Open Incidents count is correct
- ✅ Each incident card shows:
  - Title
  - Severity badge
  - Description (truncated)
  - Affected systems
  - Reported timestamp
  - "Resolve" button
- ✅ Incidents sorted by created_at DESC (newest first)

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 1.3: Resolve Incident

**Objective:** Verify incident resolution workflow

**Steps:**

1. Navigate to `/incidents` page
2. Find an open incident
3. Click "Resolve" button
4. (Future: Add lessons learned in dialog)
5. Confirm resolution

**Expected Results:**

- ✅ Success toast appears: "Incident Resolved"
- ✅ Incident moves to "Resolved Incidents" section
- ✅ Incident no longer appears in open list
- ✅ Resolved timestamp is set
- ✅ Database check: incident status = 'resolved', resolved_at is set

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 1.4: Incident Severity Filtering

**Objective:** Verify incidents display correct severity badges

**Steps:**

1. Create incidents with different severities:
   - Low: "Minor policy question"
   - Medium: "Suspicious access attempt blocked"
   - High: "Data exposure risk identified"
   - Critical: "Active data breach in progress"
2. Verify badge colors

**Expected Results:**

- ✅ Low = blue badge
- ✅ Medium = yellow/amber badge
- ✅ High = orange badge
- ✅ Critical = red badge

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 1.5: Tabletop Exercise

**Objective:** Verify incident simulation feature

**Steps:**

1. Navigate to `/incidents` page
2. Click "Tabletop Exercise" button
3. Review simulation scenario
4. Check response checklist

**Expected Results:**

- ✅ Dialog opens with breach scenario
- ✅ Scenario describes KYC database exposure
- ✅ Checklist shows 8 response steps
- ✅ Steps are relevant to GDPR breach response
- ✅ Can close dialog

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

---

## Test Suite 2: Breach Management

### Test 2.1: Create Breach Incident

**Objective:** Verify breach incident creation with full metadata

**Steps:**

1. Navigate to `/breach-management` page
2. Click "New Incident" button
3. Fill in comprehensive breach form:

   **Basic Info:**
   - Title: "Third-party vendor data leak"
   - Discovery Date: Today at 09:00 AM
   - Occurrence Date: Yesterday at 11:00 PM
   - Incident Type: "Third-Party/Vendor Breach"
   - Severity: "Critical"
   - Description: "Vendor SaaS platform exposed customer data via API vulnerability"

   **Data Affected:**
   - Number of Data Subjects: 15000
   - Jurisdictions: Select "GDPR (EU)", "UK GDPR", "CCPA (California)"
   - Data Categories: Select "Personal Identifiers", "Contact Information", "Payment Cards"
   - Data Subject Categories: Select "Customers"

   **Risk Assessment:**
   - Risk to Rights: "High - Significant harm expected"
   - Risk Notes: "High risk of fraud due to payment card exposure"

   **Notifications:**
   - Authority Notification Required: Toggle ON
   - Individual Notification Required: Toggle ON

   **Response Actions:**
   - Containment: "Vendor disabled API endpoint. Isolated affected data."
   - Remediation: "Forcing password resets. Notifying credit monitoring."
   - Prevention: "Implementing API security review process for all vendors."

4. Click "Create Incident"

**Expected Results:**

- ✅ Success toast: "Incident Created"
- ✅ Dialog closes
- ✅ New incident appears in incidents table
- ✅ Incident has unique incident number (BRE-XXXXX-XXXX format)
- ✅ All jurisdictions show separate deadline timers
- ✅ Database check: breach_incidents table has new record with all fields

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 2.2: Monitor 72-Hour GDPR Deadline

**Objective:** Verify SLA deadline tracking

**Steps:**

1. Create breach incident with GDPR jurisdiction
2. Note discovery date/time
3. Observe "Authority Deadline" column
4. Check deadline countdown

**Expected Results:**

- ✅ Timer shows hours remaining (e.g., "71h remaining")
- ✅ Color coding:
  - Green: >48 hours remaining
  - Amber: 24-48 hours remaining
  - Orange: 12-24 hours remaining
  - Red: <12 hours or overdue
- ✅ Timeline tab shows visual deadline tracking
- ✅ Each jurisdiction has separate countdown

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 2.3: Mark Authority as Notified

**Objective:** Verify notification tracking workflow

**Steps:**

1. Open breach incident detail view
2. Navigate to notification section
3. Toggle "Authority Notified At" field
4. Set notification timestamp
5. Enter authority reference: "ICO-2026-001234"
6. Update incident

**Expected Results:**

- ✅ Success toast: "Incident Updated"
- ✅ Deadline timer changes to "✓ Notified" with green checkmark
- ✅ Status badge updates to "Notified"
- ✅ Authority reference displayed
- ✅ Database: authority_notified_at and authority_reference are set

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 2.4: Multi-Jurisdiction Tracking

**Objective:** Verify separate deadlines per jurisdiction

**Steps:**

1. Create breach affecting GDPR, UK GDPR, and CCPA
2. Check "Notification Timeline" tab
3. Verify each jurisdiction shows:
   - Jurisdiction name
   - Authority deadline (72h for GDPR/UK GDPR, none for CCPA)
   - Individual notification deadline
   - Separate countdown timers

**Expected Results:**

- ✅ GDPR shows 72-hour authority deadline
- ✅ UK GDPR shows 72-hour ICO deadline
- ✅ CCPA shows "No specific timeline"
- ✅ Each has separate notification status
- ✅ Can mark each jurisdiction as notified independently

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 2.5: Breach Notification Requirements

**Objective:** Verify jurisdiction requirements database

**Steps:**

1. Navigate to "Jurisdiction Requirements" tab
2. If empty, click "Seed Requirements" button
3. Review requirements table

**Expected Results:**

- ✅ Requirements seeded successfully
- ✅ Table shows rows for GDPR, UK GDPR, CCPA, LGPD, etc.
- ✅ Each row shows:
  - Regulation name
  - Jurisdiction
  - Authority notification hours (e.g., 72h)
  - Individual notification hours
  - Authority name (e.g., ICO, CNIL)
  - Penalties for non-compliance
- ✅ At least 8 jurisdictions populated

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 2.6: Breach Status Progression

**Objective:** Verify status workflow through breach lifecycle

**Steps:**

1. Create breach with status "Open"
2. Update status to "Investigating"
3. Update status to "Contained"
4. Update status to "Resolved"
5. Check status badge updates at each step

**Expected Results:**

- ✅ Status changes persist to database
- ✅ Badge color/text updates correctly
- ✅ "Resolved" status sets resolved_at timestamp
- ✅ Incident moves out of "active" filter when resolved

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 2.7: Search and Filter

**Objective:** Verify search and status filtering

**Steps:**

1. Create multiple breach incidents
2. Use search box to filter by incident number
3. Use search box to filter by title
4. Use status dropdown to filter by status

**Expected Results:**

- ✅ Search filters incidents in real-time
- ✅ Partial matches work (search "vendor" finds "Third-party vendor")
- ✅ Status filter shows only incidents with selected status
- ✅ "All Status" shows all incidents

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

---

## Test Suite 3: Integration Tests

### Test 3.1: End-to-End: Data Breach Response

**Objective:** Simulate complete breach response workflow

**Scenario:** Customer database exposed for 4 hours due to misconfigured cloud storage

**Steps:**

1. **DETECT** (T+0h): System monitoring detects exposure
   - Navigate to Breach Management
   - Create breach incident
   - Set discovery date to current time
   - Severity: Critical
   - Affected: 10,000 data subjects
   - Jurisdictions: GDPR, UK GDPR
   - Data: Personal Identifiers, Contact Info

2. **ASSESS** (T+1h): DPO assesses risk
   - Update risk assessment: "High risk"
   - Mark authority notification required: YES
   - Mark individual notification required: YES
   - Document containment actions

3. **CONTAIN** (T+2h): Secure the breach
   - Update status to "Contained"
   - Document remediation actions
   - Add response timeline notes

4. **NOTIFY AUTHORITY** (T+24h): Submit to ICO
   - Mark authority as notified
   - Enter reference: "ICO-2026-TEST-001"
   - Verify deadline status changes to "Notified"
   - Verify still within 72-hour deadline

5. **NOTIFY INDIVIDUALS** (T+48h): Email data subjects
   - Mark individuals as notified
   - Document notification method: "Email"
   - Verify notification recorded

6. **RESOLVE** (T+72h): Close incident
   - Update status to "Resolved"
   - Document lessons learned
   - Verify resolved timestamp set

**Expected Results:**

- ✅ All steps complete without errors
- ✅ Timeline shows progression through all phases
- ✅ Notifications completed within deadlines
- ✅ All data persisted correctly
- ✅ Audit trail is complete

**Actual Results:**

- [ ] PASS
- [ ] FAIL (step failed): ******\_\_\_******

### Test 3.2: SLA Breach Detection

**Objective:** Verify system detects missed deadlines

**Steps:**

1. Create breach incident with discovery date 73 hours ago
   - Modify discovery date in database manually:
     ```sql
     UPDATE breach_incidents
     SET discovery_date = NOW() - INTERVAL '73 hours'
     WHERE incident_number = 'TEST-INCIDENT';
     ```
2. Check SLA status API: `GET /api/enterprise/breach-incidents/:id/sla-status`
3. Review deadline display in UI

**Expected Results:**

- ✅ API returns status: "exceeded"
- ✅ Hours remaining shows negative value (e.g., "-1h overdue")
- ✅ UI shows red "Breached" indicator
- ✅ Requires escalation flag is true

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 3.3: Role-Based Access Control

**Objective:** Verify permissions are enforced

**Test Cases:**

1. **Admin User:**
   - [ ] Can create incidents
   - [ ] Can create breaches
   - [ ] Can resolve incidents
   - [ ] Can seed requirements

2. **Compliance Officer:**
   - [ ] Can create incidents
   - [ ] Can create breaches
   - [ ] Can resolve incidents
   - [ ] Can seed requirements

3. **Viewer:**
   - [ ] Can view incidents (read-only)
   - [ ] Can view breaches (read-only)
   - [ ] CANNOT create incidents
   - [ ] CANNOT resolve incidents

**Actual Results:**

- [ ] PASS - All roles behave correctly
- [ ] FAIL (describe issue): ******\_\_\_******

---

## Test Suite 4: Performance & Edge Cases

### Test 4.1: Large Data Sets

**Objective:** Verify performance with many incidents

**Steps:**

1. Create 50+ breach incidents via API
2. Navigate to breach management page
3. Observe load time and UI responsiveness
4. Test search and filter performance

**Expected Results:**

- ✅ Page loads in <3 seconds
- ✅ Search is instant (<500ms)
- ✅ Filter updates without lag
- ✅ No UI freezing or console errors

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 4.2: Concurrent Updates

**Objective:** Verify data consistency with concurrent edits

**Steps:**

1. Open same breach incident in two browser tabs
2. Tab 1: Update status to "Investigating"
3. Tab 2: Update status to "Contained" (without refreshing)
4. Check which update wins
5. Refresh both tabs

**Expected Results:**

- ✅ Last update wins (optimistic concurrency)
- ✅ Both tabs eventually show same state after refresh
- ✅ No data corruption

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 4.3: Edge Cases

**Test 4.3a: Empty State**

- Navigate to incidents page with no incidents
- **Expected:** Shows empty state message with shield icon
- **Result:** [ ] PASS [ ] FAIL

**Test 4.3b: Very Long Text**

- Create incident with 5000-character description
- **Expected:** Truncates display, full text available in detail view
- **Result:** [ ] PASS [ ] FAIL

**Test 4.3c: Special Characters**

- Create incident with title: `Test <script>alert('xss')</script>`
- **Expected:** HTML is escaped, no XSS
- **Result:** [ ] PASS [ ] FAIL

**Test 4.3d: Missing Optional Fields**

- Create incident with only required fields
- **Expected:** Creates successfully, shows "-" for empty fields
- **Result:** [ ] PASS [ ] FAIL

**Test 4.3e: Invalid Date**

- Try to set discovery date in future
- **Expected:** Validation error
- **Result:** [ ] PASS [ ] FAIL

---

## Test Suite 5: API Testing

### Test 5.1: Incident Creation API

**Endpoint:** `POST /api/incidents`

**cURL Test:**

```bash
curl -X POST http://localhost:5000/api/incidents \
  -H "Content-Type: application/json" \
  -H "Cookie: session=YOUR_SESSION_COOKIE" \
  -d '{
    "title": "API Test Incident",
    "description": "Testing incident creation via API",
    "severity": "medium",
    "status": "open",
    "affectedSystems": "Test System",
    "responseActions": "Investigating"
  }'
```

**Expected Response:**

```json
{
  "id": "uuid",
  "title": "API Test Incident",
  "severity": "medium",
  "status": "open",
  "createdAt": "2026-01-17T...",
  ...
}
```

**Actual Results:**

- [ ] PASS - Returns 200 with created incident
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 5.2: Breach Creation API

**Endpoint:** `POST /api/enterprise/breach-incidents`

**cURL Test:**

```bash
curl -X POST http://localhost:5000/api/enterprise/breach-incidents \
  -H "Content-Type: application/json" \
  -H "Cookie: session=YOUR_SESSION_COOKIE" \
  -d '{
    "incidentNumber": "BRE-TEST-001",
    "incidentTitle": "API Test Breach",
    "discoveryDate": "2026-01-17T09:00:00Z",
    "severity": "high",
    "dataSubjectsAffected": 1000,
    "jurisdictionsAffected": ["gdpr"],
    "authorityNotificationRequired": true
  }'
```

**Expected Response:**

```json
{
  "id": "uuid",
  "incidentNumber": "BRE-TEST-001",
  "incidentTitle": "API Test Breach",
  "severity": "high",
  "createdAt": "2026-01-17T...",
  ...
}
```

**Actual Results:**

- [ ] PASS - Returns 200 with created breach
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 5.3: SLA Status API

**Endpoint:** `GET /api/enterprise/breach-incidents/:id/sla-status`

**cURL Test:**

```bash
curl -X GET http://localhost:5000/api/enterprise/breach-incidents/INCIDENT_ID/sla-status \
  -H "Cookie: session=YOUR_SESSION_COOKIE"
```

**Expected Response:**

```json
{
  "id": "uuid",
  "incidentNumber": "BRE-...",
  "incidentTitle": "...",
  "discoveryDate": "2026-01-17T09:00:00Z",
  "hoursElapsed": 14.5,
  "hoursRemaining": 57.5,
  "status": "within_sla",
  "percentElapsed": 20.1,
  "requiresEscalation": false,
  "severity": "high"
}
```

**Actual Results:**

- [ ] PASS - Returns accurate SLA status
- [ ] FAIL (describe issue): ******\_\_\_******

---

## Test Suite 6: Regression Tests

### Test 6.1: Incident Command Dashboard

**Objective:** Verify Incident Command page still works

**Steps:**

1. Navigate to `/incident-command`
2. Verify all metrics display
3. Check tabs: Command Center, Active Incidents, Breaches, Whistleblower, Post-Mortems

**Expected Results:**

- ✅ All metrics show correct counts
- ✅ All tabs load without errors
- ✅ Breach tab shows active breaches
- ✅ Links to related tools work

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

### Test 6.2: Incident Response Wrapper

**Objective:** Verify IncidentResponse wrapper page works

**Steps:**

1. Navigate to `/incident-response`
2. Check Overview tab statistics
3. Navigate to Incidents tab
4. Navigate to Breaches tab

**Expected Results:**

- ✅ Overview shows aggregate statistics
- ✅ Incidents tab renders Incidents component
- ✅ Breaches tab renders BreachManagement component
- ✅ Navigation between tabs works smoothly

**Actual Results:**

- [ ] PASS
- [ ] FAIL (describe issue): ******\_\_\_******

---

## Known Issues & Limitations

### Missing Features (Post-Launch)

1. **Timeline Event Creation** - Can view timeline, cannot add events manually
2. **Evidence Upload** - No UI to upload incident evidence
3. **Task Assignment** - Cannot assign incidents to specific users
4. **Playbook Execution** - No structured incident response playbooks
5. **Root Cause Analysis** - No structured RCA workflow
6. **Post-Incident Review** - No lessons learned capture form
7. **Export Functionality** - Cannot export incident reports to PDF/CSV
8. **Email Notifications** - No automated notifications on incident creation/updates

### Known Bugs

- None currently identified

### Workarounds

- **Timeline:** Use MiCA/DORA Incidents module for timeline tracking
- **Evidence:** Upload evidence to external storage, reference in description
- **Task Assignment:** Use response_actions field to document assignments
- **Playbook:** Reference external playbook documents in description

---

## Sign-Off Checklist

### Critical Features (MUST WORK)

- [ ] Incident creation persists to database
- [ ] Breach creation persists to database
- [ ] 72-hour deadline countdown displays correctly
- [ ] Notification status can be updated
- [ ] Multi-jurisdiction tracking works
- [ ] Breach requirements database can be seeded
- [ ] Status updates work (open → investigating → contained → resolved)
- [ ] Search and filter work

### Important Features (SHOULD WORK)

- [ ] Incident resolution captures lessons learned
- [ ] Severity badges display correctly
- [ ] Tabletop exercise simulation works
- [ ] Escalation flowchart displays
- [ ] Role-based permissions enforced

### Nice-to-Have (MAY WORK)

- [ ] Timeline event creation
- [ ] Evidence upload
- [ ] Task assignment
- [ ] Export functionality

---

## Test Execution Log

**Tester Name:** ******\_\_\_******
**Date:** ******\_\_\_******
**Environment:** [ ] Development [ ] Staging [ ] Production

### Summary

- Total Tests: 35
- Passed: \_\_\_
- Failed: \_\_\_
- Blocked: \_\_\_
- Pass Rate: \_\_\_%

### Critical Issues Found

1. ***
2. ***
3. ***

### Approval

- [ ] All critical tests passed
- [ ] Known issues documented
- [ ] Customer launch approved

**Signed:** ******\_\_\_******
**Date:** ******\_\_\_******

---

## Quick Test Commands

### Database Queries

```sql
-- View all incidents
SELECT * FROM incidents ORDER BY created_at DESC LIMIT 10;

-- View all breach incidents
SELECT * FROM breach_incidents ORDER BY created_at DESC LIMIT 10;

-- Check SLA compliance
SELECT
  incident_number,
  incident_title,
  discovery_date,
  authority_notified_at,
  EXTRACT(EPOCH FROM (NOW() - discovery_date))/3600 as hours_elapsed,
  CASE
    WHEN authority_notified_at IS NOT NULL THEN 'Notified'
    WHEN EXTRACT(EPOCH FROM (NOW() - discovery_date))/3600 > 72 THEN 'Breached'
    WHEN EXTRACT(EPOCH FROM (NOW() - discovery_date))/3600 > 60 THEN 'At Risk'
    ELSE 'On Track'
  END as sla_status
FROM breach_incidents
WHERE authority_notification_required = true
  AND status NOT IN ('resolved', 'closed')
ORDER BY discovery_date DESC;

-- Count incidents by severity
SELECT severity, COUNT(*) FROM incidents GROUP BY severity;

-- Count breaches by status
SELECT status, COUNT(*) FROM breach_incidents GROUP BY status;
```

### API Test Scripts

Save as `test-incidents.sh`:

```bash
#!/bin/bash
BASE_URL="http://localhost:5000"
SESSION_COOKIE="your-session-cookie"

# Test incident creation
echo "Testing incident creation..."
curl -X POST $BASE_URL/api/incidents \
  -H "Content-Type: application/json" \
  -H "Cookie: session=$SESSION_COOKIE" \
  -d '{
    "title": "Automated Test Incident",
    "severity": "medium",
    "status": "open"
  }'

# Test breach creation
echo "\nTesting breach creation..."
curl -X POST $BASE_URL/api/enterprise/breach-incidents \
  -H "Content-Type: application/json" \
  -H "Cookie: session=$SESSION_COOKIE" \
  -d '{
    "incidentNumber": "BRE-AUTO-'$(date +%s)'",
    "incidentTitle": "Automated Test Breach",
    "discoveryDate": "'$(date -Iseconds)'",
    "severity": "high",
    "dataSubjectsAffected": 100,
    "jurisdictionsAffected": ["gdpr"]
  }'
```

Make executable: `chmod +x test-incidents.sh`
Run: `./test-incidents.sh`

---

## Support & Escalation

### If Tests Fail

1. Check browser console for errors
2. Check server logs for API errors
3. Verify database connection
4. Check authentication/session
5. Escalate to development team

### Contact

- **Development Team:** [email]
- **QA Lead:** [email]
- **Product Owner:** [email]
- **Customer Success:** [email]

### Documentation

- API Documentation: `/api-documentation`
- User Guide: `/customer-portal-manual`
- Architecture Docs: `/security-architecture`
