---
name: encryption-compliance
description: Encryption standards, implementation patterns, and regulatory compliance for data-at-rest, data-in-transit, and field-level encryption. Use when the user asks about encryption configuration, TLS setup, field-level encryption, encryption compliance requirements, data classification encryption rules, or when building/extending encryption features (FileEncryptionManagement, envelope encryption). Also use for FIPS 140-2/3, PCI DSS encryption, and HIPAA encryption requirements.
---

# Encryption Compliance Skill

## Purpose

Implement and verify encryption across all data states — at rest, in transit, and in use — meeting regulatory requirements from GDPR, HIPAA, PCI DSS, DORA, and ISO 27001. Covers algorithm selection, implementation patterns, compliance mapping, and encryption audit evidence.

## When to Use

- Building or extending file/field encryption features
- Configuring encryption for database columns or storage
- Verifying encryption compliance for audit readiness
- Implementing envelope encryption patterns
- Building the File Encryption Management page
- Reviewing TLS/transport security configuration
- Implementing data classification-based encryption rules

## Halogate Encryption Architecture

### Core Files

- **Crypto architecture**: `server/cryptoArchitecture.ts`
- **File encryption UI**: `client/src/pages/security/FileEncryptionManagement.tsx`
- **PII masking**: `server/lib/piiMasking.ts`

## Encryption by Data State

### Data at Rest

| Layer                     | Mechanism                             | Key Management      |
| ------------------------- | ------------------------------------- | ------------------- |
| **Database (PostgreSQL)** | TDE via cloud provider or pgcrypto    | Cloud KMS / manual  |
| **File storage (S3)**     | SSE-S3, SSE-KMS, or SSE-C             | AWS KMS             |
| **Field-level (PII)**     | AES-256-GCM per field                 | Tenant DEK via KMS  |
| **Backups**               | AES-256 encrypted snapshots           | Backup-specific key |
| **Logs**                  | PII fields hashed/masked before write | HMAC key            |

### Data in Transit

| Channel               | Protocol   | Minimum Version  | Cipher Suites           |
| --------------------- | ---------- | ---------------- | ----------------------- |
| **Client ↔ Server**   | TLS        | 1.2 (prefer 1.3) | ECDHE+AESGCM, CHACHA20  |
| **Server ↔ Database** | TLS        | 1.2              | ECDHE+AESGCM            |
| **Server ↔ S3**       | TLS        | 1.2              | AWS-managed             |
| **Server ↔ KMS**      | TLS        | 1.2              | AWS-managed             |
| **Internal services** | mTLS       | 1.2              | ECDHE+AESGCM            |
| **Bitcoin RPC**       | TLS or Tor | 1.2              | Implementation-specific |

### Data in Use

| Technique              | Use Case                    | Status                                  |
| ---------------------- | --------------------------- | --------------------------------------- |
| **Memory encryption**  | AWS Nitro Enclaves          | Available (not yet active)              |
| **Secure computation** | ZK proofs for compliance    | Planned (see zero-knowledge-compliance) |
| **Tokenization**       | PII replacement with tokens | Active for display                      |

## Envelope Encryption Pattern

```
                    ┌──────────────┐
                    │   AWS KMS    │
                    │ (Master Key) │
                    └──────┬───────┘
                           │ Wraps/unwraps
                    ┌──────▼───────┐
                    │  Data Key    │
                    │  (Plaintext) │  ← Used to encrypt data
                    └──────┬───────┘
                           │ Encrypts
                    ┌──────▼───────┐
                    │  Ciphertext  │  ← Stored with encrypted DEK
                    │  + Enc(DEK)  │
                    └──────────────┘

Encrypt:
1. Call KMS: GenerateDataKey → plaintext DEK + encrypted DEK
2. Encrypt data with plaintext DEK (AES-256-GCM)
3. Store: ciphertext + encrypted DEK + IV + auth tag
4. Destroy plaintext DEK from memory

Decrypt:
1. Retrieve: ciphertext + encrypted DEK
2. Call KMS: Decrypt(encrypted DEK) → plaintext DEK
3. Decrypt data with plaintext DEK
4. Destroy plaintext DEK from memory
```

## Field-Level Encryption

### Classification-Based Rules

| Data Classification                     | Encryption Required     | Algorithm   | Key Scope  |
| --------------------------------------- | ----------------------- | ----------- | ---------- |
| **Restricted** (SSN, health, financial) | Always, field-level     | AES-256-GCM | Per-tenant |
| **Confidential** (PII, email, phone)    | Always, field-level     | AES-256-GCM | Per-tenant |
| **Internal** (business data)            | At rest (storage-level) | AES-256     | Shared     |
| **Public** (published content)          | In transit only         | TLS 1.2+    | N/A        |

### Implementation Pattern

```typescript
// Field-level encryption using tenant DEK
interface EncryptedField {
  ciphertext: string; // Base64 encoded
  iv: string; // Base64, 16 bytes
  authTag: string; // Base64, 16 bytes
  keyId: string; // Reference to DEK used
  algorithm: "aes-256-gcm";
  version: number; // Key version for rotation
}

// Encrypt before database write
const encrypted = encryptField(plaintext, tenantKeyId);

// Decrypt after database read
const plaintext = decryptField(encrypted, tenantKeyId);
```

## Regulatory Compliance Mapping

### GDPR

| Article       | Requirement                        | Implementation                 |
| ------------- | ---------------------------------- | ------------------------------ |
| Art. 32(1)(a) | Encryption of personal data        | AES-256-GCM field-level        |
| Art. 34(3)(a) | Breach exemption if data encrypted | Documented encryption coverage |
| Art. 25       | Data protection by design          | Encryption-by-default policy   |

### HIPAA

| Section            | Requirement           | Implementation                |
| ------------------ | --------------------- | ----------------------------- |
| §164.312(a)(2)(iv) | Encryption of ePHI    | AES-256 for all ePHI fields   |
| §164.312(e)(1)     | Transmission security | TLS 1.2+ for all channels     |
| §164.312(e)(2)(ii) | Encryption mechanism  | NIST-approved algorithms only |

### PCI DSS

| Requirement | Description                        | Implementation                |
| ----------- | ---------------------------------- | ----------------------------- |
| 3.4         | Render PAN unreadable              | AES-256 or tokenization       |
| 3.5         | Protect encryption keys            | AWS KMS (FIPS 140-2 L3)       |
| 3.6         | Key management procedures          | Automated rotation + ceremony |
| 4.1         | Encrypt cardholder data in transit | TLS 1.2+ only                 |

### DORA

| Article      | Requirement                            | Implementation                     |
| ------------ | -------------------------------------- | ---------------------------------- |
| Art. 9(2)    | ICT security mechanisms                | Encryption per data classification |
| Art. 9(3)(d) | Data at rest and in transit encryption | Full coverage documented           |

### ISO 27001

| Control | Requirement                 | Implementation                 |
| ------- | --------------------------- | ------------------------------ |
| A.8.24  | Use of cryptography         | Crypto policy + implementation |
| A.8.25  | Secure development (crypto) | FIPS-validated libraries       |

## Encryption Audit Evidence

### What Auditors Need

1. **Encryption policy**: Document stating what is encrypted, how, and why
2. **Algorithm inventory**: List of all algorithms in use with justification
3. **Coverage report**: Which data stores/fields are encrypted
4. **Key management procedures**: Rotation, access, destruction records
5. **TLS configuration**: Cipher suite configuration, certificate management
6. **Test results**: Penetration test showing encryption effectiveness
7. **Exception register**: Any unencrypted data with risk acceptance

### Encryption Coverage Report

```markdown
## Encryption Coverage Report

Date: [Date]
Organization: [Org Name]

### Data at Rest

| Store             | Classification | Encrypted | Algorithm   | Key ID  |
| ----------------- | -------------- | --------- | ----------- | ------- |
| users.ssn         | Restricted     | Yes       | AES-256-GCM | tk-001  |
| users.email       | Confidential   | Yes       | AES-256-GCM | tk-001  |
| audit_log.details | Internal       | Yes (TDE) | AES-256     | sys-001 |

### Data in Transit

| Channel      | TLS Version | Cipher Suite           | Certificate   |
| ------------ | ----------- | ---------------------- | ------------- |
| Client ↔ API | TLS 1.3     | TLS_AES_256_GCM_SHA384 | Let's Encrypt |

### Exceptions

| Data | Reason | Risk Acceptance | Review Date |
| ---- | ------ | --------------- | ----------- |
| None | —      | —               | —           |
```

## Common Pitfalls

- Using ECB mode (patterns visible in ciphertext) — always use GCM or CTR
- Reusing IVs/nonces with the same key — catastrophic for GCM
- Storing encryption keys alongside encrypted data
- Using deprecated algorithms (DES, 3DES, RC4, MD5, SHA-1)
- Not encrypting backups (data at rest extends to backup storage)
- TLS termination at load balancer without re-encrypting to backend

## Integration Points

- **Key Management**: Keys managed via crypto-key-management skill
- **Hash Integrity**: Encrypted data also hashed for integrity (hash-integrity skill)
- **Data Inventory**: Encryption requirements derived from data classification
- **Audit Evidence**: Encryption configs serve as evidence
- **Bitcoin Anchoring**: Encryption metadata included in anchoring scope
- **Incident Triage**: Encryption status affects breach severity assessment

## Halogate-Specific Notes

- `server/cryptoArchitecture.ts` implements AES-256-GCM with envelope encryption
- Tenant isolation: each org gets its own DEK derived from master key
- PII masking (`server/lib/piiMasking.ts`) for audit log safety
- All crypto operations use Node.js `crypto` module
- FIPS mode available when running on AWS with FIPS endpoints
- Never log plaintext encryption keys or decrypted sensitive data
