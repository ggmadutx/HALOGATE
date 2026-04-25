---
name: digital-signatures
description: Digital signature creation, verification, and lifecycle management for compliance documents, audit evidence, policy approvals, and blockchain transactions. Use when the user asks about document signing, signature verification, e-signatures, code signing, non-repudiation, signNow integration, or when building/extending the Digital Signature Hub. Also use for EIDAS compliance and qualified electronic signatures.
---

# Digital Signatures Skill

## Purpose

Manage digital signatures across compliance workflows — document signing, evidence authentication, policy approvals, audit sign-offs, and blockchain transaction signing. Ensure non-repudiation, integrity, and regulatory compliance with eIDAS, ESIGN Act, and UETA.

## When to Use

- Building or extending the Digital Signature Hub
- Implementing document signing workflows (policy approvals, audit sign-offs)
- Configuring signNow integration for e-signatures
- Verifying document/evidence integrity via signatures
- Implementing multi-party signing ceremonies
- Building signature verification for anchoring certificates

## Halogate Signature Architecture

### Core Files

- **Digital Signature Hub**: `client/src/pages/security/DigitalSignatureHub.tsx`
- **Legal sign-off workflows**: `server/legalSignoffWorkflows.ts`
- **Agreements**: `client/src/pages/security/Agreements.tsx`
- **E-signature integration**: signNow (sandbox mode)

## Signature Types

| Type                           | Standard      | Use Case                                   | Legal Weight                    |
| ------------------------------ | ------------- | ------------------------------------------ | ------------------------------- |
| **Simple Electronic**          | ESIGN, UETA   | Internal acknowledgments                   | Basic                           |
| **Advanced Electronic (AES)**  | eIDAS Art. 26 | Policy approvals, audit sign-offs          | Strong                          |
| **Qualified Electronic (QES)** | eIDAS Art. 25 | Regulatory filings, cross-border contracts | Equivalent to handwritten       |
| **Cryptographic (detached)**   | PKCS#7, CAdES | Evidence integrity, anchoring certificates | Technical proof                 |
| **Blockchain-anchored**        | Custom        | Compliance attestations                    | Immutable timestamp + integrity |

## Signature Algorithms

| Algorithm       | Key Type   | Use Case                      | Standard   |
| --------------- | ---------- | ----------------------------- | ---------- |
| ECDSA P-256     | Asymmetric | Document signing, API auth    | FIPS 186-5 |
| Ed25519         | Asymmetric | High-performance signing      | RFC 8032   |
| ECDSA secp256k1 | Asymmetric | Bitcoin transactions          | SEC 2      |
| RSA-PSS 2048+   | Asymmetric | Legacy system compatibility   | FIPS 186-5 |
| HMAC-SHA-256    | Symmetric  | API request signing, webhooks | RFC 2104   |

## Signing Workflows

### Policy Approval Signing

```
1. Policy document finalized (draft → review)
2. Approval workflow triggered
3. Required signers identified (DPO, CISO, CEO per policy type)
4. Each signer receives signing request
5. Signer reviews document + signs (signNow or cryptographic)
6. Signature + timestamp recorded
7. All signatures collected → policy status: "approved"
8. Signed document hash anchored to Bitcoin
```

### Audit Evidence Signing

```
1. Evidence collected (screenshot, config, log)
2. SHA-256 hash computed
3. Collector signs hash with their key
4. Reviewer verifies evidence + co-signs
5. Dual-signed hash stored in evidence record
6. Hash included in next Merkle tree batch
7. Merkle root anchored to Bitcoin
```

### Legal Document Signing (signNow)

```
1. Document uploaded to Halogate
2. signNow envelope created via API
3. Signing fields placed on document
4. Signers invited via email
5. Each signer authenticates + signs in signNow
6. Completed document returned to Halogate
7. signNow certificate of completion stored
8. Document hash anchored to Bitcoin
```

### Multi-Party Signing Ceremony (Key Ceremonies)

```
1. Ceremony scheduled with required participants
2. Each participant generates key share
3. Threshold signature: k-of-n shares required
4. Ceremony recorded with timestamps + participant IDs
5. Combined signature produced
6. Ceremony log stored as audit evidence
```

## Signature Verification

### Document Verification

```
Input: document, signature, signer_public_key

1. Compute hash of document: H = SHA-256(document)
2. Verify signature: ECDSA.verify(H, signature, public_key)
3. Check certificate chain (if X.509)
4. Check revocation status (CRL/OCSP)
5. Verify timestamp (trusted timestamping authority or blockchain)
6. Return: valid/invalid + signer identity + timestamp
```

### Anchoring Certificate Verification

```
Input: evidence, merkle_proof, bitcoin_txid

1. H = SHA-256(evidence)
2. Walk merkle_proof → computed_root
3. Fetch OP_RETURN from bitcoin_txid
4. Compare computed_root == OP_RETURN data
5. Return: verified + block_timestamp + confirmations
```

## eIDAS Compliance Requirements

### Advanced Electronic Signature (Art. 26)

- [ ] Uniquely linked to the signatory
- [ ] Capable of identifying the signatory
- [ ] Created using data under signatory's sole control
- [ ] Linked to data in such a way that any change is detectable

### Qualified Electronic Signature (Art. 25)

All AES requirements plus:

- [ ] Created by a qualified signature creation device (QSCD)
- [ ] Based on a qualified certificate issued by a qualified trust service provider
- [ ] Legal effect equivalent to handwritten signature across all EU member states

## Non-Repudiation Chain

```
Document created     → timestamp + creator signature
Document reviewed    → timestamp + reviewer signature
Document approved    → timestamp + approver signature(s)
Document published   → timestamp + system signature
Evidence of above    → SHA-256 hash chain
Hash anchored        → Bitcoin OP_RETURN
Verification         → Anyone can replay chain independently
```

## Integration Points

- **signNow**: E-signature platform (sandbox mode configured)
- **Bitcoin Anchoring**: Signed document hashes feed into Merkle trees
- **Document Version Control**: Signatures linked to document versions
- **Audit Evidence**: Signatures serve as evidence for control assessments
- **Legal Documents**: Regulatory filings require qualified signatures
- **Key Management**: Signing keys managed via crypto-key-management skill

## Halogate-Specific Notes

- signNow integration in sandbox/mock mode (see `server/config/envValidation.ts`)
- Document hashes feed into the Bitcoin anchoring pipeline automatically
- All signing events logged to immutable audit trail
- Multi-tenant: signing keys scoped to `orgProfileId`
- Signing key rotation follows `crypto-key-management` skill policies
- Email notifications for signing requests via `compliance@halogate.io`
