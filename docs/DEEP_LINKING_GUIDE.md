# Deep Linking Guide

**How features interconnect across the Halogate platform**

Last Updated: 2026-01-24

---

## Overview

This guide explains how different features link together across the Halogate platform, enabling seamless navigation, data flow, and integrated compliance workflows.

---

## Table of Contents

- [Feature Interconnection Patterns](#feature-interconnection-patterns)
- [Deep Linking Examples](#deep-linking-examples)
- [API Cross-References](#api-cross-references)
- [Service Dependencies](#service-dependencies)
- [Data Flow Diagrams](#data-flow-diagrams)
- [Adding Deep Links to Code](#adding-deep-links-to-code)

---

## Feature Interconnection Patterns

### 1. Evidence-Driven Compliance

**Pattern**: Control → Evidence → Audit → Export

**Flow**:

```
Control Mapping System
  ↓ (links controls)
Evidence Management
  ↓ (collects evidence)
Audit Readiness
  ↓ (packages for auditors)
Auditor Export
```

**Implementation**:

- `controlEvidence` table links evidence to controls via `controlId`
- `evidenceControlLinks` table provides many-to-many relationships
- `auditControlMappings` table maps controls to audit requirements
- `auditorExports` packages evidence for specific audits

**Code Example**:

```typescript
// server/services/controlValidationService.ts
/**
 * RELATED FEATURES:
 * - Evidence Management (server/services/evidenceManagementService.ts)
 *   → Attach evidence to validated controls
 * - Audit Readiness (server/services/auditReadinessService.ts)
 *   → Export control evidence for audits
 * - Control Import (server/services/controlImportService.ts)
 *   → Import and validate controls in bulk
 */
```

---

### 2. Privacy Request Workflow

**Pattern**: Data Discovery → DSAR → Redaction → Export

**Flow**:

```
AWS Macie (PII Discovery)
  ↓ (identifies data locations)
Data Inventory
  ↓ (catalogs subject data)
DSAR Processing
  ↓ (retrieves data)
Redaction System
  ↓ (masks sensitive data)
Subject Data Export
```

**Implementation**:

- AWS Macie scans S3 buckets → populates `dataDiscoveryFindings`
- DSAR service queries `dataInventory` to locate subject data
- Redaction rules from `redactionRules` applied before export
- Export stored in S3 via `awsS3Service.uploadAuditExport()`

**Code Example**:

```typescript
// server/routes/dsar.ts
/**
 * DSAR WORKFLOW INTEGRATION:
 *
 * Data Discovery (AWS Macie):
 *   - server/aws/awsMacieService.ts
 *   - GET /api/data-discovery/macie/findings
 *
 * Redaction System:
 *   - server/services/redactionService.ts
 *   - Uses redactionRules and redactionProfiles tables
 *
 * Storage (AWS S3):
 *   - server/awsS3Service.ts
 *   - Uploads to tenant-specific buckets
 *
 * Email Notifications (AWS SES):
 *   - server/awsSESService.ts
 *   - sendDSARConfirmation() method
 */
```

---

### 3. Risk Assessment Chain

**Pattern**: Risk Identification → Control Mapping → Evidence → Mitigation

**Flow**:

```
Risk Register (Identify Risk)
  ↓ (links to controls)
Control Mapping (Map to Frameworks)
  ↓ (requires evidence)
Evidence Collection
  ↓ (demonstrates effectiveness)
Risk Mitigation (Update residual risk)
```

**Implementation**:

- `privacyRiskRegister` tracks inherent and residual risk
- Controls linked via `controlRecommendations` or direct FK
- Evidence attached to controls via `controlEvidence`
- Risk scoring updated when controls are assessed

**Code Example**:

```typescript
// server/risk-register-routes.ts
/**
 * RISK MANAGEMENT INTEGRATION:
 *
 * Controls:
 *   - server/services/controlValidationService.ts
 *   - Links risk to compliance controls
 *
 * Evidence:
 *   - server/services/evidenceManagementService.ts
 *   - Attach evidence of mitigation
 *
 * Vendor Management:
 *   - server/services/vendorManagementService.ts
 *   - Vendor-related risks and assessments
 *
 * Breach Management:
 *   - server/services/breachSlaMonitorService.ts
 *   - Breach incidents create risk entries
 */
```

---

### 4. Vendor Management Flow

**Pattern**: Vendor Onboarding → DPA → Assessment → Monitoring

**Flow**:

```
Vendor Registry (Add Vendor)
  ↓ (creates DPA requirement)
DPA Management (Execute Agreement)
  ↓ (triggers assessment)
Vendor Assessment (Security Questionnaire)
  ↓ (ongoing monitoring)
DPA Expiry Monitoring
  ↓ (auto-suspension if expired)
Vendor Suspension
```

**Implementation**:

- Vendor added to `vendorRegistry`
- DPA created in `dataProcessingAgreements` with expiry date
- `dpaExpiryScheduler` monitors expiry (90/30/7 day alerts)
- Expired DPA triggers `vendorManagement.status = 'suspended'`
- `vendorAssessments` track security posture

**Code Example**:

```typescript
// server/services/dpaExpiryMonitorService.ts
/**
 * DPA EXPIRY WORKFLOW:
 *
 * Vendor Management:
 *   - GET /api/vendor/registry/:id
 *   - Auto-suspend vendors with expired DPAs
 *
 * Risk Register:
 *   - POST /api/risk-register/risks
 *   - Create risk entry for expired DPA
 *
 * Compliance Calendar:
 *   - POST /api/compliance-calendar/events
 *   - Add renewal deadline to calendar
 *
 * Email Alerts (AWS SES):
 *   - server/awsSESService.ts
 *   - Send expiry notifications
 */
```

---

### 5. Breach Response Chain

**Pattern**: Detection → Classification → Notification → Documentation

**Flow**:

```
AWS GuardDuty (Threat Detection)
  ↓ (creates security alert)
Incident Management (Create Incident)
  ↓ (classify as breach if PII affected)
Breach SLA Monitor (72-hour countdown)
  ↓ (multi-tier escalation)
Breach Notification (Notify authorities)
  ↓ (document in risk register)
Risk Register (Update residual risk)
```

**Implementation**:

- GuardDuty finding → `incidents` table
- PII involvement → promote to `breachIncidents`
- `breachSlaScheduler` monitors 72-hour GDPR deadline
- Notifications tracked in `breachNotifications`
- Risk entry created in `privacyRiskRegister`

**Code Example**:

```typescript
// server/services/breachSlaMonitorService.ts
/**
 * BREACH MANAGEMENT INTEGRATION:
 *
 * AWS GuardDuty:
 *   - server/aws/awsGuardDutyService.ts
 *   - Automatic threat detection
 *
 * Incident Management:
 *   - server/services/incidentManagementService.ts
 *   - General incident tracking
 *
 * Risk Register:
 *   - POST /api/risk-register/risks
 *   - Document breach as risk entry
 *
 * Regulatory Engagement:
 *   - server/services/regulatoryEngagementService.ts
 *   - Track authority communications
 *
 * Email Notifications (AWS SES):
 *   - sendBreachNotification() method
 */
```

---

### 6. Policy Lifecycle

**Pattern**: Template → Customization → Approval → Publication → Training

**Flow**:

```
Policy Templates (5000+ templates)
  ↓ (select template)
Policy Drafts (Customize)
  ↓ (approval workflow)
Policy Approvals (Multi-approver)
  ↓ (publish)
Published Policies
  ↓ (assign training)
Training Assignments
```

**Implementation**:

- Select from `policyTemplates`
- Create `policyDrafts` with customizations
- `policyDraftApprovals` tracks approval chain
- Publish to `policies` table
- Create `trainingAssignments` for employees

**Code Example**:

```typescript
// server/routes/templateLibrary.ts
/**
 * POLICY MANAGEMENT INTEGRATION:
 *
 * Privacy Notices:
 *   - server/privacy-notice-routes.ts
 *   - Convert policies to privacy notices
 *
 * Training:
 *   - GET /api/training/modules
 *   - Assign policy training to users
 *
 * Document Versions:
 *   - server/document-version-routes.ts
 *   - Track policy version history
 *
 * Digital Signatures:
 *   - server/signatureRoutes.ts
 *   - Employee acknowledgment signatures
 */
```

---

### 7. Control Validation Pipeline (Recently Built)

**Pattern**: Import → AI Mapping → Confidence Scoring → Routing → Review → Approval

**Flow**:

```
CSV Import
  ↓ (parse controls)
AWS Bedrock (AI Mapping to 55+ frameworks)
  ↓ (generate confidence scores)
Validation Service (Apply thresholds)
  ↓ (decision point)
  ├── ≥85% confidence → Auto-Approve
  └── <85% confidence → Expert Review Queue
        ↓ (expert reviews)
Expert Review Service (Apply credentials)
  ↓ (decision: approve/reject/revise)
Audit Log (Record decision)
```

**Implementation**:

- CSV imported via `controlImportService.processControlImport()`
- AI mapping uses AWS Bedrock Claude 3.5 Sonnet
- `controlValidationService.determineValidationDecision()` routes based on threshold
- Expert reviews tracked in `controlMappingReviews`
- All decisions logged in `controlMappingAuditLog`

**Code Example**:

```typescript
// server/services/controlValidationService.ts
/**
 * CONTROL VALIDATION INTEGRATION:
 *
 * Control Import:
 *   - server/services/controlImportService.ts
 *   - processControlImport() generates mappings
 *
 * AWS Bedrock:
 *   - server/aws/awsBedrockService.ts
 *   - AI-powered control mapping with confidence scores
 *
 * Expert Review:
 *   - server/services/expertReviewService.ts
 *   - Expert credential verification and review workflow
 *
 * Framework Versions:
 *   - server/services/frameworkVersionService.ts
 *   - Track framework staleness and license status
 *
 * Evidence System:
 *   - Link validated controls to evidence
 *   - GET /api/evidence/control/:controlId
 *
 * Audit Readiness:
 *   - Export validated mappings for audits
 *   - GET /api/audit-readiness/controls
 */
```

---

## API Cross-References

### Control Mapping API

**Primary Endpoint**: `/api/controls/*`

**Related Endpoints**:

```typescript
// Validation workflow
GET  /api/controls/mappings/pending         → Expert review queue
POST /api/controls/mappings/:id/review      → Submit review
GET  /api/controls/mappings/:id             → View with audit trail

// Framework management
GET  /api/frameworks/versions               → Framework version tracking
GET  /api/frameworks/alerts/critical        → License & staleness alerts

// Evidence linking
GET  /api/evidence/control/:controlId       → Control evidence
POST /api/evidence/link                     → Link evidence to control

// Audit export
GET  /api/audit-readiness/controls          → Export for auditors
```

---

### DSAR API

**Primary Endpoint**: `/api/dsar/*`

**Related Endpoints**:

```typescript
// Data discovery
GET  /api/data-discovery/macie/findings     → PII locations
GET  /api/data-inventory                    → Subject data catalog

// Consent management
GET  /api/consent/user/:userId              → User consent status
POST /api/consent/withdraw                  → Withdraw consent

// Redaction
GET  /api/redaction/rules                   → Redaction rules
POST /api/redaction/apply                   → Apply redaction

// Audit trail
GET  /api/audit-logs?entity=dsar            → DSAR audit logs
```

---

### Breach Management API

**Primary Endpoint**: `/api/breach/*`

**Related Endpoints**:

```typescript
// Incident management
GET  /api/incidents                         → All incidents
POST /api/incidents                         → Create incident

// Risk tracking
POST /api/risk-register/risks               → Document breach risk
GET  /api/risk-register/risks?type=breach   → Breach-related risks

// Evidence
POST /api/evidence/incident/:id             → Attach breach evidence

// Regulatory engagement
POST /api/regulatory/engagement             → Track authority communications
```

---

## Service Dependencies

### Control Validation Service Dependencies

```typescript
// server/services/controlValidationService.ts
import { controlImportService } from "./controlImportService";
import { frameworkVersionService } from "./frameworkVersionService";
import { expertReviewService } from "./expertReviewService";
import { awsBedrockService } from "../aws/awsBedrockService";
import { db } from "../db";

// Database tables used:
// - controlMappings
// - controlMappingReviews
// - controlMappingAuditLog
// - mappingValidationConfig
// - frameworkVersions
// - expertCredentials

// Related services:
// - Evidence Management (for linking evidence)
// - Audit Readiness (for exporting controls)
// - Compliance Controls (for framework alignment)
```

---

### DSAR Service Dependencies

```typescript
// server/routes/dsar.ts
import { dsarSlaMonitorService } from "../services/dsarSlaMonitorService";
import { awsMacieService } from "../aws/awsMacieService";
import { awsComprehendService } from "../aws/awsComprehendService";
import { awsS3Service } from "../awsS3Service";
import { awsSESService } from "../awsSESService";
import { redactionService } from "../services/redactionService";

// Database tables used:
// - dsarRequests
// - dsarResponseTemplates
// - dsarSlaConfig
// - dataInventory
// - dataDiscoveryFindings
// - consentRecords
// - redactionLogs

// Related services:
// - Data Discovery (AWS Macie)
// - Consent Management
// - Redaction System
// - Audit Logging
```

---

### Evidence Management Dependencies

```typescript
// server/services/evidenceManagementService.ts
import { awsS3Service } from "../awsS3Service";
import { controlValidationService } from "./controlValidationService";
import { auditReadinessService } from "./auditReadinessService";

// Database tables used:
// - evidenceItems
// - evidencePackages
// - evidenceLibrary
// - controlEvidence
// - evidenceControlLinks
// - automatedEvidence

// Related services:
// - Control Validation (link evidence to controls)
// - Audit Readiness (package evidence)
// - AWS S3 (store evidence files)
```

---

## Data Flow Diagrams

### Control Validation Data Flow

```
┌─────────────────┐
│  CSV Import     │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ AI Mapping      │──→ AWS Bedrock Claude 3.5
│ (Bedrock)       │    (55+ frameworks)
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Confidence      │──→ 0-100% score
│ Scoring         │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Validation      │──→ Apply org thresholds
│ Decision        │    (default: 85%)
└────────┬────────┘
         │
    ┌────┴────┐
    ↓         ↓
≥85%            <85%
Auto-Approve    Expert Review
    │               │
    ↓               ↓
┌────────┐    ┌──────────┐
│ Audit  │    │ Review   │
│ Log    │    │ Queue    │
└────────┘    └─────┬────┘
                    │
                    ↓
              ┌──────────┐
              │ Expert   │──→ Verify credentials
              │ Review   │    (CISSP, CISA, etc.)
              └─────┬────┘
                    │
                ┌───┴───┐
                ↓       ↓
            Approve   Reject
                │       │
                └───┬───┘
                    ↓
              ┌──────────┐
              │ Audit    │
              │ Log      │
              └──────────┘
```

---

### DSAR Data Flow

```
┌─────────────────┐
│ Public Portal   │
│ Submission      │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Email           │──→ AWS SES verification
│ Verification    │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Data Discovery  │──→ AWS Macie scans
│ (Macie)         │    S3 buckets for PII
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Data Inventory  │──→ Catalog subject data
│ Query           │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Redaction       │──→ Apply redaction rules
│ Service         │    (AWS Comprehend)
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Export          │──→ JSON/CSV/ZIP format
│ Generation      │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ S3 Upload       │──→ Tenant-isolated bucket
│                 │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Email           │──→ AWS SES confirmation
│ Notification    │    with download link
└─────────────────┘
```

---

### Breach Management Data Flow

```
┌─────────────────┐
│ AWS GuardDuty   │──→ Threat detection
│ Finding         │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Incident        │──→ Create incident record
│ Creation        │
└────────┬────────┘
         │
         ↓
    ┌────┴────┐
    ↓         ↓
PII Affected?  No → Regular Incident
    │
   Yes
    ↓
┌─────────────────┐
│ Breach          │──→ GDPR Article 33
│ Classification  │    72-hour countdown
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ SLA Monitor     │──→ Multi-tier escalation
│                 │    48h, 60h, 68h alerts
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Breach          │──→ Notify authorities
│ Notification    │    within 72 hours
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Risk Register   │──→ Document breach risk
│ Entry           │    Calculate residual risk
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Evidence        │──→ Collect incident evidence
│ Collection      │    Store in S3
└─────────────────┘
```

---

## Adding Deep Links to Code

### Comment Format for Services

Use this format at the top of service files:

```typescript
/**
 * [SERVICE NAME]
 *
 * Purpose: [Brief description]
 *
 * RELATED FEATURES:
 * ┌─────────────────────────────────────────────────────────────
 * │ Feature Name (file path)
 * │   → Brief description of relationship
 * │   → API: Relevant endpoints
 * ├─────────────────────────────────────────────────────────────
 * │ Feature Name (file path)
 * │   → Brief description
 * └─────────────────────────────────────────────────────────────
 *
 * DATABASE TABLES:
 * - table_name (description)
 * - table_name (description)
 *
 * AWS SERVICES USED:
 * - AWS Service (purpose)
 *
 * API ENDPOINTS:
 * - METHOD /path - Description
 *
 * See also: FEATURE_INDEX.md, DEEP_LINKING_GUIDE.md
 */
```

### Example: Control Validation Service

```typescript
/**
 * CONTROL VALIDATION SERVICE
 *
 * Purpose: Multi-stage validation of AI-generated control mappings with
 * confidence-based routing to auto-approval or expert review.
 *
 * RELATED FEATURES:
 * ┌─────────────────────────────────────────────────────────────
 * │ Control Import (server/services/controlImportService.ts)
 * │   → Generates initial AI mappings with confidence scores
 * │   → API: POST /api/controls/import/csv
 * ├─────────────────────────────────────────────────────────────
 * │ Expert Review (server/services/expertReviewService.ts)
 * │   → Handles expert review workflow and credential verification
 * │   → API: POST /api/controls/mappings/:id/review
 * ├─────────────────────────────────────────────────────────────
 * │ Framework Versions (server/services/frameworkVersionService.ts)
 * │   → Tracks framework staleness and license status
 * │   → API: GET /api/frameworks/versions
 * ├─────────────────────────────────────────────────────────────
 * │ Evidence Management (server/services/evidenceManagementService.ts)
 * │   → Link evidence to validated controls
 * │   → API: POST /api/evidence/link
 * ├─────────────────────────────────────────────────────────────
 * │ Audit Readiness (server/services/auditReadinessService.ts)
 * │   → Export validated controls for auditors
 * │   → API: GET /api/audit-readiness/controls
 * └─────────────────────────────────────────────────────────────
 *
 * DATABASE TABLES:
 * - control_mappings - AI-generated mappings with confidence scores
 * - control_mapping_reviews - Expert review decisions
 * - control_mapping_audit_log - Complete audit trail
 * - mapping_validation_config - Org-specific validation thresholds
 * - framework_versions - Framework version tracking
 * - expert_credentials - Reviewer qualifications
 *
 * AWS SERVICES USED:
 * - AWS Bedrock - AI-powered control mapping (Claude 3.5 Sonnet)
 *
 * API ENDPOINTS:
 * - GET /api/controls/mappings/pending - Mappings awaiting review
 * - GET /api/controls/mappings/:id - Mapping with audit trail
 * - GET /api/controls/mappings/statistics - Validation statistics
 * - POST /api/controls/mappings/:id/review - Submit expert review
 *
 * See also: CONTROL_MAPPING_VALIDATION.md, FEATURE_INDEX.md
 */

import { db } from "../db";
import { controlMappings, controlMappingReviews } from "@shared/schema";
// ... rest of implementation
```

---

### Comment Format for Routes

Use this format at the top of route files:

```typescript
/**
 * [FEATURE] API ROUTES
 *
 * ENDPOINTS:
 * - METHOD /path - Description
 *
 * RELATED SERVICES:
 * - service name (file path) - Purpose
 *
 * RELATED ROUTES:
 * - /api/other-feature/* - How they relate
 *
 * See also: FEATURE_INDEX.md
 */
```

---

### Inline Cross-References

Add inline comments for cross-feature integration points:

```typescript
// Link evidence to validated control
// Related: Evidence Management (server/services/evidenceManagementService.ts)
// API: POST /api/evidence/link
await evidenceService.linkToControl(controlId, evidenceId);

// Check framework staleness before mapping
// Related: Framework Versions (server/services/frameworkVersionService.ts)
// API: GET /api/frameworks/:code/versions
const frameworkStatus = await frameworkVersionService.checkStaleness(frameworkCode);

// Send DSAR confirmation email
// Related: AWS SES (server/awsSESService.ts)
// Method: sendDSARConfirmation()
await awsSESService.sendDSARConfirmation(email, confirmationLink);
```

---

## Feature Discovery Helpers

### Quick Feature Lookup

```bash
# Find all features related to "evidence"
grep -r "evidence" FEATURE_INDEX.md

# Find all AWS services
grep "AWS" FEATURE_INDEX.md

# Find API endpoints for a feature
grep "/api/controls" FEATURE_INDEX.md
```

---

### Navigate by Use Case

**Use Case: "I need to prepare for a SOC2 audit"**

1. Start: [Control Mapping](#1-control-mapping--validation-system)
2. Map controls to SOC2 framework
3. Navigate to: [Evidence Management](#8-evidence-management-system)
4. Collect control evidence
5. Navigate to: [Audit Readiness](#3-audit-readiness--evidence-collection)
6. Package evidence for auditors

**Use Case: "I received a DSAR request"**

1. Start: [DSAR System](#5-dsar-data-subject-access-request-system)
2. Submit request via public portal
3. Navigate to: [Data Discovery](#data-discovery--inventory)
4. Locate subject data with AWS Macie
5. Navigate to: [Redaction System](#redaction-system)
6. Apply redaction rules
7. Export and send to requestor

**Use Case: "We had a data breach"**

1. Start: [Breach Management](#6-breach-management-system)
2. Create breach incident
3. Navigate to: [Evidence Management](#8-evidence-management-system)
4. Collect breach evidence
5. Navigate to: [Risk Register](#9-privacy-risk-assessment--risk-register)
6. Document as risk entry
7. Navigate to: [Regulatory Engagement](#regulatory-engagement)
8. Track authority communications

---

## Cross-Platform Integration

### Frontend → Backend Deep Links

**Pattern**: Component links directly to backend API endpoints

```typescript
// frontend/src/components/ControlMappingDashboard.tsx
/**
 * BACKEND INTEGRATION:
 * - GET /api/controls/mappings/pending
 * - GET /api/controls/mappings/statistics
 * - Related Service: controlValidationService.ts
 * - Related Feature: Control Mapping & Validation System
 * - See: FEATURE_INDEX.md#control-mapping--validation-system
 */
```

---

### Database → Service Deep Links

**Pattern**: Schema comments reference services that use the table

```typescript
// shared/schema.ts
export const controlMappings = pgTable("control_mappings", {
  // ... columns
});

/**
 * USED BY:
 * - Control Validation Service (server/services/controlValidationService.ts)
 * - Control Import Service (server/services/controlImportService.ts)
 * - Expert Review Service (server/services/expertReviewService.ts)
 * - Audit Readiness Service (server/services/auditReadinessService.ts)
 *
 * RELATED TABLES:
 * - control_mapping_reviews (expert reviews)
 * - control_mapping_audit_log (audit trail)
 * - framework_versions (framework tracking)
 * - expert_credentials (reviewer qualifications)
 *
 * See: FEATURE_INDEX.md#control-mapping--validation-system
 */
```

---

## Best Practices

### 1. Always Reference Related Features

When writing a new feature, always add a "RELATED FEATURES" comment block linking to:

- Upstream features (what feeds into this feature)
- Downstream features (what this feature feeds into)
- Parallel features (features at the same level)

### 2. Document API Cross-References

When calling another service's API, add a comment with:

- API endpoint
- Service file path
- Purpose of the call

### 3. Update Feature Index

When adding a new feature:

1. Add entry to FEATURE_INDEX.md
2. Link to related features
3. Document API endpoints
4. Update interconnection diagrams

### 4. Use Consistent Naming

- File paths: Always use relative paths from project root
- API endpoints: Always include method (GET, POST, etc.)
- Services: Use full service name (not abbreviated)

### 5. Keep Documentation Updated

- Update FEATURE_INDEX.md when adding features
- Update DEEP_LINKING_GUIDE.md when adding integration patterns
- Update inline comments when modifying integrations

---

## Testing Deep Links

### Verify Service Dependencies

```typescript
// Test that all referenced services exist
import { controlValidationService } from "./services/controlValidationService";
import { expertReviewService } from "./services/expertReviewService";
// ... etc

// Verify imports don't throw errors
```

### Verify API Endpoints

```bash
# Test that all referenced endpoints exist
curl https://api.halogate.io/api/controls/mappings/pending
curl https://api.halogate.io/api/frameworks/versions
# ... etc
```

### Verify Database Linkages

```sql
-- Test foreign key relationships
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY';
```

---

## Quick Reference Card

```
┌───────────────────────────────────────────────────────┐
│ DEEP LINKING QUICK REFERENCE                         │
├───────────────────────────────────────────────────────┤
│ Feature Index:       FEATURE_INDEX.md                 │
│ Deep Linking Guide:  DEEP_LINKING_GUIDE.md           │
│ API Routes:          server/routes.ts                 │
│ AWS Services:        server/aws/index.ts              │
│ Database Schema:     shared/schema.ts                 │
├───────────────────────────────────────────────────────┤
│ COMMENT FORMATS:                                      │
│ Service:  /** RELATED FEATURES: ... */                │
│ Routes:   /** ENDPOINTS: ... RELATED SERVICES: ... */ │
│ Inline:   // Related: [Feature] (path) - API: ...    │
├───────────────────────────────────────────────────────┤
│ NAVIGATION PATTERN:                                   │
│ 1. Find feature in FEATURE_INDEX.md                  │
│ 2. Check "Related Features" section                  │
│ 3. Navigate to file path                              │
│ 4. Read service header comments                      │
│ 5. Check API endpoints                                │
└───────────────────────────────────────────────────────┘
```

---

**Last Updated**: 2026-01-24
**Maintained By**: Halogate Engineering Team
