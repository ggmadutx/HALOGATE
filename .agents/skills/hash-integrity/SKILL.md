---
name: hash-integrity
description: Cryptographic hashing for data integrity verification — hash chains, evidence fingerprinting, tamper detection, and integrity verification workflows. Use when the user asks about data integrity, hash verification, tamper detection, evidence chain of custody, file fingerprinting, integrity monitoring, or when building/extending integrity verification features. Also use for daily data integrity jobs and hash-based audit trails.
---

# Hash Integrity & Tamper Detection Skill

## Purpose

Implement and manage cryptographic hash-based integrity verification across the platform — evidence fingerprinting, hash chains for audit trails, tamper detection for stored data, and continuous integrity monitoring. This is the foundation that makes Bitcoin anchoring meaningful.

## When to Use

- Building or extending data integrity verification features
- Implementing hash chains for audit trail tamper detection
- Creating evidence fingerprinting on upload/creation
- Running or debugging daily integrity verification jobs
- Building tamper-evident logging systems
- Investigating suspected data tampering

## Halogate Integrity Architecture

### Core Components

- **Daily integrity jobs**: `server/cron/bitcoinAnchoringJobs.ts` (verification portion)
- **Evidence hashing**: Computed on evidence creation/upload
- **Audit log integrity**: Hash chain linking log entries
- **Document version control**: `server/document-version-control.ts`

## Hashing Standards

| Purpose                 | Algorithm      | Output            | Standard   |
| ----------------------- | -------------- | ----------------- | ---------- |
| Evidence fingerprinting | SHA-256        | 32 bytes (64 hex) | FIPS 180-4 |
| Audit log chain         | SHA-256        | 32 bytes          | FIPS 180-4 |
| File integrity          | SHA-256        | 32 bytes          | FIPS 180-4 |
| Fast deduplication      | SHA-3-256      | 32 bytes          | FIPS 202   |
| Password storage        | Argon2id       | Variable          | RFC 9106   |
| HMAC (API auth)         | HMAC-SHA-256   | 32 bytes          | FIPS 198-1 |
| PII masking             | SHA-256 + salt | 32 bytes          | Internal   |

**Rule**: Never use MD5 or SHA-1 for any integrity purpose. Both are broken.

## Evidence Fingerprinting

### On Creation/Upload

```
1. Accept evidence (file, text, config dump, screenshot)
2. Normalize: strip metadata that changes between reads
   - PDF: hash content stream, not wrapper metadata
   - Images: hash pixel data, not EXIF
   - Text: normalize line endings, trim trailing whitespace
3. Compute: SHA-256(normalized_content)
4. Store: hash, algorithm, timestamp, creator_id alongside evidence
5. Return: fingerprint receipt to user
```

### Verification

```
1. Retrieve evidence from storage
2. Re-normalize using same rules
3. Re-compute SHA-256(normalized_content)
4. Compare: stored_hash == computed_hash
5. If mismatch: TAMPER DETECTED → alert, quarantine, investigate
6. If match: integrity verified → log verification event
```

## Hash Chain (Audit Trail)

### Structure

```
Entry 0: H0 = SHA-256(data_0 || "genesis")
Entry 1: H1 = SHA-256(data_1 || H0)
Entry 2: H2 = SHA-256(data_2 || H1)
Entry N: HN = SHA-256(data_N || H(N-1))

Each entry's hash depends on all previous entries.
Modifying any entry breaks the chain from that point forward.
```

### Chain Verification

```
1. Start at entry 0 (genesis)
2. For each entry i:
   a. Compute expected_hash = SHA-256(data_i || previous_hash)
   b. Compare expected_hash == stored_hash_i
   c. If mismatch: chain broken at entry i → TAMPER DETECTED
3. If all match: chain integrity verified
4. Optionally: verify latest hash matches Bitcoin-anchored hash
```

### What Gets Chained

| Event Type      | Data Included in Hash                                                       |
| --------------- | --------------------------------------------------------------------------- |
| Data mutation   | table, record_id, field, old_value_hash, new_value_hash, user_id, timestamp |
| Auth event      | user_id, event_type, ip, user_agent, timestamp                              |
| Admin action    | admin_id, action, target, parameters_hash, timestamp                        |
| Config change   | setting_key, old_value_hash, new_value_hash, changed_by, timestamp          |
| Evidence upload | evidence_id, file_hash, uploader_id, control_id, timestamp                  |

## Daily Integrity Verification Job

### What It Checks

```
Schedule: Daily at 02:00 UTC

1. Evidence Integrity
   - Sample N% of evidence items (or all if < threshold)
   - Re-hash each, compare to stored hash
   - Report: X verified, Y failed, Z skipped

2. Audit Log Chain Integrity
   - Walk the hash chain from last verified point
   - Verify each link
   - Report: chain length, break points (if any)

3. Anchoring Certificate Integrity
   - Verify each certificate's Merkle proof
   - Confirm against Bitcoin transaction (if available)
   - Report: X verified, Y unanchored, Z failed

4. Document Version Integrity
   - Verify version hash chain for each document
   - Check that no versions were inserted or removed
   - Report: X documents verified, Y issues
```

### Alert Thresholds

| Finding                       | Severity | Action                                                      |
| ----------------------------- | -------- | ----------------------------------------------------------- |
| Single evidence hash mismatch | Critical | Quarantine evidence, alert DPO, investigate                 |
| Audit log chain break         | Critical | Alert CISO, freeze affected period, forensic review         |
| Multiple mismatches (>3)      | Critical | System-wide integrity audit, potential breach investigation |
| Anchoring certificate invalid | High     | Re-verify against blockchain, investigate                   |
| Job failure (timeout/error)   | High     | Retry, alert ops team                                       |

## Tamper Detection Response

```
TAMPER DETECTED:
1. Quarantine affected records (mark as unverified)
2. Alert: DPO + CISO + audit lead
3. Preserve: snapshot of current state (for forensics)
4. Investigate: compare against last known-good backup
5. Determine: scope of tampering (single record vs. systematic)
6. Assess: does this constitute a data breach? (→ incident-triage skill)
7. Remediate: restore from verified backup if available
8. Document: incident report with full chain of evidence
9. Report: if breach, follow notification procedures
```

## Integrity Proof for Auditors

```json
{
  "integrityReport": {
    "auditPeriod": "2025-01-01 to 2025-12-31",
    "evidenceItemsVerified": 4521,
    "evidenceItemsPassed": 4521,
    "evidenceItemsFailed": 0,
    "auditLogEntriesVerified": 128934,
    "auditLogChainIntact": true,
    "anchoringCertificatesVerified": 12,
    "bitcoinAnchorsConfirmed": 12,
    "lastVerificationTimestamp": "2026-01-01T02:45:00Z",
    "verificationMethod": "SHA-256 re-computation + Merkle proof + Bitcoin OP_RETURN",
    "verifierSignature": "ECDSA-P256 signature of this report"
  }
}
```

## Integration Points

- **Bitcoin Anchoring**: Integrity hashes feed into Merkle trees for anchoring
- **Evidence Library**: Auto-hash on upload, verify on access
- **Audit Log**: Hash chain links every log entry
- **Document Version Control**: Hash chain per document
- **Incident Management**: Tamper detection triggers incident workflow
- **Compliance Calendar**: Schedule periodic integrity verification runs
- **Executive Dashboard**: Integrity status indicator

## Halogate-Specific Notes

- All hashing uses Node.js `crypto` module (FIPS-validated on AWS)
- Evidence hashes stored in evidence records alongside metadata
- Hash chain state persisted in database per org (`orgProfileId` scoped)
- Daily verification job registered with unified job scheduler
- PII masking uses salted SHA-256 (salt from org-specific key)
- Never store plaintext PII in audit logs — hash or mask first
