# Data Retention & Crypto-Shredding Execution SOP

**Document ID:** DSR-SOP-002
**Version:** 1.0
**Last Updated:** 2026-01-07
**Owner:** DevOps Lead & Data Protection Officer
**Compliance Framework:** NIST SP 800-88, GDPR Art. 17, CCPA §1798.105

## Purpose

This Standard Operating Procedure defines the technical and operational steps for irreversibly destroying personal data through cryptographic erasure ("crypto-shredding"), including manual override procedures when automation fails.

## What is Crypto-Shredding?

**Crypto-Shredding** is a NIST-approved data destruction method where data is encrypted with unique per-user keys, and the keys are destroyed rather than the data itself. This renders the encrypted data mathematically unrecoverable.

### Why Crypto-Shredding for Blockchain?

Traditional deletion methods don't work in blockchain environments because:

- ❌ Data on public blockchains is immutable and cannot be "deleted"
- ❌ Distributed backups and archived nodes retain historical data
- ❌ Regulatory requirements (AML/KYC) require certain data retention

**Solution:** Store only hashed/encrypted references on-chain, encrypt PII off-chain with per-user keys, and destroy keys upon deletion request.

---

## Architecture Overview

### Data Storage Tiers (Reference: Policy 02)

```
┌─────────────────────────────────────────────────────────────┐
│ Tier 1: Public Blockchain (Immutable)                      │
│ - Keccak-256 hashes only                                    │
│ - Wallet addresses (pseudonymous)                           │
│ - No PII strings                                            │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Tier 2: Application Database (Pseudonymized)               │
│ - Internal UUIDs                                            │
│ - Salted hashes                                             │
│ - Encrypted references to Tier 3                            │
│ - Encrypted with Master Key (rotates quarterly)            │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ Tier 3: PII Vault (Sensitive PII)                          │
│ - Name, DOB, Address, SSN, ID scans                        │
│ - Encrypted with per-user keys (User_Encryption_Key_[UUID])│
│ - Keys stored in AWS KMS / CloudHSM (FIPS 140-2 Level 3)  │
│ - Separate VPC with Zero-Trust ingress                     │
└─────────────────────────────────────────────────────────────┘
```

---

## Standard Crypto-Shredding Workflow (Automated)

### Prerequisites

- ✅ DSAR Deletion request validated (see DSR-SOP-001, Tier 3 verification)
- ✅ 7-day grace period completed
- ✅ DPO approval obtained
- ✅ User UUID identified

### Automated Process Flow

**Step 1: Trigger Event**

```javascript
// Automated trigger from Privacy Ticket System
POST /api/internal/crypto-shred
{
  "dsarId": "DSAR-2026-0107-0001",
  "userUuid": "550e8400-e29b-41d4-a716-446655440000",
  "initiatedBy": "privacy-lead@company.com",
  "dpoApproval": "DPO-2026-0107-001"
}
```

**Step 2: Vault Quarantine**

```sql
-- Move user to quarantine state
UPDATE pii_vault_users
SET status = 'QUARANTINED',
    quarantine_timestamp = NOW(),
    quarantine_reason = 'DSAR_DELETION_REQUEST',
    dsar_reference = 'DSAR-2026-0107-0001'
WHERE user_uuid = '550e8400-e29b-41d4-a716-446655440000';

-- Log quarantine action
INSERT INTO audit_log (action, user_uuid, actor, timestamp)
VALUES ('QUARANTINE_FOR_SHREDDING', '550e8400-e29b-41d4-a716-446655440000',
        'privacy-lead@company.com', NOW());
```

**Step 3: Key Deletion (The Shred)**

```javascript
// AWS KMS API call to schedule key deletion
const AWS = require("aws-sdk");
const kms = new AWS.KMS({ region: "us-east-1" });

async function scheduleKeyDeletion(userUuid) {
  const keyAlias = `alias/user-encryption-key-${userUuid}`;

  try {
    // Get key ID from alias
    const keyInfo = await kms.describeKey({ KeyId: keyAlias }).promise();
    const keyId = keyInfo.KeyMetadata.KeyId;

    // Schedule deletion (minimum 7 days for AWS KMS, we use 7)
    const response = await kms
      .scheduleKeyDeletion({
        KeyId: keyId,
        PendingWindowInDays: 7, // Minimum allowed by AWS
      })
      .promise();

    console.log(`Key scheduled for deletion: ${keyId}`);
    console.log(`Deletion date: ${response.DeletionDate}`);

    return {
      success: true,
      keyId: keyId,
      deletionDate: response.DeletionDate,
    };
  } catch (error) {
    console.error(`Key deletion failed: ${error.message}`);
    throw error;
  }
}
```

**Step 4: Verification**

```javascript
// Attempt to decrypt user data (should fail)
async function verifyShredding(userUuid) {
  try {
    const encryptedData = await db.query(
      "SELECT encrypted_name FROM pii_vault WHERE user_uuid = $1",
      [userUuid],
    );

    // Attempt to decrypt
    const decrypted = await kms
      .decrypt({
        CiphertextBlob: Buffer.from(encryptedData.encrypted_name, "base64"),
        KeyId: `alias/user-encryption-key-${userUuid}`,
      })
      .promise();

    // If we reach here, shredding FAILED
    return {
      success: false,
      error: "Data still decryptable - key deletion failed",
    };
  } catch (error) {
    if (
      error.code === "InvalidKeyId" ||
      error.code === "KMSInvalidStateException" ||
      error.message.includes("pending deletion")
    ) {
      // Expected error - key is deleted/scheduled for deletion
      return {
        success: true,
        message: "Data successfully shredded - key unavailable",
      };
    }
    throw error;
  }
}
```

**Step 5: Certificate Generation**

```javascript
// Generate Certificate of Destruction
const certificate = {
  certificateId: `COD-${Date.now()}`,
  dsarReference: "DSAR-2026-0107-0001",
  userUuid: userUuid, // Redacted in sent version
  dateOfRequest: "2026-01-01",
  dateOfDestruction: new Date().toISOString(),
  method: "NIST-SP-800-88-Cryptographic-Erasure",
  verificationStatus: "VERIFIED",
  keyDeletionDate: response.DeletionDate,
  authorizedBy: "DPO-Office",
  attestation: "Data rendered mathematically unrecoverable",
};

// Send to user
await emailService.send({
  to: userOriginalEmail, // Stored separately before deletion
  subject: "Certificate of Data Destruction",
  template: "certificate-of-destruction",
  data: certificate,
});
```

---

## Manual Override Procedures (When Automation Fails)

### Scenario 1: Key Deletion API Failure

**Symptoms:**

- AWS KMS returns 5xx error
- Timeout during key deletion call
- Key status shows "Enabled" after deletion attempt

**Manual Override Steps:**

1. **Verify API Credentials**

```bash
# SSH into ops bastion host
ssh ops-bastion.company.internal

# Test KMS access
aws kms list-keys --region us-east-1

# Check key status
aws kms describe-key --key-id alias/user-encryption-key-[UUID] --region us-east-1
```

2. **Manual Key Deletion via AWS CLI**

```bash
# Get key ID
KEY_ID=$(aws kms describe-key \
  --key-id alias/user-encryption-key-550e8400-e29b-41d4-a716-446655440000 \
  --query 'KeyMetadata.KeyId' \
  --output text)

# Schedule deletion (7 day minimum)
aws kms schedule-key-deletion \
  --key-id $KEY_ID \
  --pending-window-in-days 7 \
  --region us-east-1

# Verify deletion scheduled
aws kms describe-key --key-id $KEY_ID --region us-east-1 | grep KeyState
# Should return: "KeyState": "PendingDeletion"
```

3. **Update Database Status**

```sql
UPDATE pii_vault_users
SET status = 'SHREDDED',
    shred_method = 'MANUAL_KMS_CLI',
    key_deletion_date = NOW() + INTERVAL '7 days',
    shredded_by = 'ops-engineer@company.com',
    shredded_timestamp = NOW()
WHERE user_uuid = '550e8400-e29b-41d4-a716-446655440000';
```

4. **Document in Audit Log**

```sql
INSERT INTO audit_log (
  action, user_uuid, actor, method, notes, timestamp
) VALUES (
  'MANUAL_KEY_DELETION',
  '550e8400-e29b-41d4-a716-446655440000',
  'ops-engineer@company.com',
  'AWS_CLI_OVERRIDE',
  'Automated API failed with timeout - manual CLI deletion successful',
  NOW()
);
```

---

### Scenario 2: Database Connection Failure During Shredding

**Symptoms:**

- Key deleted successfully
- Database quarantine status not updated
- User data still marked as "ACTIVE"

**Manual Override Steps:**

1. **Verify Key Status**

```bash
# Confirm key is actually deleted
aws kms describe-key --key-id alias/user-encryption-key-[UUID] 2>&1 | grep "NotFoundException"
# If key not found, deletion was successful
```

2. **Manual Database Update**

```sql
-- Connect to primary database
\c production_db

-- Begin transaction for safety
BEGIN;

-- Update vault status
UPDATE pii_vault_users
SET status = 'SHREDDED',
    shred_method = 'MANUAL_DB_UPDATE',
    key_deletion_confirmed = TRUE,
    shredded_timestamp = NOW()
WHERE user_uuid = '550e8400-e29b-41d4-a716-446655440000';

-- Verify update
SELECT user_uuid, status, shredded_timestamp
FROM pii_vault_users
WHERE user_uuid = '550e8400-e29b-41d4-a716-446655440000';

-- If correct, commit
COMMIT;
```

3. **Trigger Certificate Generation Manually**

```bash
# Run certificate generation script
npm run generate-certificate -- \
  --dsar-id "DSAR-2026-0107-0001" \
  --user-uuid "550e8400-e29b-41d4-a716-446655440000" \
  --method "MANUAL_OVERRIDE" \
  --email "user@example.com"
```

---

### Scenario 3: Multi-Region Key Deletion Failure

**Symptoms:**

- Primary region key deleted
- Replica keys in secondary regions still active
- Data still accessible from backup regions

**Manual Override Steps:**

1. **Identify All Regional Keys**

```bash
# List all keys across regions
for region in us-east-1 eu-west-1 ap-southeast-1; do
  echo "=== Region: $region ==="
  aws kms list-keys --region $region | \
    grep "user-encryption-key-550e8400-e29b-41d4-a716-446655440000"
done
```

2. **Delete Keys in All Regions**

```bash
#!/bin/bash
USER_UUID="550e8400-e29b-41d4-a716-446655440000"
REGIONS=("us-east-1" "eu-west-1" "ap-southeast-1" "ap-northeast-1")

for region in "${REGIONS[@]}"; do
  echo "Processing region: $region"

  KEY_ID=$(aws kms describe-key \
    --key-id "alias/user-encryption-key-$USER_UUID" \
    --region $region \
    --query 'KeyMetadata.KeyId' \
    --output text 2>/dev/null)

  if [ -n "$KEY_ID" ]; then
    aws kms schedule-key-deletion \
      --key-id $KEY_ID \
      --pending-window-in-days 7 \
      --region $region
    echo "✓ Key deleted in $region: $KEY_ID"
  else
    echo "⊗ No key found in $region"
  fi
done
```

3. **Verify All Deletions**

```bash
# Verification script
for region in "${REGIONS[@]}"; do
  KEY_STATE=$(aws kms describe-key \
    --key-id "alias/user-encryption-key-$USER_UUID" \
    --region $region \
    --query 'KeyMetadata.KeyState' \
    --output text 2>&1)

  echo "$region: $KEY_STATE"
done

# Expected output:
# us-east-1: PendingDeletion
# eu-west-1: PendingDeletion
# ap-southeast-1: PendingDeletion
```

---

### Scenario 4: HSM Hardware Failure

**Symptoms:**

- CloudHSM cluster unavailable
- Cannot access KMS keys
- Emergency deletion needed

**Emergency Override Steps:**

⚠️ **WARNING:** This is a nuclear option. Use only with CTO and DPO joint approval.

1. **Document Emergency**

```sql
INSERT INTO emergency_procedures_log (
  procedure_type, user_uuid, justification, approvals, timestamp
) VALUES (
  'HSM_FAILURE_EMERGENCY_SHRED',
  '550e8400-e29b-41d4-a716-446655440000',
  'CloudHSM cluster unavailable - cannot access encryption keys',
  ARRAY['DPO: Jane Smith', 'CTO: John Doe'],
  NOW()
);
```

2. **Database-Level Destruction**

```sql
-- IRREVERSIBLE - Direct data deletion
BEGIN;

-- Delete PII vault entries
DELETE FROM pii_vault WHERE user_uuid = '550e8400-e29b-41d4-a716-446655440000';

-- Delete pseudonymous identifiers in Tier 2
DELETE FROM user_profiles WHERE user_uuid = '550e8400-e29b-41d4-a716-446655440000';

-- Anonymize transaction logs (cannot delete due to AML requirements)
UPDATE transaction_logs
SET user_uuid = '00000000-0000-0000-0000-000000000000', -- Anonymized UUID
    user_email = NULL,
    user_name = NULL,
    anonymized_reason = 'EMERGENCY_DSAR_DELETION',
    anonymized_date = NOW()
WHERE user_uuid = '550e8400-e29b-41d4-a716-446655440000';

COMMIT;
```

3. **Incident Report**

```markdown
# EMERGENCY DATA DESTRUCTION INCIDENT REPORT

**Date:** 2026-01-07 15:30 UTC
**Incident ID:** INC-2026-001
**Type:** HSM Failure - Emergency DSAR Fulfillment

## Situation

CloudHSM cluster in us-east-1 became unavailable during crypto-shredding
operation for DSAR-2026-0107-0001. Standard key deletion procedure could
not be completed.

## Action Taken

After joint approval from DPO (J. Smith) and CTO (J. Doe), executed
emergency database-level deletion as alternative to crypto-shredding.

## Regulatory Compliance

GDPR Art. 17 requires data erasure within 30 days. Direct database
deletion achieves same outcome as crypto-shredding.

## Post-Incident Actions

- [ ] File incident with AWS support
- [ ] Review HSM redundancy architecture
- [ ] Update disaster recovery procedures
- [ ] Notify user of alternative deletion method used
```

---

## Post-Shredding Verification Checklist

After any shredding operation (automated or manual), complete this checklist:

### Tier 3 (PII Vault)

- [ ] User status = 'SHREDDED' in `pii_vault_users` table
- [ ] Encryption key shows "PendingDeletion" or "NotFound" in all regions
- [ ] Attempt to decrypt user data returns error
- [ ] Last verification timestamp recorded

### Tier 2 (Application Database)

- [ ] User UUID still exists (for transaction history linking)
- [ ] All PII fields nullified (email, name, phone)
- [ ] User status = 'DELETED' in `users` table
- [ ] Login disabled

### Tier 1 (Blockchain)

- [ ] No new transactions possible (account deactivated)
- [ ] Historical hashes remain (immutable, but unlinked to PII)
- [ ] Smart contract state updated (if applicable)

### Sub-Processors

- [ ] KYC vendor deletion request sent via API
- [ ] Email marketing platform deletion confirmed
- [ ] Analytics platform PII removed (retain anonymous UUIDs)
- [ ] Backup systems marked for purge on next cycle

### Documentation

- [ ] Certificate of Destruction generated and sent
- [ ] Audit log entries complete
- [ ] DSAR ticket closed with timestamp
- [ ] DPO sign-off obtained

---

## Retention Exceptions (Cannot Shred)

### Financial Records (AML/KYC Requirements)

**Retention Period:** 5 years from last transaction

**Data Retained:**

- Transaction amounts and dates (anonymized user link)
- Source of funds documentation (encrypted, access restricted to compliance only)
- Suspicious Activity Report (SAR) supporting evidence

**Implementation:**

```sql
-- Create "Legal Freeze" status for financial records
UPDATE transaction_logs
SET user_uuid = '00000000-0000-0000-0000-000000000000', -- Anonymized
    pii_link = 'SEVERED_BY_CRYPTO_SHRED',
    legal_hold = TRUE,
    legal_hold_reason = 'AML_KYC_RETENTION',
    legal_hold_expiry = NOW() + INTERVAL '5 years'
WHERE user_uuid = '550e8400-e29b-41d4-a716-446655440000';
```

### Active Legal Proceedings

**Retention Period:** Until case resolution + 1 year

**Procedure:**

1. DPO receives court order or litigation hold notice
2. Place user data in "LEGAL_HOLD" status
3. Respond to DSAR with explanation per GDPR Art. 17(3)(e)
4. Continue to protect data with same security controls
5. Resume deletion process after hold lifted

---

## Monitoring & Alerting

### Automated Monitoring

```javascript
// Daily cron job to detect stuck shredding operations
SELECT
  user_uuid,
  status,
  quarantine_timestamp,
  EXTRACT(EPOCH FROM (NOW() - quarantine_timestamp))/3600 as hours_in_quarantine
FROM pii_vault_users
WHERE status = 'QUARANTINED'
  AND quarantine_timestamp < NOW() - INTERVAL '24 hours';

// Alert if any results found
if (results.length > 0) {
  sendAlert({
    severity: 'HIGH',
    message: `${results.length} users stuck in quarantine >24h`,
    channel: '#privacy-ops',
    oncall: 'privacy-lead'
  });
}
```

### Key Deletion Monitoring

```bash
# CloudWatch alarm for failed key deletions
aws cloudwatch put-metric-alarm \
  --alarm-name "KMS-Key-Deletion-Failures" \
  --alarm-description "Alert on KMS key deletion API failures" \
  --metric-name "KMSDeleteKeyErrors" \
  --namespace "PrivacyOperations" \
  --statistic "Sum" \
  --period 300 \
  --threshold 1 \
  --comparison-operator "GreaterThanThreshold" \
  --evaluation-periods 1 \
  --alarm-actions "arn:aws:sns:us-east-1:ACCOUNT-ID:privacy-alerts"
```

---

## Training & Access Control

### Required Access

- **DPO:** Full read/write access to privacy systems
- **Privacy Lead:** Execute shredding operations
- **DevOps Engineer:** Manual override procedures (with approval)
- **Legal Counsel:** Read-only access to audit logs

### Training Requirements

- Complete Crypto-Shredding training module (2 hours)
- Shadow 3 shredding operations before independent execution
- Annual recertification quiz (minimum 95% score)
- Practice manual override procedures in staging environment

---

## Document Control

| Version | Date       | Author            | Changes         |
| ------- | ---------- | ----------------- | --------------- |
| 1.0     | 2026-01-07 | DevOps Lead & DPO | Initial release |

**Next Review Date:** 2026-07-07
**Document Classification:** Internal - Highly Confidential
**Related Documents:**

- DSR-SOP-001 (Verification)
- Policy 02 (Data Minimization & Storage)
- Policy 03 (Key Management)

---

## Quick Reference: Manual Override Decision Tree

```
Shredding Failed?
    ↓
Is key deleted but DB not updated?
    YES → Scenario 2 (Manual DB Update)
    NO → Continue
        ↓
    Is KMS API accessible?
        YES → Scenario 1 (Manual Key Deletion via CLI)
        NO → Continue
            ↓
        Are multiple regions affected?
            YES → Scenario 3 (Multi-Region Deletion)
            NO → Continue
                ↓
            Is HSM cluster down?
                YES → Scenario 4 (Emergency Override)
                     ⚠️ Requires CTO+DPO approval
```
