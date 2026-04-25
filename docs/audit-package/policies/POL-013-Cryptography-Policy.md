# POL-013: Cryptography Policy

**Version:** 1.0  
**Effective Date:** February 1, 2026  
**Last Reviewed:** February 5, 2026  
**Policy Owner:** Geoffrey Madu Jr., Founder/CEO  
**Classification:** Internal

---

## 1. Purpose

This policy establishes requirements for the use of cryptography to protect Halogate's data and communications.

## 2. Scope

This policy applies to:

- All data encryption (at rest and in transit)
- All cryptographic key management
- All digital signatures and certificates
- All hashing and integrity verification

## 3. Cryptographic Standards

### 3.1 Approved Algorithms

| Purpose               | Algorithm                 | Minimum Key Size |
| --------------------- | ------------------------- | ---------------- |
| Symmetric Encryption  | AES                       | 256 bits         |
| Asymmetric Encryption | RSA                       | 2048 bits        |
| Asymmetric Encryption | ECDSA                     | P-256            |
| Key Exchange          | ECDH                      | P-256            |
| Hashing               | SHA-256, SHA-384, SHA-512 | N/A              |
| Password Hashing      | bcrypt, scrypt, Argon2    | Work factor 10+  |
| HMAC                  | HMAC-SHA-256              | 256 bits         |

### 3.2 Prohibited Algorithms

- DES, 3DES (symmetric)
- MD5, SHA-1 (hashing)
- RSA < 2048 bits
- RC4 (stream cipher)
- SSL, TLS < 1.2

## 4. Encryption at Rest

### 4.1 Requirements

| Data Type           | Encryption Required | Algorithm            |
| ------------------- | ------------------- | -------------------- |
| Customer PII        | Mandatory           | AES-256              |
| Credentials/secrets | Mandatory           | AES-256              |
| Database            | Mandatory           | AES-256              |
| Backups             | Mandatory           | AES-256              |
| Logs                | If containing PII   | AES-256              |
| Device storage      | Mandatory           | Full disk encryption |

### 4.2 Database Encryption

- Transparent Data Encryption (TDE) enabled
- Column-level encryption for sensitive fields
- Encryption keys managed externally
- Key rotation per schedule

## 5. Encryption in Transit

### 5.1 TLS Requirements

| Component            | Minimum Version | Cipher Suites   |
| -------------------- | --------------- | --------------- |
| Web traffic          | TLS 1.2         | ECDHE + AES-GCM |
| API calls            | TLS 1.2         | ECDHE + AES-GCM |
| Database connections | TLS 1.2         | ECDHE + AES-GCM |
| Internal services    | TLS 1.2         | ECDHE + AES-GCM |

### 5.2 Certificate Requirements

- Certificates from trusted CAs
- RSA 2048+ or ECDSA P-256+
- Validity period ≤ 1 year
- Automatic renewal configured
- Certificate pinning where appropriate

## 6. Key Management

### 6.1 Key Lifecycle

| Phase        | Requirements                               |
| ------------ | ------------------------------------------ |
| Generation   | Cryptographically secure RNG               |
| Distribution | Encrypted channels only                    |
| Storage      | Hardware Security Module or approved vault |
| Usage        | Logged and audited                         |
| Rotation     | Per rotation schedule                      |
| Destruction  | Secure deletion, logged                    |

### 6.2 Key Storage

| Key Type             | Storage Location          |
| -------------------- | ------------------------- |
| Master keys          | AWS KMS / HSM             |
| Data encryption keys | Encrypted with master key |
| TLS certificates     | Secrets manager           |
| API keys             | Environment variables     |
| Service credentials  | Secrets manager           |

### 6.3 Key Rotation

| Key Type               | Rotation Frequency       |
| ---------------------- | ------------------------ |
| Master encryption keys | Annually                 |
| Data encryption keys   | Annually                 |
| TLS certificates       | Before expiration (auto) |
| API keys               | 90 days                  |
| Service accounts       | 90 days                  |

### 6.4 Key Access

- Access logged and auditable
- Least privilege principle
- Separation of duties for master keys
- Emergency access procedures documented

## 7. Password Security

### 7.1 Password Storage

- Never store passwords in plaintext
- Use approved password hashing (bcrypt, Argon2)
- Minimum work factor of 10
- Unique salt per password

### 7.2 Password Requirements

| Requirement    | Standard                         |
| -------------- | -------------------------------- |
| Minimum length | 12 characters                    |
| Complexity     | Upper, lower, number, special    |
| History        | Last 12 prohibited               |
| Maximum age    | 90 days (admin), 180 days (user) |

## 8. Digital Signatures

### 8.1 Use Cases

- Code signing
- Document signing
- API request signing
- Audit log integrity

### 8.2 Requirements

- RSA 2048+ or ECDSA P-256+
- Timestamp included
- Signature verified before trust
- Signing keys protected

## 9. Crypto-Shredding

### 9.1 Purpose

Render data irrecoverable by destroying encryption keys.

### 9.2 Implementation

- Per-tenant encryption keys
- Key destruction = data destruction
- Used for data subject erasure requests
- Audit trail of key destruction

## 10. Compliance

### 10.1 Standards Alignment

- NIST Cryptographic Standards
- PCI DSS (if applicable)
- FIPS 140-2/3 (where required)
- GDPR encryption requirements

### 10.2 Audit Requirements

- Annual cryptographic review
- Key management audit
- Algorithm review
- Certificate inventory

---

**Approval:**

| Name              | Title       | Signature             | Date             |
| ----------------- | ----------- | --------------------- | ---------------- |
| Geoffrey Madu Jr. | Founder/CEO | /s/ Geoffrey Madu Jr. | February 1, 2026 |
