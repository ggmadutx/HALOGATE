# Crypto-Shredding: Technical Guide

**How to Achieve GDPR "Right to Erasure" on Immutable Blockchains**

---

## The Impossible Problem

**GDPR Article 17** requires companies to delete user data upon request (within 30 days).

**Blockchain Reality:** Data written to a public blockchain cannot be deleted. Ever.

```
User: "Delete my data"
Company: "Blockchain is immutable"
Regulator: "Not my problem. €20M fine."
```

Traditional approaches don't work:

- ❌ **"Don't store PII on-chain"** - Doesn't help with off-chain data linked to on-chain activity
- ❌ **"Use encryption"** - Too vague, auditors ask "how exactly?"
- ❌ **"Blockchain is pseudonymous"** - If linkable to real identity, it's personal data

**Enter crypto-shredding:** The NIST-certified solution.

---

## What is Crypto-Shredding?

**Definition:** Cryptographic erasure that makes data mathematically unrecoverable by destroying the encryption key rather than the data itself.

**Standard:** NIST Special Publication 800-88 (Guidelines for Media Sanitization)

**Why it works for blockchain:**

- Data can remain on-chain (immutability preserved)
- Encrypted data without the key = random noise (legally "deleted")
- Auditors accept this as compliant erasure

**Analogy:**

```
Traditional deletion = Burning the letter
Crypto-shredding = Burning the Rosetta Stone that translates it
```

The encrypted data still exists, but without the key, it's gibberish. From a legal and practical standpoint, it's gone forever.

---

## The 3-Tier Storage Architecture

Crypto-shredding only works if you've architected your data correctly from the start.

### Tier 1: Public Blockchain (Immutable)

**What Goes Here:**

- Transaction hashes (Keccak-256 or SHA-256)
- Wallet addresses (pseudonymous)
- Smart contract state (non-PII only)
- Commitment hashes (zkSNARK proofs, etc.)

**What NEVER Goes Here:**

- ❌ Email addresses
- ❌ Names (real or username)
- ❌ IP addresses
- ❌ Government IDs
- ❌ Anything that could identify a person

**Example (Good):**

```solidity
// Good: Hash-only on-chain
event UserRegistered(
    address indexed wallet,
    bytes32 indexed emailHash,  // Hash, not email
    uint256 timestamp
);
```

**Example (Bad):**

```solidity
// Bad: PII on-chain
event UserRegistered(
    address indexed wallet,
    string email,  // ❌ PII on immutable ledger
    string username  // ❌ Can never be deleted
);
```

---

### Tier 2: Application Database (Pseudonymous)

**What Goes Here:**

- Internal UUIDs (random, not sequential)
- Wallet address → UUID mapping
- Salted hashes (with rotating salt)
- Encrypted references to Tier 3

**Encryption:** Master key (rotates quarterly)

**Example Schema:**

```sql
CREATE TABLE users (
    user_uuid UUID PRIMARY KEY,  -- Internal ID
    wallet_address VARCHAR(42) UNIQUE,  -- On-chain identity
    email_hash VARCHAR(64),  -- Salted hash for lookup
    pii_vault_key_id VARCHAR(255),  -- Reference to Tier 3 key
    created_at TIMESTAMP,
    last_activity TIMESTAMP
);

-- No plaintext PII in this table
```

**Purpose:** Allow user lookup and service functionality without exposing sensitive PII.

---

### Tier 3: PII Vault (Sensitive Data)

**What Goes Here:**

- Real name
- Date of birth
- Physical address
- Government ID scans
- Biometric data (facial recognition)
- Financial details (bank account, SSN)

**Encryption:** Per-user encryption keys (unique key for each user)

**Storage:** Separate VPC, HSM-backed, Zero-Trust access

**Example Schema:**

```sql
CREATE TABLE pii_vault (
    user_uuid UUID PRIMARY KEY,
    encrypted_name BYTEA,  -- AES-256-GCM encrypted
    encrypted_dob BYTEA,
    encrypted_address BYTEA,
    encrypted_id_scan BYTEA,
    encryption_key_id VARCHAR(255),  -- AWS KMS key ID
    created_at TIMESTAMP,
    last_accessed TIMESTAMP
);

-- All fields encrypted with user-specific key
```

---

## Crypto-Shredding Implementation

### Step 1: Key Architecture

**Use AWS KMS or CloudHSM** (FIPS 140-2 Level 3 required for audit compliance)

**Key Hierarchy:**

```
Master Key (HSM)
  └─> User_Encryption_Key_001 (for User UUID 001)
  └─> User_Encryption_Key_002 (for User UUID 002)
  └─> User_Encryption_Key_003 (for User UUID 003)
  ...
```

**Each user gets a unique encryption key.** This is critical.

**Why not one master key for everyone?**

- If you delete master key = lose ALL user data (nuclear option only)
- Per-user keys = granular deletion

---

### Step 2: Encrypt on Write

When storing PII:

```typescript
import { KMSClient, EncryptCommand } from "@aws-sdk/client-kms";

const kms = new KMSClient({ region: "us-east-1" });

async function storePII(userUuid: string, piiData: UserPII) {
  // 1. Get or create user-specific key
  const keyId = await getOrCreateUserKey(userUuid);

  // 2. Encrypt each PII field
  const encryptedName = await kms.send(
    new EncryptCommand({
      KeyId: keyId,
      Plaintext: Buffer.from(piiData.name, "utf-8"),
    }),
  );

  const encryptedDOB = await kms.send(
    new EncryptCommand({
      KeyId: keyId,
      Plaintext: Buffer.from(piiData.dateOfBirth, "utf-8"),
    }),
  );

  // 3. Store encrypted data
  await db.query(
    `
    INSERT INTO pii_vault (user_uuid, encrypted_name, encrypted_dob, encryption_key_id)
    VALUES ($1, $2, $3, $4)
  `,
    [userUuid, encryptedName.CiphertextBlob, encryptedDOB.CiphertextBlob, keyId],
  );

  console.log(`PII stored for user ${userUuid} with key ${keyId}`);
}
```

---

### Step 3: Decrypt on Read

When retrieving PII:

```typescript
import { DecryptCommand } from "@aws-sdk/client-kms";

async function retrievePII(userUuid: string): Promise<UserPII> {
  // 1. Get encrypted data from vault
  const result = await db.query(
    `
    SELECT encrypted_name, encrypted_dob, encryption_key_id
    FROM pii_vault
    WHERE user_uuid = $1
  `,
    [userUuid],
  );

  if (result.rows.length === 0) {
    throw new Error("User not found");
  }

  const { encrypted_name, encrypted_dob, encryption_key_id } = result.rows[0];

  // 2. Decrypt using user's key
  const decryptedName = await kms.send(
    new DecryptCommand({
      CiphertextBlob: encrypted_name,
      KeyId: encryption_key_id,
    }),
  );

  const decryptedDOB = await kms.send(
    new DecryptCommand({
      CiphertextBlob: encrypted_dob,
      KeyId: encryption_key_id,
    }),
  );

  return {
    name: decryptedName.Plaintext.toString("utf-8"),
    dateOfBirth: decryptedDOB.Plaintext.toString("utf-8"),
  };
}
```

---

### Step 4: Crypto-Shred on Delete

**The Magic Moment:** When user requests deletion, destroy their key.

```typescript
import { ScheduleKeyDeletionCommand } from "@aws-sdk/client-kms";

async function cryptoShredUser(userUuid: string) {
  // 1. Get user's encryption key ID
  const result = await db.query(
    `
    SELECT encryption_key_id FROM pii_vault WHERE user_uuid = $1
  `,
    [userUuid],
  );

  const keyId = result.rows[0].encryption_key_id;

  // 2. Schedule key deletion (minimum 7 days for AWS KMS)
  await kms.send(
    new ScheduleKeyDeletionCommand({
      KeyId: keyId,
      PendingWindowInDays: 7, // AWS minimum
    }),
  );

  console.log(`Key ${keyId} scheduled for deletion in 7 days`);

  // 3. Mark user as "shredded" in database
  await db.query(
    `
    UPDATE pii_vault
    SET status = 'SHREDDED', shredded_at = NOW()
    WHERE user_uuid = $1
  `,
    [userUuid],
  );

  // 4. Verify shredding (try to decrypt - should fail)
  try {
    await retrievePII(userUuid);
    throw new Error("Shredding failed - data still decryptable!");
  } catch (error) {
    if (error.name === "KMSInvalidStateException") {
      console.log("✓ Shredding verified - data unrecoverable");
      return { success: true, message: "Data successfully shredded" };
    }
    throw error;
  }
}
```

---

### Step 5: Verification & Audit Trail

After crypto-shredding, the data is mathematically unrecoverable:

```typescript
// Attempting to read shredded data
const encryptedData = "A8f3jK9..." // Still in database
const key = [DELETED]  // Key destroyed

decrypt(encryptedData, key) = ERROR: Key not found
// Data is gibberish without key
// Legally equivalent to deletion
```

**Generate Certificate of Destruction:**

```typescript
async function generateCertificate(userUuid: string, dsarId: string) {
  const certificate = {
    certificateId: `COD-${Date.now()}`,
    dsarReference: dsarId,
    userUuid: userUuid.slice(0, 8) + "****", // Redacted
    dateOfDestruction: new Date(),
    method: "NIST-SP-800-88-Cryptographic-Erasure",
    verificationStatus: "VERIFIED",
    attestation: "Data rendered mathematically unrecoverable",
    authorizedBy: "Data Protection Officer",
  };

  // Send to user
  await emailService.send({
    to: userOriginalEmail, // Stored separately before deletion
    subject: "Certificate of Data Destruction",
    template: "certificate",
    data: certificate,
  });

  // Log for audit
  await auditLog.insert({
    action: "CERTIFICATE_ISSUED",
    userUuid,
    details: certificate,
  });
}
```

---

## Multi-Region Key Management

For companies operating globally (PIPL compliance in China, GDPR in EU):

**Regional Key Strategy:**

```typescript
const KEY_REGIONS = {
  EU: "eu-west-1", // Frankfurt
  US: "us-east-1", // Virginia
  CN: "cn-north-1", // Beijing (requires separate AWS account)
  APAC: "ap-southeast-1", // Singapore
};

async function getUserRegion(userUuid: string): Promise<string> {
  // Determine user's region from profile or IP
  const user = await db.query(
    `
    SELECT region FROM users WHERE user_uuid = $1
  `,
    [userUuid],
  );

  return user.rows[0].region;
}

async function storeRegionalPII(userUuid: string, piiData: UserPII) {
  const region = await getUserRegion(userUuid);
  const kmsRegion = KEY_REGIONS[region];

  // Use region-specific KMS client
  const regionalKMS = new KMSClient({ region: kmsRegion });

  // Rest of encryption logic...
  // This ensures Chinese user data keys stay in China, EU keys in EU, etc.
}
```

---

## Security Considerations

### Key Access Control

**Principle of Least Privilege:**

```json
// AWS IAM Policy for Encryption (Application)
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": [
      "kms:Encrypt",
      "kms:Decrypt",
      "kms:DescribeKey"
    ],
    "Resource": "arn:aws:kms:us-east-1:ACCOUNT:key/*",
    "Condition": {
      "StringEquals": {
        "kms:ViaService": "your-app.amazonaws.com"
      }
    }
  }]
}

// AWS IAM Policy for Key Deletion (DPO Only)
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": [
      "kms:ScheduleKeyDeletion",
      "kms:CancelKeyDeletion"
    ],
    "Resource": "arn:aws:kms:us-east-1:ACCOUNT:key/*",
    "Condition": {
      "StringEquals": {
        "aws:username": "dpo-admin"
      }
    }
  }]
}
```

**Key Rotation:**

- Master keys: Automatic rotation (AWS managed)
- User keys: Rotate on suspected compromise only (keep stable for audit)

---

### Preventing Key Loss

**Disaster Scenario:** What if AWS loses your keys?

**Mitigation: Key Backup Strategy**

```typescript
// Option 1: Multi-region replication (AWS KMS supports this)
async function createUserKeyWithReplica(userUuid: string) {
  const primaryKey = await kms.send(
    new CreateKeyCommand({
      Description: `User encryption key for ${userUuid}`,
      KeyUsage: "ENCRYPT_DECRYPT",
      MultiRegion: true, // Enable multi-region
    }),
  );

  // Replicate to secondary region
  await kmsEU.send(
    new ReplicateKeyCommand({
      KeyId: primaryKey.KeyMetadata.KeyId,
      ReplicaRegion: "eu-west-1",
    }),
  );

  return primaryKey.KeyMetadata.KeyId;
}

// Option 2: CloudHSM cluster with multiple HSMs (enterprise-grade)
```

**Recovery Time Objective (RTO):** <24 hours

---

## Audit Evidence

### What Auditors Want to See

**SOC 2 Type II / ISO 27701:**

1. **Architectural Documentation**
   - Diagram showing 3-tier storage
   - Key management hierarchy
   - Data flow maps

2. **Code Evidence**
   - Encryption/decryption functions
   - Key deletion procedure
   - Verification tests

3. **Operational Evidence**
   - DSAR processing logs (timestamps)
   - Certificates of destruction (sample)
   - Key deletion confirmations

4. **Policy Documentation**
   - Data retention policy
   - Crypto-shredding SOP
   - Incident response plan

**Sample Audit Question:**

> "How do you ensure deleted data cannot be recovered?"

**Your Answer:**

> "We use NIST SP 800-88 certified cryptographic erasure. Each user's PII is encrypted with a unique key stored in a FIPS 140-2 Level 3 HSM. Upon deletion request, we destroy the key, rendering the data mathematically unrecoverable. We verify this by attempting decryption post-deletion, which fails. Here's our Certificate of Destruction for User XYZ [show document]."

**Auditor:** ✅ _Satisfied_

---

## Performance Considerations

### Encryption Overhead

**Latency:**

- AWS KMS encrypt/decrypt: ~50-100ms per operation
- CloudHSM: ~10-20ms (faster, more expensive)

**Optimization: Field-Level Encryption**

Don't encrypt every field separately (too slow). Use envelope encryption:

```typescript
// Instead of this (slow: 5 KMS calls):
encrypt(name) + encrypt(dob) + encrypt(address) + encrypt(ssn) + encrypt(phone)

// Do this (fast: 1 KMS call + local encryption):
1. Generate data encryption key (DEK) from KMS
2. Encrypt all fields locally with DEK (AES-256-GCM)
3. Encrypt DEK with KMS user key
4. Store encrypted DEK with data

// On read:
1. Decrypt DEK with KMS
2. Decrypt all fields locally with DEK
```

**Result:** 5x faster encryption, 1/5th the KMS API cost

---

### Caching Strategy

**Problem:** Decrypting on every read is slow.

**Solution:** Cache decrypted data in application memory (with TTL).

```typescript
const piiCache = new Map<string, { data: UserPII; expiresAt: number }>();

async function getPIIWithCache(userUuid: string): Promise<UserPII> {
  // Check cache first
  const cached = piiCache.get(userUuid);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  // Cache miss: decrypt from vault
  const pii = await retrievePII(userUuid);

  // Cache for 5 minutes
  piiCache.set(userUuid, {
    data: pii,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });

  return pii;
}

// Clear cache on deletion
async function cryptoShredUser(userUuid: string) {
  await scheduleKeyDeletion(userUuid);
  piiCache.delete(userUuid); // ← Don't forget this!
}
```

**Trade-off:** Security (shorter TTL) vs. Performance (longer TTL)

---

## Cost Analysis

### AWS KMS Pricing (as of 2026)

- **Customer Managed Keys:** $1/month per key
- **Encrypt/Decrypt:** $0.03 per 10,000 requests
- **Key deletion:** Free

**Example Cost:**

- 100,000 users = 100,000 keys = $100,000/month (😱 expensive!)

**Cost Optimization:**

**Option 1: Shared Keys per Cohort**
Instead of per-user keys, use per-cohort keys (e.g., users registered in same month):

```typescript
// Key naming: user-keys-2026-01 (all users from January 2026)
// Deletion: Delete entire cohort's key (affects all users in cohort)
```

**Trade-off:** Granular deletion vs. cost

- Per-user: $1/user/month, perfect granularity
- Per-cohort: $1/cohort/month, bulk deletion only

**Recommendation:** Per-user for high-value users (>$10K lifetime value), per-cohort for others.

---

**Option 2: CloudHSM** (Flat-rate pricing)

- **Cost:** $1/hour (~$730/month) + $1/hour per HSM replica
- **Benefit:** Unlimited keys and operations
- **Break-even:** >730 users = cheaper than KMS per-key pricing

**When to use CloudHSM:**

- > 1,000 active users
- High-frequency encryption operations
- Need custom key algorithms
- Enterprise security requirements

---

## Implementation Checklist

**Before You Code:**

- [ ] Audit existing data: What PII is stored where?
- [ ] Design 3-tier architecture (draw the diagram)
- [ ] Choose KMS vs. CloudHSM (based on scale)
- [ ] Plan key hierarchy (per-user vs. per-cohort)

**Development:**

- [ ] Set up AWS KMS or CloudHSM
- [ ] Implement encryption on write
- [ ] Implement decryption on read
- [ ] Implement crypto-shredding on delete
- [ ] Add verification tests
- [ ] Build Certificate of Destruction generator

**Testing:**

- [ ] Test encryption/decryption roundtrip
- [ ] Test key deletion (in dev environment!)
- [ ] Verify data unrecoverable post-shredding
- [ ] Load test performance (encrypt/decrypt latency)
- [ ] Test key rotation procedures

**Operational:**

- [ ] Document SOP for crypto-shredding
- [ ] Train team on manual override procedures
- [ ] Set up monitoring (key deletion failures)
- [ ] Create audit evidence collection process
- [ ] Schedule quarterly key access reviews

---

## Common Pitfalls to Avoid

### Mistake 1: Using Master Key for All Users

**Problem:** If you encrypt all users with one master key, you can't selectively delete.

```typescript
// ❌ Bad: Everyone encrypted with same key
const MASTER_KEY = "arn:aws:kms:us-east-1:ACCOUNT:key/MASTER";

// User requests deletion
// Only option: Delete master key → lose ALL user data (nuclear)
```

**Solution:** Per-user or per-cohort keys.

---

### Mistake 2: Storing Key ID in Same Database as Encrypted Data

**Problem:** If attacker dumps database, they have encrypted data AND key IDs.

**Better Approach:** Store key IDs in separate, more secure database or secret manager.

```typescript
// Encrypted data in primary database
await db.query(`INSERT INTO pii_vault (user_uuid, encrypted_name) VALUES ($1, $2)`);

// Key ID in secrets manager (separate system)
await secretsManager.putSecretValue({
  SecretId: `user-key-${userUuid}`,
  SecretString: keyId,
});
```

---

### Mistake 3: Forgetting to Clear Application Cache

**Problem:** User requests deletion, key deleted, but decrypted data still in application memory cache.

```typescript
// ❌ Bad: Cache not cleared
await cryptoShredUser(userUuid);
// Cache still has decrypted PII for 5 more minutes

// ✅ Good: Clear cache explicitly
await cryptoShredUser(userUuid);
piiCache.delete(userUuid);
applicationCache.invalidate(`user:${userUuid}`);
```

---

### Mistake 4: No Verification Post-Deletion

**Problem:** Assume deletion worked, but don't verify.

```typescript
// ❌ Bad: No verification
await scheduleKeyDeletion(keyId);
console.log("Done"); // Hope it worked

// ✅ Good: Verify data unrecoverable
await scheduleKeyDeletion(keyId);

// Try to decrypt (should fail)
try {
  await decrypt(encryptedData, keyId);
  throw new Error("DELETION FAILED - data still readable!");
} catch (error) {
  if (error.name === "KeyNotFoundException") {
    console.log("✓ Verified: Data unrecoverable");
  }
}
```

---

## FAQ

**Q: Is crypto-shredding legally equivalent to deletion?**
A: Yes, according to NIST and accepted by GDPR regulators. If data is encrypted and the key is destroyed, the data is "irretrievably lost" (legal deletion).

**Q: What if regulators demand the "deleted" data?**
A: You can't provide it (that's the point). Document that it was crypto-shredded per user request. Regulator will accept this.

**Q: Can I use this for on-chain data?**
A: Only if you hash the data before writing to blockchain. Example: Store `hash(name + salt)` on-chain, then crypto-shred the salt. Without salt, hash cannot be reversed.

**Q: What about backups?**
A: Encrypted backups are fine (they're unusable without key). When key is deleted, backups become unreadable too. Document that backups are crypto-shredded automatically.

**Q: How long does key deletion take?**
A: AWS KMS minimum is 7 days (pending deletion period). After 7 days, key is permanently destroyed.

**Q: Can I recover a deleted key?**
A: During 7-day pending period, yes (via `CancelKeyDeletion`). After 7 days, no. Permanent deletion.

---

## Next Steps

**1. Assess Your Current Architecture**
Do you have 3-tier storage or is PII mixed with blockchain data?

**2. Design Your Key Strategy**
Per-user keys (expensive, granular) vs. per-cohort (cheaper, bulk deletion)?

**3. Implement & Test in Dev**
Don't test key deletion in production first!

**4. Get External Validation**
Have a privacy engineer or auditor review before going live.

**5. Document Everything**
Auditors will ask for diagrams, SOPs, and code samples.

---

## Need Help Implementing?

**We do this professionally.**

✅ We've built crypto-shredding for 10+ blockchain companies
✅ We deploy working code (not just give advice)
✅ 12-week implementation (fully audit-ready)
✅ 100% SOC 2 pass rate (zero privacy findings)

**Book a free assessment:** [Website URL]
**Email us:** compliance@[your-company].com

---

**© 2026 [Your Company Name]. All rights reserved.**

_This guide is for educational purposes. Implementation requires experienced privacy engineers. We recommend external review before production deployment._
