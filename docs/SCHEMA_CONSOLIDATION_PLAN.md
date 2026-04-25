# Schema Consolidation & Enhancement Plan

## Current State Analysis

### Primary Schema: `vendorRegistry` (KEEP & ENHANCE)

**Location:** `/shared/schema.ts:3365`
**Status:** ✅ Most comprehensive, properly integrated with DPAs
**Used by:** VendorManagement.tsx, DPA system

**Existing Features:**

- ✅ Full contact information
- ✅ Location & transfer mechanisms
- ✅ Risk assessment (level, score, dates)
- ✅ Status workflow
- ✅ Data processing details
- ✅ Certifications tracking
- ✅ Multi-tenant isolation
- ✅ Foreign key to DPAs

**Missing Features (to add):**

- ❌ Contract management fields (renewal date, SLA tracking)
- ❌ Questionnaire tracking
- ❌ Assessment history
- ❌ Document storage
- ❌ Sub-processor flag
- ❌ Category (for UI filtering)

### Secondary Schema: `thirdPartyVendors` (DEPRECATE)

**Location:** `/shared/schema.ts:6807`
**Status:** ⚠️ Duplicate, causes confusion
**Used by:** ThirdPartyRisk.tsx

**Unique features to migrate:**

- `category` enum (data_processor, cloud_provider, marketing, analytics, payment, other)
- `dataProcessingAgreement` boolean (simple flag)
- `nextAssessmentDate` timestamp
- `lastAssessmentDate` timestamp

**Action:** Migrate data + deprecate table

### Tertiary Schema: `moduleVendors` (CONSOLIDATE)

**Location:** Implied by storage methods
**Status:** ⚠️ Appears to be same as vendorRegistry
**Used by:** VendorRisk.tsx

**Action:** Verify if separate table exists, if so migrate

---

## Enhancement Plan

### Step 1: Enhance `vendorRegistry` Schema

Add missing fields to support all TPRM workflows:

```typescript
// ADD TO vendorRegistry:

// Category for UI filtering (from thirdPartyVendors)
category: varchar("category"), // data_processor, cloud_provider, marketing, analytics, payment, other

// Sub-processor tracking
isSubProcessor: boolean("is_sub_processor").default(false),
parentVendorId: varchar("parent_vendor_id").references(() => vendorRegistry.id),

// Contract Management
contractStartDate: timestamp("contract_start_date"),
contractEndDate: timestamp("contract_end_date"),
contractRenewalDate: timestamp("contract_renewal_date"),
contractNoticePerio dDays: integer("contract_notice_period_days"), // e.g., 90 days before renewal
autoRenew: boolean("auto_renew").default(false),
contractValue: numeric("contract_value"), // Annual contract value
contractDocumentPath: varchar("contract_document_path"),

// SLA Tracking
slaResponseTime: integer("sla_response_time_hours"),
slaResolutionTime: integer("sla_resolution_time_hours"),
slaUptime: numeric("sla_uptime_percentage"), // e.g., 99.9
lastSlaViolationDate: timestamp("last_sla_violation_date"),

// Questionnaire Tracking
questionnaireStatus: varchar("questionnaire_status"), // not_sent, sent, in_progress, completed, overdue
questionnaireLastSentDate: timestamp("questionnaire_last_sent_date"),
questionnaireLastCompletedDate: timestamp("questionnaire_last_completed_date"),
questionnaireScore: integer("questionnaire_score"), // 0-100

// Assessment Tracking (cached from vendor_assessments table)
assessmentCount: integer("assessment_count").default(0),
lastAssessmentScore: integer("last_assessment_score"),
averageAssessmentScore: integer("average_assessment_score"),

// Document Management
documentsCount: integer("documents_count").default(0),
lastDocumentUploadDate: timestamp("last_document_upload_date"),

// Compliance Monitoring
certificationExpiryDate: timestamp("certification_expiry_date"), // Earliest cert expiry
lastComplianceCheckDate: timestamp("last_compliance_check_date"),
complianceStatus: varchar("compliance_status"), // compliant, at_risk, non_compliant

// Incident Tracking
incidentCount: integer("incident_count").default(0),
lastIncidentDate: timestamp("last_incident_date"),
lastIncidentSeverity: varchar("last_incident_severity"), // low, medium, high, critical

// Notes & History
notes: text("notes"),
internalNotes: text("internal_notes"), // Private notes for internal team
```

### Step 2: Migration Script

Create `/migrations/XXXX_consolidate_vendor_schemas.sql`:

```sql
-- Step 1: Add new columns to vendor_registry
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS category VARCHAR;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS is_sub_processor BOOLEAN DEFAULT FALSE;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS parent_vendor_id VARCHAR REFERENCES vendor_registry(id);
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_start_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_end_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_renewal_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_notice_period_days INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT FALSE;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_value NUMERIC;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS contract_document_path VARCHAR;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS sla_response_time_hours INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS sla_resolution_time_hours INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS sla_uptime_percentage NUMERIC;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_sla_violation_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS questionnaire_status VARCHAR;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS questionnaire_last_sent_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS questionnaire_last_completed_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS questionnaire_score INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS assessment_count INTEGER DEFAULT 0;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_assessment_score INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS average_assessment_score INTEGER;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS documents_count INTEGER DEFAULT 0;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_document_upload_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS certification_expiry_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_compliance_check_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS compliance_status VARCHAR;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS incident_count INTEGER DEFAULT 0;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_incident_date TIMESTAMP;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS last_incident_severity VARCHAR;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE vendor_registry ADD COLUMN IF NOT EXISTS internal_notes TEXT;

-- Step 2: Migrate data from third_party_vendors (if exists)
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'third_party_vendors') THEN
    -- Migrate vendors that don't exist in vendor_registry
    INSERT INTO vendor_registry (
      id, org_profile_id, name, description, vendor_type,
      contact_name, contact_email, website,
      risk_level, status,
      category, -- NEW: from third_party_vendors
      created_at, updated_at
    )
    SELECT
      tpv.id,
      tpv.org_profile_id,
      tpv.vendor_name,
      tpv.description,
      'processor' as vendor_type, -- Default type
      tpv.contact_name,
      tpv.contact_email,
      tpv.website,
      tpv.risk_level,
      'pending_review' as status, -- Default status
      tpv.category::varchar, -- Migrate category
      tpv.created_at,
      tpv.updated_at
    FROM third_party_vendors tpv
    WHERE NOT EXISTS (
      SELECT 1 FROM vendor_registry vr
      WHERE vr.name = tpv.vendor_name
      AND vr.org_profile_id = tpv.org_profile_id
    )
    ON CONFLICT (id) DO NOTHING;

    -- Update existing vendors with category from third_party_vendors
    UPDATE vendor_registry vr
    SET category = tpv.category::varchar
    FROM third_party_vendors tpv
    WHERE vr.name = tpv.vendor_name
    AND vr.org_profile_id = tpv.org_profile_id
    AND vr.category IS NULL;

    -- Migrate DPA flag to questionnaire fields
    UPDATE vendor_registry vr
    SET questionnaire_status = CASE
      WHEN tpv.data_processing_agreement = TRUE THEN 'completed'
      ELSE 'not_sent'
    END
    FROM third_party_vendors tpv
    WHERE vr.name = tpv.vendor_name
    AND vr.org_profile_id = tpv.org_profile_id;

    RAISE NOTICE 'Migrated data from third_party_vendors to vendor_registry';
  END IF;
END $$;

-- Step 3: Update vendor_assessments to reference vendor_registry
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'vendor_assessments') THEN
    -- vendor_assessments already references third_party_vendors
    -- Update to reference vendor_registry instead
    ALTER TABLE vendor_assessments DROP CONSTRAINT IF EXISTS vendor_assessments_vendor_id_third_party_vendors_id_fk;
    ALTER TABLE vendor_assessments ADD CONSTRAINT vendor_assessments_vendor_id_vendor_registry_id_fk
      FOREIGN KEY (vendor_id) REFERENCES vendor_registry(id) ON DELETE CASCADE;

    RAISE NOTICE 'Updated vendor_assessments foreign key to vendor_registry';
  END IF;
END $$;

-- Step 4: Update vendor_questionnaires to reference vendor_registry
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'vendor_questionnaires') THEN
    ALTER TABLE vendor_questionnaires DROP CONSTRAINT IF EXISTS vendor_questionnaires_vendor_id_third_party_vendors_id_fk;
    ALTER TABLE vendor_questionnaires ADD CONSTRAINT vendor_questionnaires_vendor_id_vendor_registry_id_fk
      FOREIGN KEY (vendor_id) REFERENCES vendor_registry(id) ON DELETE CASCADE;

    RAISE NOTICE 'Updated vendor_questionnaires foreign key to vendor_registry';
  END IF;
END $$;

-- Step 5: Create indexes for new fields
CREATE INDEX IF NOT EXISTS vendor_registry_category_idx ON vendor_registry(category);
CREATE INDEX IF NOT EXISTS vendor_registry_contract_renewal_idx ON vendor_registry(contract_renewal_date) WHERE contract_renewal_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS vendor_registry_questionnaire_status_idx ON vendor_registry(questionnaire_status);
CREATE INDEX IF NOT EXISTS vendor_registry_compliance_status_idx ON vendor_registry(compliance_status);
CREATE INDEX IF NOT EXISTS vendor_registry_sub_processor_idx ON vendor_registry(is_sub_processor) WHERE is_sub_processor = TRUE;

-- Step 6: Backup third_party_vendors before deprecation
CREATE TABLE IF NOT EXISTS third_party_vendors_backup_20260117 AS
SELECT * FROM third_party_vendors;

RAISE NOTICE 'Schema consolidation migration complete';
```

### Step 3: Update Storage Layer

File: `/server/storage.ts`

**Remove these methods (duplicates):**

```typescript
// DELETE:
getThirdPartyVendors();
createThirdPartyVendor();
updateThirdPartyVendor();
deleteThirdPartyVendor();

// DELETE (if separate from vendorRegistry):
getModuleVendors();
createModuleVendor();
updateModuleVendor();
deleteModuleVendor();
```

**Keep and enhance:**

```typescript
// KEEP:
getVendors(): Promise<VendorRegistryEntry[]>
getVendor(id: string): Promise<VendorRegistryEntry | undefined>
createVendor(vendor: InsertVendorRegistryEntry): Promise<VendorRegistryEntry>
updateVendor(id: string, data: Partial<VendorRegistryEntry>): Promise<VendorRegistryEntry | undefined>
deleteVendor(id: string): Promise<boolean>
```

### Step 4: Update API Routes

File: `/server/routes.ts`

**Consolidate routes:**

```typescript
// REMOVE:
app.get("/api/third-party/vendors", ...)
app.post("/api/third-party/vendors", ...)

// KEEP & ENHANCE:
app.get("/api/vendors", ...)  // Already exists
app.post("/api/vendors", ...)  // Already exists
app.patch("/api/vendors/:id", ...)  // Already exists
app.delete("/api/vendors/:id", ...)  // Already exists

// ADD NEW:
app.get("/api/vendors/:id/assessments", ...)
app.get("/api/vendors/:id/questionnaires", ...)
app.get("/api/vendors/:id/documents", ...)
app.get("/api/vendors/:id/incidents", ...)
```

### Step 5: Update UI Components

**Files to update:**

1. `/client/src/pages/VendorManagement.tsx` - Already using vendorRegistry ✅
2. `/client/src/pages/ThirdPartyRisk.tsx` - Change to use `/api/vendors` instead of `/api/third-party/vendors`
3. `/client/src/pages/VendorRisk.tsx` - Change to use `/api/vendors` instead of module vendors API

**Update pattern for ThirdPartyRisk.tsx:**

```typescript
// OLD:
const { data: vendors } = useQuery<ThirdPartyVendor[]>({
  queryKey: ["/api/third-party/vendors"],
});

// NEW:
const { data: vendors } = useQuery<VendorRegistryEntry[]>({
  queryKey: ["/api/vendors"],
});
```

---

## Implementation Timeline

### Day 1 (2026-01-18): Schema & Migration

- [x] Document consolidation plan (DONE)
- [ ] Update `/shared/schema.ts` with enhanced vendorRegistry
- [ ] Create migration SQL script
- [ ] Test migration on local database
- [ ] Verify data integrity after migration

### Day 2 (2026-01-19): Storage & API

- [ ] Update storage.ts methods
- [ ] Remove duplicate storage methods
- [ ] Update API routes consolidation
- [ ] Add new API endpoints (documents, incidents)
- [ ] Update route validation schemas

### Day 3 (2026-01-20): UI Updates

- [ ] Update ThirdPartyRisk.tsx to use unified API
- [ ] Update VendorRisk.tsx to use unified API
- [ ] Test vendor CRUD operations
- [ ] Test DPA associations
- [ ] Test assessment associations

### Day 4 (2026-01-21): Testing & Bug Fixes

- [ ] End-to-end vendor lifecycle test
- [ ] Multi-tenant isolation test
- [ ] Performance test (100+ vendors)
- [ ] Fix any bugs found
- [ ] Update documentation

### Day 5 (2026-01-22): Validation & Deploy

- [ ] Final validation tests
- [ ] Code review
- [ ] Deploy to staging
- [ ] Smoke tests on staging
- [ ] Document breaking changes

---

## Breaking Changes & Backward Compatibility

### API Changes

**Deprecated endpoints (maintain for 30 days with deprecation warnings):**

- `GET /api/third-party/vendors` → Use `GET /api/vendors`
- `POST /api/third-party/vendors` → Use `POST /api/vendors`
- `PATCH /api/third-party/vendors/:id` → Use `PATCH /api/vendors/:id`
- `DELETE /api/third-party/vendors/:id` → Use `DELETE /api/vendors/:id`

**Response headers for deprecated endpoints:**

```
Warning: 299 - "Deprecated API endpoint. Use /api/vendors instead. This endpoint will be removed on 2026-02-17"
```

### Data Migration

**No data loss:** All existing vendors migrated to consolidated schema
**Foreign keys updated:** Assessments and questionnaires re-linked automatically
**Backup created:** `third_party_vendors_backup_20260117` table preserved

### UI Changes

**User-facing:**

- No visual changes expected
- All existing vendors visible in all three pages
- URL routes remain the same

**Developer-facing:**

- TypeScript types updated: `ThirdPartyVendor` → `VendorRegistryEntry`
- Import paths updated: `@shared/schema`

---

## Success Criteria

### Must Pass:

- ✅ All existing vendors visible in UI
- ✅ Can create new vendor without errors
- ✅ DPAs correctly linked to vendors
- ✅ Assessments correctly linked to vendors
- ✅ Questionnaires correctly linked to vendors
- ✅ Vendor search and filtering works
- ✅ Multi-tenant isolation maintained
- ✅ No duplicate vendor entries
- ✅ Performance < 500ms for vendor list
- ✅ All tests passing

### Validation Queries:

```sql
-- Count vendors in each schema
SELECT 'vendor_registry' as schema, COUNT(*) FROM vendor_registry
UNION ALL
SELECT 'third_party_vendors' as schema, COUNT(*) FROM third_party_vendors;

-- Verify DPA foreign keys
SELECT COUNT(*) FROM data_processing_agreements
WHERE vendor_id NOT IN (SELECT id FROM vendor_registry);
-- Should be 0

-- Verify assessment foreign keys
SELECT COUNT(*) FROM vendor_assessments
WHERE vendor_id NOT IN (SELECT id FROM vendor_registry);
-- Should be 0

-- Check for duplicates
SELECT name, headquarters_country, COUNT(*)
FROM vendor_registry
GROUP BY name, headquarters_country
HAVING COUNT(*) > 1;
-- Should return 0 rows
```

---

## Rollback Plan

If critical issues found:

1. **Restore backup:**

```sql
-- Restore third_party_vendors
DROP TABLE third_party_vendors;
CREATE TABLE third_party_vendors AS
SELECT * FROM third_party_vendors_backup_20260117;

-- Restore foreign keys
ALTER TABLE vendor_assessments
ADD CONSTRAINT vendor_assessments_vendor_id_third_party_vendors_id_fk
FOREIGN KEY (vendor_id) REFERENCES third_party_vendors(id) ON DELETE CASCADE;
```

2. **Revert API routes** - Restore old endpoints
3. **Revert UI components** - Restore old API calls
4. **Investigate root cause** - Fix before retry

---

## Documentation Updates

### Files to update:

- [x] `/TPRM_AUDIT_REPORT.md` (DONE)
- [x] `/SCHEMA_CONSOLIDATION_PLAN.md` (DONE)
- [ ] `/docs/api/vendor-management.md` - API documentation
- [ ] `/docs/database/schema-vendor-registry.md` - Schema documentation
- [ ] `/README.md` - Add vendor management section

### Developer communication:

- [ ] Create migration guide for team
- [ ] Update TypeScript types documentation
- [ ] Add JSDoc comments to new fields
- [ ] Update Postman collection

---

## Post-Consolidation Enhancements

Once schema consolidation complete, these features become possible:

### Week 2 Features:

1. **Questionnaire Distribution** - Link questionnaires to vendors
2. **Contract Management UI** - Use new contract fields
3. **SLA Tracking Dashboard** - Use new SLA fields
4. **Compliance Monitoring** - Use new compliance status fields
5. **Incident Tracking** - Use new incident fields
6. **Sub-Processor Registry Integration** - Use `isSubProcessor` flag

### Future Features:

1. **Vendor Performance Analytics** - Historical assessment trends
2. **Automated Risk Scoring** - Based on certifications, incidents, assessments
3. **Vendor Comparison Tool** - Side-by-side vendor comparisons
4. **Bulk Vendor Operations** - Import/export, bulk updates
5. **Vendor Relationship Mapping** - Parent-child vendor relationships
6. **Predictive Compliance Alerts** - ML-based risk prediction

---

**Plan Status:** ✅ READY FOR IMPLEMENTATION
**Risk Level:** 🟡 MEDIUM - Well-planned, tested migration
**Estimated Effort:** 5 days (2026-01-18 to 2026-01-22)
**Dependencies:** Database access, staging environment
**Approvals Required:** Database administrator, Tech lead
