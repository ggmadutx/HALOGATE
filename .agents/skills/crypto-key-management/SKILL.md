---
name: crypto-key-management
description: Cryptographic key lifecycle management — generation, rotation, storage, destruction, and compliance auditing of encryption keys across KMS providers. Use when the user asks about key rotation, key management policies, KMS configuration, BYOK setup, key ceremony procedures, or when building/extending key management features. Also use for NIST SP 800-57 key management compliance.
---

# Cryptographic Key Management Skill

## Purpose

Manage the full lifecycle of cryptographic keys — generation, distribution, storage, rotation, archival, and destruction — across local, AWS KMS, Azure Key Vault, GCP KMS, and HashiCorp Vault providers. Ensure compliance with NIST SP 800-57, ISO 27001 A.8.24, and DORA ICT risk requirements.

## When to Use

- Building or modifying key management features (KMSManagement, BYOKManagement pages)
- Implementing key rotation schedules or policies
- Configuring KMS provider integrations
- Reviewing key management compliance posture
- Implementing crypto-shredding (GDPR erasure via key deletion)
- Auditing key usage and access patterns

## Halogate Crypto Architecture Reference

- **Core module**: `server/cryptoArchitecture.ts`
- **Crypto-shredding**: `server/operational-sops/crypto-shredding.ts`
- **KMS UI**: `client/src/pages/security/KMSManagement.tsx`
- **BYOK UI**: `client/src/pages/security/BYOKManagement.tsx`
- **Key rotation tracking**: `server/migrations/0009_add_key_rotation_tracking.sql`

## Key Hierarchy

```
Master Key (KMS-hosted, never exported)
├── Tenant Key (derived per orgProfileId)
│   ├── Data Encryption Key (DEK) — encrypts records
│   ├── Signing Key — digital signatures, document integrity
│   └── HMAC Key — hash-based message authentication
└── System Keys
    ├── Bitcoin Anchoring Key (BTC_KMS_KEY_ID or BTC_WALLET_WIF)
    ├── Session Encryption Key
    └── API Token Signing Key
```

## Key Lifecycle States

| State          | Description                              | Allowed Transitions   |
| -------------- | ---------------------------------------- | --------------------- |
| **pre-active** | Generated, not yet activated             | → active              |
| **active**     | In use for encryption and decryption     | → rotating, suspended |
| **rotating**   | New key active, old key decrypt-only     | → retired             |
| **retired**    | Decrypt-only, no new encryptions         | → destroyed           |
| **suspended**  | Temporarily disabled (incident response) | → active, destroyed   |
| **destroyed**  | Cryptographically erased, irrecoverable  | terminal              |

## Algorithms & Parameters

| Purpose            | Algorithm            | Key Length | Standard             |
| ------------------ | -------------------- | ---------- | -------------------- |
| Data encryption    | AES-256-GCM          | 256-bit    | NIST SP 800-38D      |
| Key wrapping       | AES-256-KW           | 256-bit    | NIST SP 800-38F      |
| Hashing            | SHA-256, SHA-3-256   | 256-bit    | FIPS 180-4, FIPS 202 |
| Digital signatures | ECDSA P-256, Ed25519 | 256-bit    | FIPS 186-5           |
| HMAC               | HMAC-SHA-256         | 256-bit    | FIPS 198-1           |
| Key derivation     | HKDF-SHA-256         | 256-bit    | NIST SP 800-56C      |
| Password hashing   | Argon2id             | N/A        | RFC 9106             |
| Bitcoin signing    | ECDSA secp256k1      | 256-bit    | SEC 2                |

## Rotation Policy

```
Key Type          | Rotation Interval | Grace Period | Auto-Rotate
Master Key        | 365 days          | 30 days      | Yes (KMS-managed)
Tenant DEK        | 90 days           | 14 days      | Yes
Signing Key       | 180 days          | 30 days      | Yes
API Token Key     | 90 days           | 7 days       | Yes
Session Key       | 24 hours          | 1 hour       | Yes
Bitcoin Anchor    | Manual            | N/A          | No (ceremony required)
```

## Rotation Procedure

```
1. Generate new key version (v+1)
2. Mark old key as "rotating" (decrypt-only)
3. Re-encrypt active data with new key (background job)
4. Verify all data re-encrypted successfully
5. Mark old key as "retired"
6. After retention period: schedule destruction
7. Log all steps to immutable audit trail
```

## KMS Provider Configuration

### AWS KMS

```typescript
{
  kmsProvider: "aws",
  awsKmsKeyArn: "arn:aws:kms:us-east-1:ACCOUNT:key/KEY_ID",
  keyRotationIntervalDays: 365,  // AWS auto-rotation
  dataKeyTtlHours: 24
}
// Uses envelope encryption: KMS wraps DEKs, DEKs encrypt data
// AWS KMS key material never leaves HSM boundary
```

### BYOK (Bring Your Own Key)

```
1. Customer generates key in their HSM
2. Customer wraps key with Halogate import key (RSA-OAEP)
3. Wrapped key uploaded via BYOKManagement UI
4. Halogate imports into designated KMS
5. Customer can revoke at any time (data becomes unreadable)
```

## Crypto-Shredding (GDPR Art. 17)

Reference: `server/operational-sops/crypto-shredding.ts`

```
NIST SP 800-88 Cryptographic Erasure:
1. Quarantine user data (flag, prevent access)
2. Identify all DEKs used for user's data
3. Schedule key deletion via KMS (7-day waiting period)
4. After deletion: verify data is undecryptable
5. Log verification result to audit trail
6. Issue destruction certificate
```

## Compliance Mapping

| Requirement                    | Standard            | Halogate Control                  |
| ------------------------------ | ------------------- | --------------------------------- |
| Key generation in approved HSM | NIST SP 800-57 §5.1 | AWS KMS FIPS 140-2 L3             |
| Dual control for master keys   | ISO 27001 A.8.24    | Key ceremony with split knowledge |
| Key rotation policy            | PCI DSS 3.6.4       | Automated rotation per schedule   |
| Key destruction procedures     | NIST SP 800-88      | Crypto-shredding workflow         |
| Key access logging             | SOC 2 CC6.1         | Immutable audit log               |
| Separation of duties           | DORA Art. 9         | Role-based key access             |
| Key escrow/recovery            | ISO 27001 A.8.24    | KMS-managed backup                |

## Audit Evidence for Key Management

- Key rotation logs showing timely rotation
- KMS access logs showing authorized-only access
- Key ceremony records (for master key creation)
- Crypto-shredding verification certificates
- BYOK import/revocation records
- Algorithm compliance documentation
