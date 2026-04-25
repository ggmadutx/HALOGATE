# Audit Evidence Management Skill

## When to Use

Activate when building, extending, or reviewing audit evidence collection, storage, verification, and presentation features. Use for evidence library, audit workspace, certification readiness, and any feature that collects proof of compliance.

## Project Context

- **Storage**: AWS S3 for file storage, PostgreSQL for metadata
- **File scanning**: ClamAV integrated (startup script: `scripts/start-with-clamav.sh`)
- **Blockchain**: Bitcoin OP_RETURN anchoring for evidence integrity (daily batched)
- **Existing pages**: Evidence Library, Evidence Snapshots, Auditor Workspace, Certification Hub
- **Route files**: `server/routes/` — audit-related routes

## Evidence Lifecycle

```
Collection → Validation → Storage → Linking → Review → Verification → Archival
```

### 1. Collection

| Method             | Description                             | Automation Level |
| ------------------ | --------------------------------------- | ---------------- |
| Manual upload      | User uploads file with metadata         | Manual           |
| Screenshot capture | Browser extension captures config state | Semi-automated   |
| API pull           | Automated fetch from integrated systems | Automated        |
| Log export         | System log extraction for audit period  | Automated        |
| Policy versioning  | Automatic snapshot on policy approval   | Automated        |
| Training records   | Completion certificates from LMS        | Automated        |
| Scan results       | Vulnerability/pen test report import    | Semi-automated   |

### 2. Validation

```typescript
interface EvidenceValidation {
  fileIntegrity: boolean; // Hash matches, file not corrupted
  malwareScan: boolean; // ClamAV scan passed
  formatAccepted: boolean; // File type is allowed
  sizeWithinLimit: boolean; // Under max file size
  metadataComplete: boolean; // Required fields populated
  dateRelevant: boolean; // Evidence date within audit period
  controlLinked: boolean; // Linked to at least one control
}
```

### 3. Storage Model

```typescript
interface EvidenceRecord {
  id: string;
  orgId: string;

  // File info
  fileName: string;
  fileType: string;
  fileSize: number;
  s3Key: string;
  sha256Hash: string;

  // Metadata
  title: string;
  description: string;
  evidenceType:
    | "policy"
    | "configuration"
    | "log"
    | "training"
    | "test_result"
    | "attestation"
    | "review_record"
    | "screenshot"
    | "report";

  // Linking
  controlIds: string[]; // Controls this evidence supports
  frameworkIds: string[]; // Frameworks this evidence applies to
  auditId?: string; // If collected for specific audit
  findingId?: string; // If remediation evidence for a finding

  // Dates
  evidenceDate: Date; // When the evidence was generated/captured
  uploadedAt: Date;
  uploadedBy: string;
  reviewedAt?: Date;
  reviewedBy?: string;
  expiresAt?: Date; // When evidence becomes stale

  // Status
  status: "pending_review" | "approved" | "rejected" | "expired" | "superseded";
  reviewNotes?: string;

  // Integrity
  bitcoinTxId?: string; // Bitcoin anchoring transaction
  anchoredAt?: Date;
  integrityVerified: boolean;
}
```

### 4. Control-Evidence Mapping

```
Control → requires → Evidence Types[]
Evidence → satisfies → Control[]
Audit → requests → Evidence[] per Control[]

Completeness = controls_with_approved_evidence / total_controls_in_scope
```

### 5. Review Workflow

```
Upload → Pending Review → [Reviewer assigned] → Approved | Rejected
                                                    ↓          ↓
                                              Linked to      Feedback
                                              control        to uploader
                                                    ↓
                                              Available for
                                              audit package
```

## Evidence Quality Standards

### Minimum Requirements Per Type

| Type          | Must Include                                | Freshness           | Reviewer      |
| ------------- | ------------------------------------------- | ------------------- | ------------- |
| Policy        | Version, approval signature, effective date | Current version     | Policy owner  |
| Configuration | System name, setting values, timestamp      | Within audit period | IT admin      |
| Log           | Date range, system source, unaltered        | Within audit period | Security team |
| Training      | Attendee list, completion date, topic       | Within 12 months    | HR/Training   |
| Test Result   | Scope, methodology, findings, date          | Within 12 months    | Assessor      |
| Attestation   | Signee, date, scope statement               | Within 12 months    | Management    |
| Screenshot    | System visible, date visible, unedited      | Within audit period | Control owner |

### Staleness Rules

```typescript
const EVIDENCE_FRESHNESS: Record<string, number> = {
  policy: 365, // 1 year — or until next version
  configuration: 90, // 3 months
  log: 90, // 3 months — matches audit period
  training: 365, // 1 year
  test_result: 365, // 1 year
  attestation: 365, // 1 year
  screenshot: 90, // 3 months
  review_record: 365, // 1 year — matches review cycle
};

function isStale(evidence: EvidenceRecord): boolean {
  const maxAge = EVIDENCE_FRESHNESS[evidence.evidenceType] || 365;
  const age = differenceInDays(new Date(), evidence.evidenceDate);
  return age > maxAge;
}
```

## Audit Package Generation

### Structure

```
Audit Package: {Organization} - {Framework} - {Period}
├── Executive Summary
│   ├── Scope and objectives
│   ├── Compliance score summary
│   └── Key findings overview
├── Control Matrix
│   ├── Control ID, title, status
│   ├── Evidence references per control
│   └── Gap identification
├── Evidence Index
│   ├── Evidence ID, title, type, date
│   ├── Associated controls
│   └── Review status and reviewer
├── Evidence Files/
│   ├── {control_id}/
│   │   ├── evidence_file_1.pdf
│   │   └── evidence_file_2.png
│   └── ...
├── Integrity Manifest
│   ├── SHA-256 hashes per file
│   ├── Bitcoin anchoring references
│   └── Chain of custody log
└── Appendices
    ├── Methodology
    ├── Team credentials
    └── Glossary
```

### PDF Generation

```typescript
async function generateAuditPackage(auditId: string, orgId: string): Promise<Buffer> {
  // 1. Fetch audit metadata
  // 2. Fetch all linked controls with evidence
  // 3. Generate control matrix table
  // 4. Generate evidence index
  // 5. Calculate completeness and scores
  // 6. Compile PDF with table of contents
  // 7. Attach integrity manifest with hashes
  // 8. Return encrypted PDF buffer
}
```

## Bitcoin Anchoring for Evidence Integrity

### Process

```
1. Collect evidence hashes from past 24 hours
2. Build Merkle tree of all hashes
3. Embed Merkle root in Bitcoin OP_RETURN transaction
4. Store txId against each evidence record
5. Verification: rebuild Merkle tree → compare root → check Bitcoin tx
```

### Verification

```typescript
interface IntegrityProof {
  evidenceHash: string; // SHA-256 of the evidence file
  merkleRoot: string; // Root of the daily Merkle tree
  merklePath: string[]; // Path from evidence hash to root
  bitcoinTxId: string; // Bitcoin transaction containing the root
  blockHeight: number; // Bitcoin block number
  blockTimestamp: Date; // When it was anchored
  verified: boolean; // Verification result
}
```

## Implementation Rules

1. Every evidence file must be hashed (SHA-256) on upload — hash stored in DB, file in S3
2. Evidence must be linked to at least one control before it can be approved
3. Expired/stale evidence must be flagged automatically — not silently ignored
4. Audit packages must include an integrity manifest that is independently verifiable
5. File downloads must be logged (who, when, which evidence, purpose)
6. Bulk operations (export, delete) require additional confirmation
7. Evidence metadata is never deleted — files may be archived but records persist
8. Cross-framework evidence should be linked once, not duplicated
9. Review assignments should auto-route based on control ownership
10. Evidence collection reminders should fire at 30/15/7/1 days before audit
