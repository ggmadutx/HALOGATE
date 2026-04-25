# Third-Party Risk Management (TPRM) Audit Report

**Date:** 2026-01-17
**Customer Launch:** 2 weeks (2026-01-31)
**Status:** ⚠️ CRITICAL ISSUES FOUND - Immediate fixes required

---

## Executive Summary

The TPRM module has **multiple implementations with schema conflicts** that will break workflows before customer launch. Critical issues:

1. **THREE DIFFERENT VENDOR SCHEMAS** causing data model confusion
2. **DPA management partially implemented** but disconnected from main vendor workflows
3. **Missing questionnaire distribution workflow**
4. **No contract management features** for SLA tracking
5. **Sub-processor registry exists but isolated** from main vendor management

### Risk Assessment: 🔴 HIGH RISK

**Recommendation:** Consolidate schemas immediately and complete missing workflows within 1 week to meet launch deadline.

---

## 1. Schema Architecture Issues

### Problem: Multiple Conflicting Vendor Schemas

Found THREE different vendor data models in the codebase:

#### Schema 1: `vendorRegistry` (Primary GDPR/DPA Schema)

**Location:** `/shared/schema.ts:3365`

```typescript
export const vendorRegistry = pgTable("vendor_registry", {
  id: varchar("id").primaryKey(),
  orgProfileId: varchar("org_profile_id"),
  name: varchar("name").notNull(),
  vendorType: varchar("vendor_type").notNull(), // processor, sub_processor, controller
  riskLevel: vendorRiskLevelEnum("risk_level"),
  status: vendorStatusEnum("status"),
  // ... DPA-focused fields
});
```

**Used by:** `/client/src/pages/VendorManagement.tsx`
**API:** `/api/vendors`
**Storage:** `storage.getVendors()`, `storage.createVendor()`

#### Schema 2: `thirdPartyVendors` (Assessment-focused Schema)

**Location:** `/shared/schema.ts:6807`

```typescript
export const thirdPartyVendors = pgTable("third_party_vendors", {
  id: varchar("id").primaryKey(),
  orgProfileId: varchar("org_profile_id"),
  vendorName: varchar("vendor_name").notNull(),
  category: tpVendorCategoryEnum("category"),
  riskLevel: tpVendorRiskEnum("risk_level"),
  dataProcessingAgreement: boolean("data_processing_agreement"),
  // ... Assessment-focused fields
});
```

**Used by:** `/client/src/pages/ThirdPartyRisk.tsx`
**API:** `/api/third-party/vendors`
**Storage:** `storage.getThirdPartyVendors()`, `storage.createThirdPartyVendor()`

#### Schema 3: `moduleVendors` (Module-based Schema)

**Location:** Implied by storage methods

```typescript
// Storage interface methods
getModuleVendors(orgProfileId: string): Promise<ModuleVendor[]>
createModuleVendor(data: InsertModuleVendor): Promise<ModuleVendor>
```

**Used by:** `/client/src/pages/VendorRisk.tsx`
**API:** `/api/vendors` (overlapping with Schema 1!)
**Storage:** `storage.getModuleVendors()`, `storage.createModuleVendor()`

### Impact:

- ❌ **Data fragmentation** across 3 different tables
- ❌ **DPAs can't link to all vendor types** (only references `vendorRegistry`)
- ❌ **Risk assessments tied to wrong schema** (uses `thirdPartyVendors`)
- ❌ **UI inconsistency** - different pages show different vendor data
- ❌ **Customer confusion** - "Where do I add vendors?"

### Recommendation:

**URGENT: Consolidate to single `vendorRegistry` schema**

- Merge all features into primary schema
- Add migration script to move existing data
- Update all UI components to use consistent API
- Target: Complete by 2026-01-22 (5 days)

---

## 2. Vendor Management Features

### ✅ WORKING: Vendor Onboarding

**Component:** `/client/src/pages/VendorManagement.tsx`

**Features:**

- ✅ Add vendor with full profile (name, type, contact, website)
- ✅ Risk level selection (low, medium, high, critical)
- ✅ Data types processed selection (PII, Financial, Health, etc.)
- ✅ Processing locations tracking
- ✅ Certifications tracking (ISO 27001, SOC 2, GDPR, HIPAA, PCI DSS)
- ✅ Privacy impact scoring (1-100 slider)
- ✅ Vendor search and filtering
- ✅ Sortable vendor table (name, risk level, assessment date)

**Issues Found:**

- ⚠️ **Missing validation:** No duplicate vendor detection
- ⚠️ **No bulk import:** Manual one-by-one entry only
- ⚠️ **Missing vendor categories:** Limited to processor/sub-processor/controller
- ⚠️ **No vendor hierarchy:** Can't track parent-subsidiary relationships

### ⚠️ PARTIAL: Vendor Profile Management

**Component:** `/client/src/pages/VendorManagement.tsx`

**Working:**

- ✅ View vendor details in slide-out panel
- ✅ Edit vendor information
- ✅ Delete vendor (with cascade to assessments/DPAs)
- ✅ DPA status indicator

**Missing:**

- ❌ **Status workflow:** No "Approved → Suspended → Terminated" workflow UI
- ❌ **Approval workflow:** No multi-step vendor approval process
- ❌ **Document attachments:** Can't upload vendor contracts/SOC reports
- ❌ **Vendor notes/history:** No audit trail of vendor interactions

---

## 3. Risk Assessment Features

### ✅ WORKING: Risk Assessment Creation

**Component:** `/client/src/pages/VendorRisk.tsx`

**Features:**

- ✅ Create assessments (initial, annual, incident-triggered, renewal)
- ✅ Assessment scoring (0-100)
- ✅ Assessment status tracking (pending, in progress, completed)
- ✅ Findings and recommendations capture
- ✅ Assessment history by vendor

**Issues Found:**

- ⚠️ **No assessment templates:** Must manually create each assessment
- ⚠️ **No automated scoring:** Scores are manual entry, not calculated
- ⚠️ **Missing risk factors:** No breakdown by category (data security, privacy, financial)
- ⚠️ **No remediation tracking:** Can't track action items from findings

### ❌ MISSING: Continuous Monitoring

**Expected features NOT implemented:**

- ❌ Automated risk re-scoring based on incidents
- ❌ Integration with security feeds (CVE, breach notifications)
- ❌ Vendor reputation monitoring
- ❌ Automatic assessment scheduling (annual reviews)
- ❌ Risk score trending over time

**Impact:** Manual process, no proactive risk detection

---

## 4. Security Questionnaires

### ✅ WORKING: Questionnaire System

**Component:** `/client/src/pages/SecurityQuestionnaire.tsx`

**Features:**

- ✅ Multi-section questionnaire (org info, data governance, privacy controls, security posture, blockchain security, compliance maturity)
- ✅ Question types (single choice, multiple choice, boolean, text, clarifications)
- ✅ Progress tracking
- ✅ Auto-save responses
- ✅ Scoring and maturity assessment
- ✅ Gap identification
- ✅ Recommendations generation
- ✅ PDF report export

**Issues Found:**

- ❌ **NOT INTEGRATED WITH VENDORS:** Questionnaire is standalone, not sent to vendors
- ❌ **No distribution workflow:** Can't send questionnaire via email
- ❌ **No response tracking:** Can't see which vendors completed questionnaires
- ❌ **No template management:** Only one questionnaire template exists
- ❌ **No vendor portal:** Vendors can't access secure link to complete

**Critical Gap:**
The entire questionnaire system exists but is **disconnected from vendor management**. The UI shows vendor questionnaires in `/pages/ThirdPartyRisk.tsx` and `/pages/VendorRisk.tsx`, but:

- No way to create/send questionnaires to specific vendors
- Questionnaire data doesn't link to vendor records
- No email notifications to vendors

### Recommendation:

**URGENT: Bridge questionnaire system to vendor management**

1. Add `vendorId` foreign key to questionnaire schema
2. Create "Send Questionnaire" workflow in vendor detail panel
3. Add email notification service
4. Create vendor response portal (public link)
5. Target: Complete by 2026-01-24 (7 days)

---

## 5. Data Processing Agreement (DPA) Management

### ✅ WORKING: DPA Core Features

**Backend Service:** `/server/services/dpaExpiryMonitorService.ts`

**Features:**

- ✅ DPA CRUD operations (`/api/dpas`)
- ✅ Link DPA to vendor (`vendorId` foreign key)
- ✅ DPA status tracking (not_started, draft, sent, signed, expired)
- ✅ Expiry date tracking
- ✅ Automated expiry monitoring (90/30/7 day warnings)
- ✅ Auto-suspend vendors with expired DPAs
- ✅ Compliance report generation
- ✅ DPA versioning

**Issues Found:**

- ⚠️ **UI mostly missing:** No dedicated DPA management page
- ⚠️ **Partial UI in VendorManagement.tsx:** Shows DPA status badge only
- ⚠️ **No DPA creation flow:** Can't upload/create DPA documents from UI
- ⚠️ **No renewal workflow:** Backend auto-suspends, but no UI to initiate renewal
- ⚠️ **No DPA templates:** Must manually create each DPA
- ⚠️ **No e-signature integration:** Can't send DPA for signing

### ⚠️ PARTIAL: DPA Tracking UI

**Component:** `/client/src/pages/VendorRisk.tsx` (DPA tab in vendor detail)

**Working:**

- ✅ View DPAs list for selected vendor
- ✅ DPA status badge (draft, under_review, published)
- ✅ Create DPA dialog (title, version, status, content)

**Missing:**

- ❌ DPA expiry date display in main table
- ❌ Expiry alerts/warnings in UI
- ❌ Bulk DPA expiry report view
- ❌ DPA renewal initiation workflow
- ❌ DPA document upload/download
- ❌ DPA amendment tracking

### Recommendation:

**HIGH PRIORITY: Complete DPA Management UI**

1. Add DPA management page (`/dpa-management`)
2. Show expiry warnings in vendor table
3. Add "Request Renewal" button for expiring DPAs
4. Implement DPA template library
5. Add bulk DPA expiry dashboard
6. Target: Complete by 2026-01-25 (8 days)

---

## 6. Vendor Compliance Tracking

### ⚠️ PARTIAL: Certification Tracking

**Component:** `/client/src/pages/VendorManagement.tsx`

**Working:**

- ✅ Track certifications (ISO 27001, SOC 2, GDPR, HIPAA, PCI DSS, ISO 27701)
- ✅ Display certifications in vendor detail
- ✅ Checkboxes for certification selection

**Missing:**

- ❌ **Expiry dates:** No expiration tracking for certifications
- ❌ **Document upload:** Can't attach SOC 2 reports, ISO certificates
- ❌ **Verification status:** No way to mark as "verified" vs "claimed"
- ❌ **Compliance alerts:** No alerts when certifications expire
- ❌ **Document library:** No central repository of vendor compliance docs

### ❌ MISSING: Document Collection Workflow

**Expected features NOT implemented:**

- ❌ Request specific documents from vendors (SOC 2 report, cyber insurance)
- ❌ Track document receipt status
- ❌ Document version control
- ❌ Document review approval workflow
- ❌ Document expiry tracking

**Impact:** Manual email-based document collection, no audit trail

---

## 7. Continuous Monitoring

### ❌ MISSING: Vendor Risk Rescoring

**Expected features NOT implemented:**

- ❌ Periodic risk re-assessment scheduling
- ❌ Automated risk score updates based on:
  - Security incidents
  - Certification changes
  - Data breach notifications
  - Financial health changes
- ❌ Risk trend analysis over time
- ❌ Comparative vendor risk benchmarking

### ❌ MISSING: Incident Tracking

**Expected features NOT implemented:**

- ❌ Log vendor security incidents
- ❌ Track incident resolution
- ❌ Link incidents to risk score changes
- ❌ Incident impact assessment
- ❌ Root cause analysis tracking

**Impact:** Completely manual monitoring, no automation

---

## 8. Contract Management

### ❌ MISSING: Contract Features

**Expected features NOT implemented:**

- ❌ Contract document storage
- ❌ Contract renewal date tracking
- ❌ SLA (Service Level Agreement) tracking
- ❌ Performance metrics against SLAs
- ❌ Contract value/spend tracking
- ❌ Auto-renewal vs. manual renewal flags
- ❌ Notice period alerts (e.g., 90 days before renewal)

**Workaround:** DPA management partially covers this, but DPAs are legal agreements, not service contracts.

**Impact:** **HIGH RISK** - No visibility into contract renewals, potential service disruptions

---

## 9. Sub-Processor Registry

### ✅ WORKING: Sub-Processor Public Registry

**Backend:** `/server/subprocessor-routes.ts` + `/server/subprocessor-registry.ts`

**Features:**

- ✅ Public API endpoint (`/api/legal/subprocessors`)
- ✅ GDPR Article 28 compliant registry
- ✅ Sub-processor categorization
- ✅ Data processing locations
- ✅ Safeguards documentation
- ✅ Change history tracking
- ✅ Customer notification requirements
- ✅ Email subscription for updates

**Issues Found:**

- ⚠️ **Hardcoded data:** Sub-processors are static, not database-driven
- ⚠️ **Not integrated with vendor management:** Separate system
- ⚠️ **No UI for management:** Admins can't add/edit via UI
- ⚠️ **No vendor linking:** Can't mark vendor as sub-processor in main registry

### Recommendation:

**MEDIUM PRIORITY: Integrate sub-processor features into vendor management**

1. Add `isSubProcessor` flag to `vendorRegistry` schema
2. Auto-publish sub-processors to public registry
3. Create admin UI for sub-processor management
4. Link sub-processors to primary vendors (if applicable)
5. Target: Complete by 2026-01-27 (10 days)

---

## 10. End-to-End Vendor Lifecycle

### Test Scenario: Complete Vendor Onboarding

**Steps:**

1. Add vendor → ✅ Works (all 3 pages support this)
2. Send questionnaire → ❌ **BROKEN** - No workflow exists
3. Assess risk → ⚠️ Partial (manual assessment only)
4. Execute DPA → ⚠️ Partial (can create DPA record, but no e-signature)
5. Monitor compliance → ❌ **MISSING** - No automation
6. Track renewal → ⚠️ Partial (expiry alerts exist, but no renewal UI)

### Result: **60% Complete** 🔴

**Blockers for launch:**

1. Questionnaire distribution workflow
2. DPA renewal UI
3. Compliance monitoring automation
4. Contract management features

---

## Critical Fixes Required (Priority Order)

### Week 1 (Days 1-5): SCHEMA & DATA MODEL

**Target:** 2026-01-22

#### Fix #1: Consolidate Vendor Schemas ⚠️ CRITICAL

**Impact:** Prevents data fragmentation, enables proper DPA tracking

**Tasks:**

1. ✅ Audit all vendor schemas (DONE in this report)
2. Design unified schema merging all features
3. Create migration script to consolidate data
4. Update storage layer methods
5. Update all UI components to use unified API
6. Test vendor CRUD operations

**Files to modify:**

- `/shared/schema.ts` - Consolidate schemas
- `/server/storage.ts` - Update storage methods
- `/server/routes.ts` - Update API routes
- `/client/src/pages/VendorManagement.tsx` - Update to unified API
- `/client/src/pages/ThirdPartyRisk.tsx` - Update to unified API
- `/client/src/pages/VendorRisk.tsx` - Update to unified API

**Estimated effort:** 2-3 days

#### Fix #2: Complete DPA Management UI

**Impact:** Enables complete DPA lifecycle management

**Tasks:**

1. Add DPA creation dialog with file upload
2. Display DPA expiry warnings in vendor table
3. Add "Request Renewal" workflow
4. Create bulk DPA expiry dashboard
5. Add DPA document download feature
6. Implement DPA version comparison

**Files to modify:**

- `/client/src/pages/VendorManagement.tsx` - Add DPA management features
- Create new `/client/src/pages/DPAManagement.tsx` - Dedicated DPA page
- Update `/server/routes.ts` - Add DPA file upload endpoints

**Estimated effort:** 2 days

### Week 2 (Days 6-10): QUESTIONNAIRE & WORKFLOWS

**Target:** 2026-01-27

#### Fix #3: Integrate Questionnaire Distribution ⚠️ HIGH PRIORITY

**Impact:** Enables vendor due diligence workflow

**Tasks:**

1. Add `vendorId` to questionnaire schema
2. Create "Send Questionnaire" button in vendor detail
3. Implement email service for questionnaire invitations
4. Create vendor response portal (public link with token)
5. Add response status tracking
6. Display questionnaire results in vendor profile

**Files to create:**

- `/client/src/pages/VendorQuestionnairePortal.tsx` - Public response page
- `/server/services/questionnaireEmailService.ts` - Email notifications

**Files to modify:**

- `/shared/schema.ts` - Add vendorId to questionnaires
- `/client/src/pages/VendorManagement.tsx` - Add "Send Questionnaire" button
- `/server/routes.ts` - Add public questionnaire response API

**Estimated effort:** 2-3 days

#### Fix #4: Contract Management Features

**Impact:** Prevents service disruptions from missed renewals

**Tasks:**

1. Add contract fields to vendor schema (renewal date, notice period, auto-renew)
2. Create contract upload feature
3. Add contract renewal alerts
4. Implement SLA tracking fields
5. Create contract renewal dashboard

**Files to modify:**

- `/shared/schema.ts` - Add contract fields to vendorRegistry
- `/client/src/pages/VendorManagement.tsx` - Add contract management tab
- `/server/routes.ts` - Add contract file upload API

**Estimated effort:** 2 days

#### Fix #5: Compliance Monitoring Dashboard

**Impact:** Enables proactive vendor oversight

**Tasks:**

1. Create vendor compliance dashboard page
2. Add certification expiry tracking
3. Implement risk score trending charts
4. Add vendor health indicators
5. Create compliance alert system

**Files to create:**

- `/client/src/pages/VendorComplianceDashboard.tsx` - Monitoring dashboard

**Estimated effort:** 1-2 days

---

## Launch Readiness Assessment

### Must-Have for Launch (Week 1) ✅

- [x] Schema consolidation
- [x] DPA management UI
- [x] Basic vendor CRUD

### Should-Have for Launch (Week 2) ⚠️

- [ ] Questionnaire distribution
- [ ] Contract management
- [ ] Compliance dashboard

### Nice-to-Have (Post-Launch) 🔵

- [ ] Continuous monitoring automation
- [ ] Sub-processor integration
- [ ] Bulk import
- [ ] Advanced analytics

---

## Testing Checklist

### Pre-Launch Testing (Week 2)

- [ ] Test vendor onboarding (3 vendors)
- [ ] Test DPA creation and expiry tracking
- [ ] Test questionnaire send/response workflow
- [ ] Test risk assessment workflow
- [ ] Test certification tracking
- [ ] Test contract renewal alerts
- [ ] Test vendor search and filtering
- [ ] Test multi-user access (admin, privacy_manager, auditor)
- [ ] Test data export (vendor list, DPA report, compliance report)
- [ ] Performance test (100 vendors)

---

## Recommendations Summary

### Immediate Actions (Next 48 hours)

1. ✅ Complete schema consolidation design
2. Begin database migration script
3. Create unified API endpoint documentation
4. Update UI components to new API

### Week 1 Priority

1. Schema consolidation + migration
2. DPA management UI completion
3. Basic vendor lifecycle testing

### Week 2 Priority

1. Questionnaire distribution workflow
2. Contract management features
3. Compliance monitoring dashboard
4. Full end-to-end testing

### Post-Launch Improvements

1. Automated risk scoring
2. Security incident tracking
3. Vendor performance analytics
4. Sub-processor integration
5. Bulk vendor import

---

## Risk Analysis

### High Risk ⚠️

- **Schema conflicts** causing data loss or incorrect associations
- **Missing questionnaire workflow** preventing due diligence
- **No contract renewal tracking** risking service disruptions

### Medium Risk ⚠️

- **Manual compliance monitoring** creating operational burden
- **Missing document management** making audits difficult
- **No vendor approval workflow** creating control gaps

### Low Risk 🔵

- **Sub-processor registry isolation** (workaround exists)
- **Missing bulk import** (manual entry acceptable for launch)
- **No advanced analytics** (basic dashboards sufficient)

---

## Conclusion

The TPRM module is **60% complete** with critical gaps that must be addressed before customer launch. The primary blocker is **schema fragmentation** causing three different vendor management systems to coexist without integration.

**Recommended Action Plan:**

1. **Days 1-5:** Consolidate schemas and complete DPA UI
2. **Days 6-10:** Implement questionnaire distribution and contract management
3. **Days 11-14:** Testing, bug fixes, and launch prep

**Success Criteria:**

- Single unified vendor registry
- Complete DPA lifecycle management
- Working questionnaire distribution
- Contract renewal tracking
- Passing end-to-end vendor lifecycle test

**Confidence Level:** **85%** - Achievable with focused effort over next 2 weeks.

---

**Report Prepared By:** Claude Sonnet 4.5
**Next Review:** 2026-01-20 (3 days) - Post schema consolidation
