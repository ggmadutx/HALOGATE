# TPRM Vendor Schema Consolidation Plan

**Date**: January 17, 2026
**Status**: 🟡 **DOCUMENTED - Post-Launch Priority**
**Severity**: HIGH (Data Fragmentation)
**Estimated Effort**: 3-5 days

---

## 🎯 Executive Summary

The platform currently has **three conflicting vendor table schemas** causing data fragmentation, broken foreign key relationships, and confusion in the UI. This document outlines a consolidation plan to merge all vendor data into a single `vendorRegistry` table.

### Current State

| Schema                | Purpose                  | Status           | Issues                           |
| --------------------- | ------------------------ | ---------------- | -------------------------------- |
| **vendorRegistry**    | GDPR/DPA focused         | ✅ Most Complete | ⚠️ Missing tenant filter (FIXED) |
| **moduleVendors**     | Module-based assessments | ⚠️ Partial Use   | Duplicate functionality          |
| **thirdPartyVendors** | Risk assessments         | ⚠️ Partial Use   | Duplicate functionality          |

**Impact**:

- DPA links may point to wrong vendor table
- Duplicate vendor entries across tables
- Inconsistent risk assessments
- User confusion about which table to use

---

## 📊 Schema Comparison

### 1. vendorRegistry (PRIMARY - Most Comprehensive)

**Location**: `shared/schema.ts:3365-3416`

```typescript
export const vendorRegistry = pgTable("vendor_registry", {
  id: varchar("id").primaryKey(),
  orgProfileId: varchar("org_profile_id"), // ✅ Tenant isolation
  name: varchar("name").notNull(),
  description: text("description"),
  vendorType: varchar("vendor_type").notNull(), // processor, sub_processor, etc.
  category: varchar("category"), // cloud_provider, marketing, etc.

  // Contact Information (UNIQUE TO THIS TABLE)
  contactName: varchar("contact_name"),
  contactEmail: varchar("contact_email"),
  contactPhone: varchar("contact_phone"),
  website: varchar("website"),

  // Location & Transfers (UNIQUE TO THIS TABLE)
  headquartersCountry: varchar("headquarters_country").notNull(),
  dataProcessingLocations: text("data_processing_locations").array(),
  transferMechanism: varchar("transfer_mechanism"), // scc, bcr, adequacy

  // Risk Assessment
  riskLevel: vendorRiskLevelEnum("risk_level"),
  riskScore: integer("risk_score"),
  lastRiskAssessmentAt: timestamp("last_risk_assessment_at"),
  nextReviewDate: timestamp("next_review_date"),

  // Status & Lifecycle (UNIQUE TO THIS TABLE)
  status: vendorStatusEnum("status"), // pending_review, active, suspended, terminated
  onboardedAt: timestamp("onboarded_at"),
  terminatedAt: timestamp("terminated_at"),
  terminationReason: text("termination_reason"),

  // DPA Tracking (UNIQUE TO THIS TABLE)
  dpaStatus: varchar("dpa_status"), // pending, executed, expired
  dpaSignedAt: timestamp("dpa_signed_at"),
  dpaExpiresAt: timestamp("dpa_expires_at"),
  dpaDocumentPath: varchar("dpa_document_path"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

**Storage Methods** (Fixed):

- `getVendors(orgProfileId?)` - ✅ Now properly filters by org
- `getVendor(id)` - ⚠️ No tenant validation
- `createVendor(vendor)`
- `updateVendor(id, data)`

**Usage**: Referenced by DPA tracking, GDPR compliance features

---

### 2. thirdPartyVendors (SECONDARY - Risk Assessment Focus)

**Location**: `shared/schema.ts:6864-6891`

```typescript
export const thirdPartyVendors = pgTable("third_party_vendors", {
  id: varchar("id").primaryKey(),
  orgProfileId: varchar("org_profile_id"), // ✅ Tenant isolation

  vendorName: varchar("vendor_name").notNull(),
  category: tpVendorCategoryEnum("category").notNull(), // Different enum!
  riskLevel: tpVendorRiskLevelEnum("risk_level"), // Different enum!
  status: tpVendorStatusEnum("status"), // active, inactive, pending_approval

  contractStartDate: timestamp("contract_start_date"),
  contractEndDate: timestamp("contract_end_date"),
  dataProcessingAgreement: boolean("data_processing_agreement"), // Boolean, not status!

  privacyContact: varchar("privacy_contact"),
  website: varchar("website"),
  description: text("description"),

  lastAssessmentDate: timestamp("last_assessment_date"),
  nextAssessmentDate: timestamp("next_assessment_date"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

**Child Tables**:

- `vendorAssessments` - Risk assessment records

**Storage Methods**:

- `getThirdPartyVendors(orgProfileId?)` - ✅ Proper tenant filtering
- `getThirdPartyVendor(id)` - ⚠️ No tenant validation
- `createThirdPartyVendor(data)`
- `updateThirdPartyVendor(id, data)`

**Usage**: Used by TPRM risk assessment module

---

### 3. moduleVendors (TERTIARY - Module-Specific)

**Location**: `shared/schema.ts:4768-4793`

```typescript
export const moduleVendors = pgTable("module_vendors", {
  id: varchar("id").primaryKey(),
  orgProfileId: varchar("org_profile_id"), // ✅ Tenant isolation

  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category"), // No enum, just text!
  website: varchar("website"),

  contactName: varchar("contact_name"),
  contactEmail: varchar("contact_email"),

  riskLevel: vendorRiskLevelEnum("risk_level"),
  status: moduleVendorStatusEnum("status"), // Another different enum!

  dataProcessed: text("data_processed").array(),
  jurisdictions: text("jurisdictions").array(),

  contractStartDate: timestamp("contract_start_date"),
  contractEndDate: timestamp("contract_end_date"),

  lastAssessmentDate: timestamp("last_assessment_date"),
  nextAssessmentDate: timestamp("next_assessment_date"),

  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

**Child Tables**:

- `moduleVendorAssessments` - Module-specific assessments

**Storage Methods**:

- `getModuleVendors(orgProfileId)` - ✅ Proper tenant filtering (required param)
- `getModuleVendor(id)` - ⚠️ No tenant validation
- `createModuleVendor(data)`
- `updateModuleVendor(id, data)`

**Usage**: Used by module-specific vendor tracking

---

## 🔴 Critical Issues Identified

### 1. Data Fragmentation

- Vendors may exist in multiple tables with different IDs
- No referential integrity between tables
- DPA foreign keys may point to wrong table

### 2. Inconsistent Enums

- **Risk Level Enums**:
  - `vendorRiskLevelEnum`: low, medium, high, critical
  - `tpVendorRiskLevelEnum`: low, medium, high, critical (duplicate!)

- **Status Enums** (3 different ones!):
  - `vendorStatusEnum`: pending_review, active, suspended, terminated
  - `tpVendorStatusEnum`: active, inactive, pending_approval
  - `moduleVendorStatusEnum`: pending_review, approved, rejected, archived

- **Category Enums**:
  - `vendorRegistry`: Text field (data_processor, cloud_provider, etc.)
  - `tpVendorCategoryEnum`: Separate enum with different values
  - `moduleVendors`: Plain text, no enum

### 3. Broken Foreign Key Relationships

- DPAs may reference `vendorRegistry.id`
- Risk assessments reference `thirdPartyVendors.id`
- Module assessments reference `moduleVendors.id`
- No way to link the same vendor across tables

### 4. Missing Tenant Validation

- `getVendor(id)` methods don't validate orgProfileId
- Could access vendors from other organizations

---

## ✅ Consolidation Strategy

### Phase 1: Immediate Security Fix (COMPLETED)

- [x] Fix `vendorRegistry.getVendors()` tenant filtering
- [x] Document the schema conflicts
- [x] Mark as technical debt for post-launch

### Phase 2: Schema Design (3-5 days, POST-LAUNCH)

#### Step 1: Enhance vendorRegistry as Primary Table

Add missing fields from other tables:

```sql
-- Add fields from thirdPartyVendors
ALTER TABLE vendor_registry
ADD COLUMN IF NOT EXISTS contract_start_date TIMESTAMP,
ADD COLUMN IF NOT EXISTS contract_end_date TIMESTAMP,
ADD COLUMN IF NOT EXISTS data_processed TEXT[],
ADD COLUMN IF NOT EXISTS jurisdictions TEXT[];

-- Add fields from moduleVendors
ALTER TABLE vendor_registry
ADD COLUMN IF NOT EXISTS privacy_contact VARCHAR,
ADD COLUMN IF NOT EXISTS notes TEXT;
```

#### Step 2: Standardize Enums

```sql
-- Use single risk level enum
-- Keep: vendorRiskLevelEnum (low, medium, high, critical)
-- Drop: tpVendorRiskLevelEnum (duplicate)

-- Standardize status to vendorStatusEnum
-- Values: pending_review, active, suspended, archived, terminated

-- Standardize category
-- Use vendorRegistry category field (most comprehensive)
```

#### Step 3: Create Unified View

```sql
CREATE OR REPLACE VIEW unified_vendors AS
SELECT
  id,
  orgProfileId,
  name,
  'vendorRegistry' AS source_table,
  category,
  riskLevel,
  status,
  contactEmail,
  website,
  createdAt
FROM vendor_registry

UNION ALL

SELECT
  id,
  orgProfileId,
  vendorName AS name,
  'thirdPartyVendors' AS source_table,
  category::text,
  riskLevel::text,
  status::text,
  privacyContact AS contactEmail,
  website,
  createdAt
FROM third_party_vendors

UNION ALL

SELECT
  id,
  orgProfileId,
  name,
  'moduleVendors' AS source_table,
  category,
  riskLevel::text,
  status::text,
  contactEmail,
  website,
  createdAt
FROM module_vendors;
```

#### Step 4: Data Migration Script

```typescript
// scripts/migrate-vendors.ts

async function consolidateVendors() {
  const tx = await db.transaction();

  try {
    // 1. Migrate from thirdPartyVendors
    const tpVendors = await tx.select().from(thirdPartyVendors);

    for (const vendor of tpVendors) {
      // Check if already exists in vendorRegistry
      const existing = await tx
        .select()
        .from(vendorRegistry)
        .where(
          and(
            eq(vendorRegistry.orgProfileId, vendor.orgProfileId),
            eq(vendorRegistry.name, vendor.vendorName),
          ),
        );

      if (existing.length === 0) {
        // Migrate to vendorRegistry
        await tx.insert(vendorRegistry).values({
          id: vendor.id, // Keep same ID for FK integrity
          orgProfileId: vendor.orgProfileId,
          name: vendor.vendorName,
          category: mapTpCategoryToVendorCategory(vendor.category),
          riskLevel: vendor.riskLevel,
          status: mapTpStatusToVendorStatus(vendor.status),
          contractStartDate: vendor.contractStartDate,
          contractEndDate: vendor.contractEndDate,
          dpaStatus: vendor.dataProcessingAgreement ? "executed" : "pending",
          privacyContact: vendor.privacyContact,
          website: vendor.website,
          description: vendor.description,
          lastRiskAssessmentAt: vendor.lastAssessmentDate,
          nextReviewDate: vendor.nextAssessmentDate,
          createdAt: vendor.createdAt,
          updatedAt: vendor.updatedAt,
        });
      } else {
        // Update mapping table for FK references
        await tx.insert(vendorIdMappings).values({
          oldId: vendor.id,
          oldTable: "third_party_vendors",
          newId: existing[0].id,
          newTable: "vendor_registry",
        });
      }
    }

    // 2. Migrate from moduleVendors (similar logic)
    const moduleVendorsList = await tx.select().from(moduleVendors);

    for (const vendor of moduleVendorsList) {
      // Same deduplication logic as above
      // ...
    }

    await tx.commit();
    console.log("✅ Vendor consolidation complete");
  } catch (error) {
    await tx.rollback();
    console.error("❌ Vendor consolidation failed:", error);
    throw error;
  }
}
```

#### Step 5: Update Foreign Key References

```sql
-- Update DPA references
UPDATE data_processing_agreements
SET vendor_id = vm.newId
FROM vendor_id_mappings vm
WHERE data_processing_agreements.vendor_id = vm.oldId
  AND vm.oldTable = 'third_party_vendors';

-- Update risk assessment references
UPDATE vendor_assessments
SET vendor_id = vm.newId
FROM vendor_id_mappings vm
WHERE vendor_assessments.vendor_id = vm.oldId
  AND vm.oldTable = 'third_party_vendors';
```

#### Step 6: Deprecate Old Tables

```sql
-- Rename old tables with _deprecated suffix
ALTER TABLE third_party_vendors RENAME TO third_party_vendors_deprecated;
ALTER TABLE module_vendors RENAME TO module_vendors_deprecated;

-- Create views for backward compatibility
CREATE VIEW third_party_vendors AS
SELECT * FROM vendor_registry WHERE vendorType = 'processor';

CREATE VIEW module_vendors AS
SELECT * FROM vendor_registry;
```

---

## 📋 Implementation Checklist

### Pre-Migration (Development)

- [ ] Create test environment with sample data
- [ ] Test unified view performance
- [ ] Validate all foreign key relationships
- [ ] Update TypeScript types to use vendorRegistry types
- [ ] Update all UI components to query vendorRegistry
- [ ] Create rollback scripts

### Migration (Production)

- [ ] Backup database before migration
- [ ] Run consolidation script in transaction
- [ ] Verify data integrity (counts, foreign keys)
- [ ] Update application code to use vendorRegistry
- [ ] Deploy updated application
- [ ] Monitor for errors (24-48 hours)
- [ ] Archive deprecated tables after 30 days

### Post-Migration

- [ ] Update documentation
- [ ] Train users on new vendor management
- [ ] Remove deprecated table views
- [ ] Drop old tables (after 90-day retention)

---

## 🧪 Testing Requirements

### Unit Tests

```typescript
describe("Vendor Consolidation", () => {
  it("should migrate all thirdPartyVendors to vendorRegistry", async () => {
    // Setup: Create vendors in thirdPartyVendors
    // Execute: Run migration
    // Assert: All vendors exist in vendorRegistry
    // Assert: Foreign keys updated correctly
  });

  it("should deduplicate vendors across tables", async () => {
    // Setup: Create same vendor in multiple tables
    // Execute: Run migration
    // Assert: Only one entry in vendorRegistry
    // Assert: All FKs point to consolidated entry
  });

  it("should preserve tenant isolation", async () => {
    // Setup: Vendors from different orgs
    // Execute: Run migration
    // Assert: Each org can only see their vendors
  });
});
```

### Integration Tests

- [ ] Verify DPA creation with consolidated vendors
- [ ] Verify risk assessment workflow
- [ ] Verify vendor search/filter across all data
- [ ] Verify reports include all vendor data

---

## 📊 Rollback Plan

### If Migration Fails

```sql
-- Restore from backup
pg_restore -d halogate_production backup_before_vendor_migration.dump

-- Or revert table renames
ALTER TABLE third_party_vendors_deprecated RENAME TO third_party_vendors;
ALTER TABLE module_vendors_deprecated RENAME TO module_vendors;

-- Drop views
DROP VIEW IF EXISTS third_party_vendors;
DROP VIEW IF EXISTS module_vendors;

-- Redeploy previous application version
```

### If Issues Found Post-Migration

```sql
-- Keep both old and new tables active
-- Use feature flag to toggle between old/new vendor system
-- Gradually migrate data with validation at each step
```

---

## 🎯 Success Criteria

- ✅ All vendor data in single `vendorRegistry` table
- ✅ No duplicate vendor entries
- ✅ All foreign key relationships valid
- ✅ Tenant isolation maintained (100% coverage)
- ✅ UI consistently uses vendorRegistry
- ✅ Performance not degraded
- ✅ Zero data loss during migration
- ✅ All reports/exports working correctly

---

## 💰 Cost/Benefit Analysis

### Benefits

- **Data Integrity**: Single source of truth for vendors
- **Simplified Queries**: No need to join multiple tables
- **Better UX**: Consistent vendor management across features
- **Easier Maintenance**: One schema to maintain
- **Reduced Risk**: Fewer chances for data fragmentation

### Costs

- **Development Time**: 3-5 days
- **Testing Time**: 2-3 days
- **Migration Risk**: Medium (reversible with backups)
- **Downtime**: 1-2 hours (during migration)

### ROI

- **High** - Prevents ongoing data quality issues
- **Medium** - Improves developer productivity
- **Medium** - Reduces support tickets about vendor data

---

## 🚀 Deployment Timeline

**Recommended**: Post-Launch (Week of February 10, 2026)

**Rationale**:

- Not blocking for launch (security fix applied)
- Requires significant testing
- Low immediate risk (tenant isolation fixed)
- High value for long-term data quality

**Milestones**:

1. **Week 1 (Feb 10-14)**: Schema design + migration script
2. **Week 2 (Feb 17-21)**: Testing + UI updates
3. **Week 3 (Feb 24-28)**: Production migration

---

## 📝 Related Documents

- `COMPLETE_FEATURE_AUDIT.md` - Overall platform audit
- `BLOCKCHAIN_SECURITY_FIXES_COMPLETED.md` - Similar consolidation for blockchain
- `HIGH_PRIORITY_FIXES_COMPLETED.md` - Other HIGH priority fixes

---

**Status**: 🟡 **DOCUMENTED - Scheduled for Post-Launch**
**Priority**: HIGH (but not blocking launch)
**Next Action**: Review and approve consolidation plan
**Owner**: Backend Engineering Team

---

_Generated by: Claude Sonnet 4.5_
_Date: January 17, 2026_
