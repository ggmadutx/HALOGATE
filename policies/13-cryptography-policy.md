# Cryptography Policy

**Document ID:** POL-013
**Version:** 1.0
**Effective Date:** January 30, 2026
**Owner:** Founder/CEO
**Classification:** Internal
**Review Cycle:** Annual

---

## 1. Purpose

This policy establishes requirements for cryptographic controls to protect the confidentiality, integrity, and authenticity of Halogate and customer data.

## 2. Scope

This policy applies to:

- All data encryption (at rest and in transit)
- Cryptographic key management
- Digital signatures and certificates
- Password hashing
- Secure random number generation
- All systems and applications processing sensitive data

## 3. Cryptographic Principles

### 3.1 Core Principles

- **Use established algorithms:** No custom cryptography
- **Strong by default:** Use strongest widely-supported options
- **Defense in depth:** Multiple layers of cryptographic protection
- **Regular review:** Algorithms reviewed as threats evolve
- **Compliance:** Meet regulatory and industry standards

### 3.2 Cryptographic Standards

Halogate follows industry-standard cryptographic practices:

- NIST cryptographic guidelines
- OWASP cryptographic storage cheat sheet
- Industry best practices (TLS, AES, RSA, etc.)
- Regulatory requirements (GDPR, CCPA, etc.)

## 4. Data Encryption

### 4.1 Data in Transit

**Requirements:**

- **Protocol:** TLS 1.2 or higher (TLS 1.3 preferred)
- **Cipher suites:** Strong ciphers only (AES-GCM, ChaCha20-Poly1305)
- **Key exchange:** ECDHE or DHE for forward secrecy
- **Certificate validation:** Valid certificates from trusted CAs

**Prohibited:**

- SSL 2.0, SSL 3.0, TLS 1.0, TLS 1.1
- Weak ciphers (RC4, DES, 3DES, export ciphers)
- Self-signed certificates in production
- Unencrypted transmission of sensitive data

**Applications:**

- All HTTPS connections
- API communications
- Database connections
- Email transmission (STARTTLS)
- Any sensitive data transmission

### 4.2 Data at Rest

**Requirements:**

- **Algorithm:** AES-256 (preferred) or AES-128 (minimum)
- **Mode:** GCM (authenticated encryption) or CBC with HMAC
- **Key management:** Secure key storage, rotation

**Storage Encryption:**
| Data Type | Encryption Requirement | Implementation |
|-----------|------------------------|----------------|
| Customer data | Always encrypted | Database encryption (Neon) |
| Passwords | Hashed (not encrypted) | bcrypt/scrypt/Argon2 |
| API keys/tokens | Encrypted | Replit Secrets, environment variables |
| Backups | Encrypted | Provider encryption + separate keys |
| PII | Encrypted | Database + application-layer encryption |
| Log files | PII masked | PII protection service |

### 4.3 Application-Layer Encryption

For highly sensitive data, consider application-layer encryption before storage:

- Crypto-shredding capability (encrypt with customer-specific keys)
- BYOK (Bring Your Own Key) option for enterprise customers
- Field-level encryption for specific sensitive fields

## 5. Key Management

### 5.1 Cryptographic Key Lifecycle

| Phase            | Requirements                                                    |
| ---------------- | --------------------------------------------------------------- |
| **Generation**   | Use cryptographically secure random number generator            |
| **Storage**      | Store in secure key management system (AWS KMS, Replit Secrets) |
| **Distribution** | Encrypted channels only, principle of least privilege           |
| **Usage**        | Access logged, used only for intended purpose                   |
| **Rotation**     | Periodic rotation per schedule below                            |
| **Destruction**  | Secure deletion when no longer needed                           |

### 5.2 Key Storage

**Acceptable Key Storage:**

- AWS Key Management Service (KMS) - Preferred for production
- Replit Secrets - For application secrets
- Environment variables (encrypted at rest by provider)
- Hardware Security Modules (HSM) - For highly sensitive keys

**Prohibited:**

- Hard-coded keys in source code
- Committed to version control
- Stored in plain text files
- Sent via email or insecure chat

### 5.3 Key Rotation

| Key Type                       | Rotation Frequency     | Trigger for Immediate Rotation       |
| ------------------------------ | ---------------------- | ------------------------------------ |
| TLS certificates               | 90 days (auto-renewal) | Compromise, expiration               |
| Database encryption keys       | Annually               | Compromise, suspected exposure       |
| API keys                       | Quarterly              | Compromise, role change, offboarding |
| Service account keys           | Quarterly              | Compromise, no longer needed         |
| Customer crypto-shredding keys | On demand              | Customer request                     |

### 5.4 Key Access

- Keys accessed only by authorized services/personnel
- Access logged and monitored
- Principle of least privilege applied
- Separation of duties for sensitive keys

## 6. Password Security

### 6.1 Password Hashing

**Requirements:**

- **Algorithm:** Argon2id (preferred), bcrypt, or scrypt
- **Work factor:** Tuned for ~200-500ms computation time
- **Salt:** Unique random salt per password
- **No plain text storage:** Never store passwords in reversible form

**Prohibited:**

- MD5, SHA-1, SHA-256 (without salting and iteration)
- Encryption of passwords (use hashing)
- Truncating passwords before hashing

### 6.2 Password Transmission

- Never transmit passwords in clear text
- Use HTTPS/TLS for password submission
- Avoid password logging (even in encrypted form)

## 7. Digital Signatures and Certificates

### 7.1 TLS/SSL Certificates

**Requirements:**

- Certificates from trusted Certificate Authorities
- Minimum 2048-bit RSA or 256-bit ECDSA
- Valid and not expired
- Proper hostname validation
- Certificate pinning for critical services (optional)

**Management:**

- Automated renewal before expiration
- Monitor certificate expiration dates
- Document certificate inventory
- Revoke compromised certificates immediately

### 7.2 Code Signing

For production deployments:

- Sign release artifacts (where applicable)
- Verify signatures before deployment
- Protect signing keys with high security

## 8. Secure Random Number Generation

### 8.1 Requirements

For cryptographic purposes, use:

- **Cryptographically Secure Pseudo-Random Number Generators (CSPRNG)**
  - Node.js: `crypto.randomBytes()`
  - JavaScript (browser): `crypto.getRandomValues()`
  - Python: `secrets` module

**Prohibited:**

- `Math.random()` for security-sensitive operations
- Predictable seed values
- System time as sole source of entropy

### 8.2 Applications

Use secure random generation for:

- Cryptographic keys and IVs
- Session tokens and nonces
- Password reset tokens
- API keys
- CSRF tokens

## 9. Algorithm Selection

### 9.1 Approved Algorithms

| Purpose                    | Approved Algorithms                                      |
| -------------------------- | -------------------------------------------------------- |
| **Symmetric Encryption**   | AES-256-GCM (preferred), AES-128-GCM, ChaCha20-Poly1305  |
| **Asymmetric Encryption**  | RSA-4096, RSA-2048 (minimum), ECDSA with P-256 or higher |
| **Hashing (Integrity)**    | SHA-256, SHA-384, SHA-512, SHA-3                         |
| **Password Hashing**       | Argon2id (preferred), bcrypt, scrypt                     |
| **Key Derivation**         | PBKDF2, Argon2, scrypt                                   |
| **Message Authentication** | HMAC-SHA-256, HMAC-SHA-512                               |

### 9.2 Deprecated Algorithms

**Do not use for new implementations:**

- DES, 3DES
- RC4
- MD5 (for security)
- SHA-1 (for security)
- RSA < 2048 bits
- Blowfish (use AES instead)

### 9.3 Algorithm Updates

- Monitor NIST and industry guidance for algorithm changes
- Plan migration away from weakening algorithms
- Update this policy as cryptographic landscape evolves

## 10. Crypto-Shredding

### 10.1 Crypto-Shredding Capability

Halogate offers crypto-shredding for immediate data deletion:

- Encrypt customer data with customer-specific encryption keys
- Store keys separately from data
- Delete keys to make data irrecoverable
- Used for GDPR "right to erasure" and immediate data destruction

### 10.2 Key Destruction

When crypto-shredding:

- Securely delete encryption keys from all locations
- Verify key deletion
- Document deletion for audit trail
- Encrypted data becomes permanently unreadable

## 11. Third-Party Cryptography

### 11.1 Cryptographic Libraries

**Use established libraries:**

- Node.js built-in `crypto` module
- OpenSSL (via native bindings)
- libsodium
- AWS Encryption SDK

**Avoid:**

- Custom cryptographic implementations
- Unmaintained or obscure libraries
- Libraries with known vulnerabilities

### 11.2 Cloud Provider Cryptography

**Leverage provider-managed cryptography:**

- AWS KMS for key management
- Replit Secrets for secure storage
- Neon database encryption
- Provider-managed TLS termination

**Maintain control:**

- Understand what is encrypted and how
- Know where keys are stored
- Verify encryption is enabled
- Retain ability to bring your own keys (BYOK)

## 12. Compliance and Audit

### 12.1 Regulatory Requirements

This policy supports:

- **GDPR Article 32:** Security of processing (encryption)
- **CCPA:** Reasonable security procedures
- **SOC 2 CC6.7:** Restricted physical access (key management)
- **ISO 27001 A.10:** Cryptography controls
- **PCI DSS:** Encryption of cardholder data (if applicable)

### 12.2 Audit Trail

Maintain logs of:

- Key generation and rotation events
- Key access (who accessed which keys when)
- Certificate renewals and revocations
- Encryption policy changes
- Crypto-shredding events

## 13. Incident Response

### 13.1 Key Compromise

If cryptographic key compromised:

1. Immediately revoke/disable the key
2. Assess impact and data exposure
3. Rotate affected keys
4. Notify affected parties if data breach
5. Investigate root cause
6. Implement preventive measures
7. Document incident

### 13.2 Algorithm Weakness

If cryptographic algorithm found weak:

1. Assess current usage
2. Plan migration to stronger algorithm
3. Prioritize based on risk
4. Implement migration
5. Update policy and standards

## 14. Related Documents

- Information Security Policy (POL-001)
- Data Protection Policy (POL-004)
- Secure Development Policy (POL-011)
- Access Control Policy (POL-003)

---

**Approval:**

| Role        | Name              | Date      |
| ----------- | ----------------- | --------- |
| Founder/CEO | GEOFFREY MADU JR. | 1/30/2026 |

## Contact

For questions about this policy:

- **Policy Owner:** Founder/CEO
- **Email:** security@halogate.io
- **Location:** Dallas, Texas 75228
- **Governing Law:** State of Texas, USA

---

_Document Control: This policy was generated for Halogate's internal compliance program._
