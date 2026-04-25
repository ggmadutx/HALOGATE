# Document Version Control System - Testing Procedures

**Version:** 1.0
**Date:** January 7, 2026
**System:** Document Version Control & Audit Disclaimer
**Environment:** Staging → Production

---

## Table of Contents

1. [Pre-Test Setup](#pre-test-setup)
2. [Database Testing](#database-testing)
3. [API Endpoint Testing](#api-endpoint-testing)
4. [Frontend Integration Testing](#frontend-integration-testing)
5. [Browser Compatibility Testing](#browser-compatibility-testing)
6. [Performance Testing](#performance-testing)
7. [Security Testing](#security-testing)
8. [User Acceptance Testing](#user-acceptance-testing)
9. [Regression Testing](#regression-testing)
10. [Sign-Off Criteria](#sign-off-criteria)

---

## Pre-Test Setup

### 1. Environment Preparation

**Staging Environment:**

```bash
# Verify DATABASE_URL is set
echo $DATABASE_URL

# Verify application is running
curl -I http://staging.halogate.io

# Check database migration status
psql $DATABASE_URL -c "SELECT tablename FROM pg_tables WHERE tablename LIKE 'document_%';"
```

**Test User Accounts:**
Create test accounts with different roles:

- `test-user-basic@halogate.io` - Basic user
- `test-user-premium@halogate.io` - Premium user
- `test-user-enterprise@halogate.io` - Enterprise user
- `test-support@halogate.io` - Admin user

### 2. Test Data Preparation

**Clear existing test data:**

```sql
DELETE FROM document_acceptances WHERE user_id IN (
  SELECT id FROM users WHERE email LIKE 'test-%@halogate.io'
);
```

---

## Database Testing

### Test Suite 1: Table Structure Verification

**Objective:** Verify all tables, columns, indexes, and constraints are correctly created.

**Test Cases:**

#### DB-001: Verify document_versions table

```sql
-- Expected: Table exists with all columns
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'document_versions'
ORDER BY ordinal_position;
```

**Expected Columns:**

- id (serial, NOT NULL, PK)
- document_id (varchar(255), NOT NULL)
- document_name (varchar(255), NOT NULL)
- version (varchar(50), NOT NULL)
- major_version, minor_version, patch_version (integer)
- content (text, NOT NULL)
- content_checksum (varchar(64), NOT NULL)
- effective_date (timestamptz, NOT NULL)
- status (document_version_status, NOT NULL, default 'draft')
- change_type (document_change_type)
- created_at (timestamptz, NOT NULL, default now())
- updated_at (timestamptz, NOT NULL, default now())

**Pass Criteria:** All columns present with correct types and constraints

#### DB-002: Verify document_acceptances table

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'document_acceptances'
ORDER BY ordinal_position;
```

**Expected Columns:**

- id (serial, PK)
- user_id (integer, NOT NULL, FK to users)
- document_id (varchar(255), NOT NULL)
- version (varchar(50), NOT NULL)
- acceptance_method (document_acceptance_method, NOT NULL)
- acceptance_timestamp (timestamptz, NOT NULL)
- ip_address, user_agent, acceptance_context (varchar)
- created_at (timestamptz)

**Pass Criteria:** All columns present, foreign keys enforced

#### DB-003: Verify indexes created

```sql
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename LIKE 'document_%'
ORDER BY indexname;
```

**Expected Indexes:** 14 total

- idx_document_versions_document_id
- idx_document_versions_status
- idx_document_versions_effective_date
- idx_document_acceptances_user_id
- idx_document_acceptances_document_id
- idx_document_acceptances_timestamp
- idx_document_change_logs_document_id
- idx_document_change_logs_timestamp
- (plus composite indexes)

**Pass Criteria:** All 14 indexes exist with correct definitions

### Test Suite 2: Data Integrity Tests

#### DB-004: Initial version record exists

```sql
SELECT document_id, document_name, version, status, effective_date
FROM document_versions
WHERE document_id = 'audit-disclaimer' AND version = '1.0';
```

**Expected Result:**

- 1 row returned
- document_name = 'Audit Disclaimer'
- version = '1.0'
- status = 'published'
- effective_date is not null

**Pass Criteria:** Initial record exists and is published

#### DB-005: Foreign key constraints enforced

```sql
-- Should fail with FK violation
INSERT INTO document_acceptances (user_id, document_id, version, acceptance_method, acceptance_timestamp)
VALUES (999999, 'audit-disclaimer', '1.0', 'click_through', NOW());
```

**Expected Result:** Error - foreign key constraint violation

**Pass Criteria:** FK constraint prevents invalid user_id

#### DB-006: NOT NULL constraints enforced

```sql
-- Should fail with NOT NULL violation
INSERT INTO document_versions (document_id, version, content, content_checksum, effective_date)
VALUES ('test-doc', NULL, 'content', 'checksum', NOW());
```

**Expected Result:** Error - null value in column "version"

**Pass Criteria:** NOT NULL constraints enforced

---

## API Endpoint Testing

### Test Suite 3: Document Version API

**Test Environment Setup:**

```bash
# Set base URL
BASE_URL="http://staging.halogate.io"

# Get auth token (login as test user)
TOKEN=$(curl -s -X POST $BASE_URL/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test-user-basic@halogate.io","password":"test123"}' \
  | jq -r '.token')
```

#### API-001: GET /api/document-versions/:documentId/latest (Public)

```bash
curl -s $BASE_URL/api/document-versions/audit-disclaimer/latest | jq .
```

**Expected Response:**

```json
{
  "id": 1,
  "documentId": "audit-disclaimer",
  "documentName": "Audit Disclaimer",
  "version": "1.0",
  "majorVersion": 1,
  "minorVersion": 0,
  "patchVersion": 0,
  "content": "...",
  "contentChecksum": "...",
  "effectiveDate": "2026-01-07T...",
  "status": "published"
}
```

**Pass Criteria:**

- Status 200
- Returns latest published version
- All required fields present

#### API-002: GET /api/document-versions/:documentId (Public)

```bash
curl -s "$BASE_URL/api/document-versions/audit-disclaimer" | jq '.[] | {version, status}'
```

**Expected Response:**

```json
[
  {
    "version": "1.0",
    "status": "published"
  }
]
```

**Pass Criteria:**

- Status 200
- Returns array of all versions
- Ordered by effective_date DESC

#### API-003: POST /api/document-acceptances (Authenticated)

```bash
curl -s -X POST $BASE_URL/api/document-acceptances \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 123,
    "documentId": "audit-disclaimer",
    "version": "1.0",
    "acceptanceMethod": "click_through",
    "acceptanceContext": "feature_access"
  }' | jq .
```

**Expected Response:**

```json
{
  "message": "Document acceptance recorded successfully",
  "acceptance": {
    "id": 1,
    "userId": 123,
    "documentId": "audit-disclaimer",
    "version": "1.0",
    "acceptanceTimestamp": "2026-01-07T...",
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0..."
  }
}
```

**Pass Criteria:**

- Status 201
- Acceptance recorded
- IP address auto-captured
- User agent auto-captured

#### API-004: GET /api/document-acceptances/check/:userId/:documentId (Authenticated)

```bash
curl -s "$BASE_URL/api/document-acceptances/check/123/audit-disclaimer" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

**Expected Response (Before Acceptance):**

```json
{
  "requiresAcceptance": true,
  "hasAccepted": false,
  "lastAcceptanceDate": null
}
```

**Expected Response (After Acceptance):**

```json
{
  "requiresAcceptance": false,
  "hasAccepted": true,
  "lastAcceptanceDate": "2026-01-07T...",
  "acceptanceId": 1
}
```

**Pass Criteria:**

- Status 200
- Correct acceptance status returned
- lastAcceptanceDate present after acceptance

#### API-005: GET /api/document-acceptances/user/:userId (Authenticated)

```bash
curl -s "$BASE_URL/api/document-acceptances/user/123" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

**Expected Response:**

```json
[
  {
    "id": 1,
    "documentId": "audit-disclaimer",
    "version": "1.0",
    "acceptanceTimestamp": "2026-01-07T...",
    "acceptanceMethod": "click_through"
  }
]
```

**Pass Criteria:**

- Status 200
- Returns array of all user acceptances
- Ordered by timestamp DESC

#### API-006: GET /api/document-acceptance-certificate/:acceptanceId (Authenticated)

```bash
curl -s "$BASE_URL/api/document-acceptance-certificate/1" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

**Expected Response:**

```json
{
  "certificateId": "CERT-1-...",
  "user": {...},
  "document": {...},
  "acceptance": {...},
  "issuedAt": "2026-01-07T..."
}
```

**Pass Criteria:**

- Status 200
- Certificate data complete
- Unique certificate ID generated

### Test Suite 4: Error Handling

#### API-007: Authentication required

```bash
# Should fail without token
curl -i -X POST $BASE_URL/api/document-acceptances \
  -H "Content-Type: application/json" \
  -d '{"userId":123,"documentId":"test","version":"1.0","acceptanceMethod":"click_through"}'
```

**Expected Result:** Status 401 Unauthorized

**Pass Criteria:** API rejects unauthenticated requests

#### API-008: Invalid document ID

```bash
curl -s "$BASE_URL/api/document-versions/nonexistent-doc/latest" | jq .
```

**Expected Result:** Status 404 Not Found

**Pass Criteria:** Proper error handling for missing documents

---

## Frontend Integration Testing

### Test Suite 5: Audit Disclaimer Modal

#### UI-001: Modal appears on first visit

**Steps:**

1. Clear browser cookies and local storage
2. Log in as `test-user-basic@halogate.io`
3. Navigate to `/audit-center`

**Expected Result:**

- ✓ Disclaimer modal appears immediately
- ✓ Modal blocks access to content behind it
- ✓ Modal cannot be dismissed without accepting
- ✓ Background content is blurred/darkened

**Pass Criteria:** Modal blocks access successfully

#### UI-002: Modal content displays correctly

**Verify:**

- [ ] Title: "Audit Preparation Tools Disclaimer"
- [ ] 4 sections visible:
  1. No Audit Guarantee
  2. Professional Judgment Required
  3. Tool Limitations
  4. User Responsibility
- [ ] All checkboxes start unchecked
- [ ] "Accept & Continue" button is disabled
- [ ] "Decline" button is enabled

**Pass Criteria:** All content renders correctly

#### UI-003: Checkbox validation

**Steps:**

1. Try clicking "Accept & Continue" without checking boxes
2. Check only 1-3 checkboxes
3. Check all 4 checkboxes

**Expected Result:**

- ✓ Button remains disabled until all boxes checked
- ✓ Button becomes enabled after all boxes checked
- ✓ Visual feedback when boxes are checked

**Pass Criteria:** Validation prevents acceptance without all checkboxes

#### UI-004: Accept button behavior

**Steps:**

1. Check all 4 checkboxes
2. Click "Accept & Continue"

**Expected Result:**

- ✓ API call to `/api/document-acceptances` succeeds
- ✓ Modal closes smoothly
- ✓ Audit center content becomes accessible
- ✓ No console errors

**Pass Criteria:** Acceptance flow completes successfully

#### UI-005: Decline button behavior

**Steps:**

1. Click "Decline" button

**Expected Result:**

- ✓ Modal closes
- ✓ User is redirected away from audit page
- ✓ No acceptance recorded in database
- ✓ Clear message explaining why access was denied

**Pass Criteria:** Decline flow works correctly

#### UI-006: Persistence after acceptance

**Steps:**

1. Accept disclaimer
2. Refresh the page
3. Navigate to another audit page
4. Return to `/audit-center`

**Expected Result:**

- ✓ Modal does NOT appear again on refresh
- ✓ Modal does NOT appear on other audit pages
- ✓ Access to audit features remains granted
- ✓ Acceptance persists across sessions

**Pass Criteria:** Acceptance persists correctly

### Test Suite 6: Protected Routes

#### UI-007: All 8 routes protected

**Test each route:**

1. `/audit-center`
2. `/audit-preparation`
3. `/auditor-workspace`
4. `/audit-findings`
5. `/audit-readiness`
6. `/auditor-certification`
7. `/auditor-scorecard`
8. `/blockchain-audit-readiness`

**For each route:**

- [ ] Navigate as new user (no prior acceptance)
- [ ] Verify modal appears
- [ ] Accept disclaimer
- [ ] Verify access granted

**Pass Criteria:** All 8 routes correctly protected

#### UI-008: Non-audit routes unaffected

**Test these routes do NOT show modal:**

- `/` (Landing)
- `/dashboard`
- `/policies`
- `/training`
- `/settings`

**Pass Criteria:** Modal only appears on audit pages

---

## Browser Compatibility Testing

### Test Suite 7: Cross-Browser Testing

#### Browser-001: Chrome/Edge (Chromium)

**Version:** Latest stable
**Tests:**

- [ ] Modal displays correctly
- [ ] Checkboxes functional
- [ ] Accept button works
- [ ] API calls succeed
- [ ] No console errors

#### Browser-002: Firefox

**Version:** Latest stable
**Tests:**

- [ ] Modal displays correctly
- [ ] Checkboxes functional
- [ ] Accept button works
- [ ] API calls succeed
- [ ] No console errors

#### Browser-003: Safari (macOS)

**Version:** Latest stable
**Tests:**

- [ ] Modal displays correctly
- [ ] Checkboxes functional
- [ ] Accept button works
- [ ] API calls succeed
- [ ] No console errors

#### Browser-004: Safari (iOS)

**Device:** iPhone 12+
**Tests:**

- [ ] Modal is responsive
- [ ] Checkboxes tappable
- [ ] Scrolling works
- [ ] Accept button works
- [ ] Text is readable

#### Browser-005: Chrome (Android)

**Device:** Samsung Galaxy S21+
**Tests:**

- [ ] Modal is responsive
- [ ] Checkboxes tappable
- [ ] Scrolling works
- [ ] Accept button works
- [ ] Text is readable

---

## Performance Testing

### Test Suite 8: Performance Metrics

#### Perf-001: Modal render time

**Test:** Measure time from route access to modal fully rendered

**Acceptance Criteria:**

- ✓ Modal appears within 1 second
- ✓ No layout shift
- ✓ Smooth animation

#### Perf-002: API response time

**Test:** Measure `/api/document-acceptances` response time

**Acceptance Criteria:**

- ✓ POST request completes in < 500ms (p95)
- ✓ GET requests complete in < 300ms (p95)

#### Perf-003: Database query performance

```sql
EXPLAIN ANALYZE
SELECT * FROM document_acceptances
WHERE user_id = 123 AND document_id = 'audit-disclaimer'
ORDER BY acceptance_timestamp DESC
LIMIT 1;
```

**Acceptance Criteria:**

- ✓ Query uses index scan (not seq scan)
- ✓ Execution time < 10ms

#### Perf-004: Page load impact

**Test:** Compare audit page load time before/after guard implementation

**Acceptance Criteria:**

- ✓ Load time increase < 200ms
- ✓ No blocking JavaScript

---

## Security Testing

### Test Suite 9: Security Verification

#### Sec-001: SQL injection protection

**Test:** Attempt SQL injection in document_id parameter

```bash
curl -s "$BASE_URL/api/document-versions/audit-disclaimer' OR '1'='1/latest"
```

**Expected Result:** Status 404 or 400 (not SQL error)

**Pass Criteria:** No SQL injection possible

#### Sec-002: XSS protection

**Test:** Attempt XSS in acceptance_context field

```bash
curl -X POST $BASE_URL/api/document-acceptances \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"acceptanceContext":"<script>alert(1)</script>",...}'
```

**Expected Result:** Data sanitized, script not executed

**Pass Criteria:** XSS prevented

#### Sec-003: Authentication bypass attempt

**Test:** Try accessing protected endpoints without token

```bash
curl -i $BASE_URL/api/document-acceptances/user/123
```

**Expected Result:** Status 401 Unauthorized

**Pass Criteria:** Authentication cannot be bypassed

#### Sec-004: Authorization check

**Test:** User A tries to access User B's acceptances

```bash
# Login as user 123
TOKEN_A=$(...)

# Try to access user 456's data
curl -s "$BASE_URL/api/document-acceptances/user/456" \
  -H "Authorization: Bearer $TOKEN_A"
```

**Expected Result:** Status 403 Forbidden (or filtered results)

**Pass Criteria:** Users cannot access others' data

#### Sec-005: CSRF protection

**Test:** Verify CSRF token required for state-changing operations

**Pass Criteria:** CSRF protection in place

---

## User Acceptance Testing

### Test Suite 10: UAT Scenarios

#### UAT-001: New user onboarding

**Persona:** Sarah, new compliance officer
**Scenario:**

1. Sarah receives login credentials
2. Logs in for first time
3. Tries to access audit tools
4. Sees disclaimer modal
5. Reads through all sections
6. Accepts disclaimer
7. Successfully accesses audit tools

**Success Criteria:**

- [ ] Process is intuitive
- [ ] Disclaimer is clear
- [ ] No confusion about what's being accepted
- [ ] Can complete in < 3 minutes

#### UAT-002: Returning user

**Persona:** John, experienced auditor
**Scenario:**

1. John has already accepted disclaimer
2. Logs in
3. Navigates to audit tools
4. Does NOT see modal again
5. Works normally

**Success Criteria:**

- [ ] No interruption to workflow
- [ ] Previous acceptance respected

#### UAT-003: Declined disclaimer

**Persona:** Mike, curious visitor
**Scenario:**

1. Mike clicks on audit tools
2. Sees disclaimer
3. Reads it and decides not to accept
4. Clicks "Decline"
5. Is redirected with explanation

**Success Criteria:**

- [ ] Clear explanation of why access was denied
- [ ] Alternative actions suggested
- [ ] No error or broken experience

---

## Regression Testing

### Test Suite 11: Existing Functionality

#### Reg-001: Non-audit features unaffected

**Test:** Verify these features still work:

- [ ] User login/logout
- [ ] Policy management
- [ ] Training modules
- [ ] Dashboard
- [ ] Settings
- [ ] Other non-audit features

**Pass Criteria:** No regression in existing features

#### Reg-002: Database performance

**Test:** Measure query performance for existing queries

**Pass Criteria:** No performance degradation

---

## Sign-Off Criteria

### Deployment Approval Checklist

**Database:**

- [ ] All tables created successfully
- [ ] All indexes performing well
- [ ] Initial data seeded correctly
- [ ] Rollback tested and working

**API:**

- [ ] All 10 endpoints tested
- [ ] Authentication working
- [ ] Error handling appropriate
- [ ] Performance acceptable

**Frontend:**

- [ ] All 8 routes protected
- [ ] Modal displays correctly
- [ ] Acceptance flow works
- [ ] Persistence working

**Cross-Browser:**

- [ ] Chrome/Edge tested
- [ ] Firefox tested
- [ ] Safari (macOS) tested
- [ ] Mobile (iOS) tested
- [ ] Mobile (Android) tested

**Security:**

- [ ] SQL injection protected
- [ ] XSS protected
- [ ] Authentication enforced
- [ ] Authorization enforced

**Performance:**

- [ ] Modal renders quickly
- [ ] API responses fast
- [ ] Database queries optimized
- [ ] No page load impact

**UAT:**

- [ ] New user flow smooth
- [ ] Returning user uninterrupted
- [ ] Decline flow clear
- [ ] Legal team approved

**Regression:**

- [ ] Existing features working
- [ ] No performance degradation
- [ ] No broken functionality

### Final Sign-Off

**QA Lead:** ********\_******** Date: **\_\_\_**

**Engineering Lead:** ********\_******** Date: **\_\_\_**

**Legal Counsel:** ********\_******** Date: **\_\_\_**

**Product Owner:** ********\_******** Date: **\_\_\_**

---

## Test Reporting

### Test Execution Log Template

```markdown
## Test Execution Report

**Date:** YYYY-MM-DD
**Tester:** Name
**Environment:** Staging/Production
**Build:** Commit hash

### Summary

- Total Tests: X
- Passed: X
- Failed: X
- Blocked: X
- Pass Rate: X%

### Failed Tests

| Test ID | Description     | Failure Reason | Priority |
| ------- | --------------- | -------------- | -------- |
| API-003 | POST acceptance | 500 error      | High     |

### Blockers

| Issue ID | Description         | Impact             | Assigned To   |
| -------- | ------------------- | ------------------ | ------------- |
| BUG-123  | Modal not appearing | Blocks all testing | Frontend Team |

### Recommendations

- Issue 1: Fix XYZ before production
- Issue 2: Monitor ABC metric after deployment
```

---

## Appendix: Test Data

### Sample Users

```json
{
  "basic_user": {
    "email": "test-user-basic@halogate.io",
    "password": "test123",
    "id": 1001
  },
  "premium_user": {
    "email": "test-user-premium@halogate.io",
    "password": "test123",
    "id": 1002
  },
  "enterprise_user": {
    "email": "test-user-enterprise@halogate.io",
    "password": "test123",
    "id": 1003
  }
}
```

### Sample API Payloads

```json
{
  "acceptance": {
    "userId": 1001,
    "documentId": "audit-disclaimer",
    "version": "1.0",
    "acceptanceMethod": "click_through",
    "acceptanceContext": "feature_access"
  }
}
```

---

**Document Version:** 1.0
**Last Updated:** January 7, 2026
**Owner:** QA Team
**Reviewers:** Engineering, Legal, Product
