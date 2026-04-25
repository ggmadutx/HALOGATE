# Blockchain DSAR Flow: From Ingestion to Certification of Proof

**Version**: 1.0  
**Last Updated**: February 5, 2026  
**Author**: Halogate Engineering  
**Purpose**: Internal reference for defending and explaining our DSAR process

---

## Executive Summary

Traditional DSAR (Data Subject Access Request) workflows were designed for centralized databases where deletion means `DELETE FROM users WHERE id = ?`. Blockchain companies face a fundamentally different challenge: **immutable ledgers don't delete**.

Halogate's blockchain-specific DSAR flow solves this through:

1. **Cryptographic identity verification** (no PII collection just to verify PII)
2. **Tiered vault architecture** (on-chain references, off-chain PII)
3. **Crypto-shredding** (destroy keys, render data unrecoverable)
4. **Blockchain-anchored certificates** (immutable proof of compliance)

**The core value proposition**: We produce cryptographic proof that compliance occurred, not just documentation that claims it did.

---

## The 7-Stage Blockchain DSAR Lifecycle

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        BLOCKCHAIN DSAR LIFECYCLE                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐  │
│  │ 1. INTAKE│──▶│2. WALLET │──▶│3. VAULT  │──▶│ 4. CHAIN │──▶│5. COMPILE│  │
│  │          │   │  VERIFY  │   │  QUERY   │   │  SEARCH  │   │          │  │
│  └──────────┘   └──────────┘   └──────────┘   └──────────┘   └──────────┘  │
│       │                                                             │       │
│       │         ┌──────────┐   ┌──────────┐                         │       │
│       └────────▶│6. REDACT │──▶│7. CERTIFY│◀────────────────────────┘       │
│                 │ & DELIVER│   │ & ANCHOR │                                 │
│                 └──────────┘   └──────────┘                                 │
│                                     │                                       │
│                                     ▼                                       │
│                          ┌──────────────────┐                               │
│                          │ BLOCKCHAIN PROOF │                               │
│                          │ (Immutable)      │                               │
│                          └──────────────────┘                               │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Stage 1: Intake & Request Classification

### The Problem

Traditional DSAR intake asks for name, email, phone - collecting _more_ PII just to verify existing PII. This creates "data bloat" and additional regulatory liability.

### The Halogate Solution: Sovereignty Portal

**For Blockchain Companies**: The user doesn't fill out a form. They **sign a cryptographic message** with their wallet.

```
┌─────────────────────────────────────────────────────────────┐
│  USER INITIATES DSAR                                        │
│                                                             │
│  "Download My Data" button on DeFi dashboard                │
│                        │                                    │
│                        ▼                                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  WALLET SIGNATURE REQUEST                            │   │
│  │                                                      │   │
│  │  "Sign this message to verify you own wallet        │   │
│  │   0x7a3B...4f2E and access your data"               │   │
│  │                                                      │   │
│  │  Message: "DSAR-REQUEST-{timestamp}-{nonce}"        │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Request Types Supported

| Type          | GDPR Article | Blockchain Complexity                | SLA     |
| ------------- | ------------ | ------------------------------------ | ------- |
| Access        | Art. 15      | Must aggregate on-chain + off-chain  | 30 days |
| Deletion      | Art. 17      | Requires crypto-shredding            | 30 days |
| Rectification | Art. 16      | Off-chain only (chain is immutable)  | 30 days |
| Portability   | Art. 20      | JSON export + on-chain tx references | 30 days |
| Restriction   | Art. 18      | Requires processing flags            | 30 days |

### Technical Implementation

```typescript
interface BlockchainDSARRequest {
  id: string; // DSAR-{timestamp}-{random}
  walletAddress: string; // 0x... or similar
  signedMessage: string; // Cryptographic signature
  messageHash: string; // Hash of signed message
  requestType: DSARType; // access | deletion | rectification | portability | restriction
  jurisdiction: string; // gdpr | ccpa | lgpd | etc.
  chainIds: number[]; // Which chains to search
  submittedAt: Date;
  deadline: Date; // Calculated from jurisdiction
  status: DSARStatus;
}
```

---

## Stage 2: Cryptographic Identity Verification

### The Problem

How do you verify "Alice" owns wallet `0x7a3B...4f2E` without asking for her driver's license?

### The Solution: Wallet Signature Verification

```
┌─────────────────────────────────────────────────────────────┐
│  IDENTITY VERIFICATION FLOW                                  │
│                                                             │
│  1. User signs message with private key                     │
│     ┌─────────────────────────────────────────────────┐    │
│     │ const message = "DSAR-REQ-1738704000-abc123";    │    │
│     │ const signature = await wallet.signMessage(msg); │    │
│     └─────────────────────────────────────────────────┘    │
│                                                             │
│  2. Backend recovers public key from signature              │
│     ┌─────────────────────────────────────────────────┐    │
│     │ const recoveredAddr = ethers.verifyMessage(      │    │
│     │   message,                                        │    │
│     │   signature                                       │    │
│     │ );                                                │    │
│     │ assert(recoveredAddr === claimedWallet);         │    │
│     └─────────────────────────────────────────────────┘    │
│                                                             │
│  3. Cross-reference with Hashed Identity Commitment         │
│     ┌─────────────────────────────────────────────────┐    │
│     │ // On-chain: hash(wallet + salt) was stored      │    │
│     │ // during KYC. Verify linkage.                   │    │
│     │ const storedCommitment = await contract.getCommit│    │
│     │ assert(verifyCommitment(recoveredAddr, salt));   │    │
│     └─────────────────────────────────────────────────┘    │
│                                                             │
│  ✓ Identity Verified - NO NEW PII COLLECTED                │
└─────────────────────────────────────────────────────────────┘
```

### Why This Matters for Compliance

| Traditional DSAR                   | Blockchain DSAR (Halogate)            |
| ---------------------------------- | ------------------------------------- |
| Collect name, email, DOB to verify | Wallet signature only                 |
| Creates new processing record      | Zero new PII intake                   |
| Risk of identity fraud             | Cryptographically impossible to spoof |
| Manual verification by staff       | Automated, instant, auditable         |

---

## Stage 3: Tiered Vault Query

### The Problem

Blockchain companies store data across multiple locations:

- On-chain (immutable)
- Off-chain databases (mutable)
- Third-party integrations (custody, analytics, etc.)
- IPFS/Arweave (content-addressed, semi-immutable)

### The Solution: 3-Tier Vault Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  TIERED VAULT ARCHITECTURE                                   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  TIER 1: IDENTITY VAULT (HSM-Protected)              │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │  • Full name, DOB, government ID                     │   │
│  │  • Encrypted with per-user DEK (Data Encryption Key) │   │
│  │  • DEK stored in HSM (FIPS 140-2 Level 3)           │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│                           ▼                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  TIER 2: ACTIVITY METADATA (Salted & Hashed)         │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │  • Login timestamps, IP addresses                    │   │
│  │  • Transaction references (not amounts)              │   │
│  │  • Consent records, preference changes               │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│                           ▼                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  TIER 3: ON-CHAIN REFERENCES (Immutable Pointers)    │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │  • Wallet address ↔ UUID mapping (hashed)           │   │
│  │  • Transaction hashes (public, not PII)             │   │
│  │  • Smart contract interaction logs                   │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Vault Query Implementation

```python
class HalogateDSARProcessor:
    def __init__(self, vault_url, vault_token):
        self.client = hvac.Client(url=vault_url, token=vault_token)

    def fetch_user_data(self, user_uuid):
        """
        Orchestrates retrieval across the 3-Tier Vault.
        1. Query Metadata DB for the Ciphertext blobs.
        2. Call HSM Transit Engine to decrypt.
        3. Compile into a standard DSAR JSON.
        """
        dsar_package = {"user_uuid": user_uuid, "data": {}}

        # Tier 1: Identity data (HSM-decrypted)
        identity_data = self._decrypt_identity_tier(user_uuid)
        dsar_package["data"]["identity"] = identity_data

        # Tier 2: Activity metadata
        activity_data = self._query_activity_tier(user_uuid)
        dsar_package["data"]["activity"] = activity_data

        # Tier 3: On-chain references
        chain_data = self._query_chain_tier(user_uuid)
        dsar_package["data"]["blockchain"] = chain_data

        return dsar_package

    def _decrypt_identity_tier(self, user_uuid):
        """Decrypt via HSM Transit Engine - keys never leave the HSM."""
        encrypted_blobs = self._get_encrypted_blobs(user_uuid)

        decrypted = {}
        for key, ciphertext in encrypted_blobs.items():
            decrypt_response = self.client.secrets.transit.decrypt_data(
                name='halogate-customer-key',
                mount_point='transit',
                ciphertext=ciphertext,
            )
            plaintext = base64.b64decode(
                decrypt_response['data']['plaintext']
            ).decode('utf-8')
            decrypted[key] = plaintext

        return decrypted
```

---

## Stage 4: Multi-Chain Data Discovery

### The Problem

A user might have interacted with your protocol on Ethereum, Polygon, Arbitrum, and Base. How do you find all their data?

### The Solution: Chain Evidence Mesh

```
┌─────────────────────────────────────────────────────────────┐
│  MULTI-CHAIN DATA DISCOVERY                                  │
│                                                             │
│  User Wallet: 0x7a3B...4f2E                                 │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Ethereum   │  │  Polygon    │  │  Arbitrum   │         │
│  │  Mainnet    │  │  PoS        │  │  One        │         │
│  │             │  │             │  │             │         │
│  │  ✓ 47 txns  │  │  ✓ 12 txns  │  │  ✓ 3 txns   │         │
│  │  ✓ 2 NFTs   │  │  ✓ DeFi pos │  │  ✓ Bridge   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│         │                │                │                 │
│         └────────────────┼────────────────┘                 │
│                          ▼                                  │
│            ┌─────────────────────────────┐                 │
│            │  AGGREGATED CHAIN REPORT    │                 │
│            │                             │                 │
│            │  Total transactions: 62     │                 │
│            │  Smart contract calls: 28   │                 │
│            │  Token transfers: 34        │                 │
│            │  NFT holdings: 2            │                 │
│            │  DeFi positions: 1          │                 │
│            └─────────────────────────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

### What Gets Included vs. Excluded

| Data Type               | Included in DSAR | Reason                |
| ----------------------- | ---------------- | --------------------- |
| Transaction hashes      | Yes              | User activity record  |
| Transaction timestamps  | Yes              | Activity log          |
| Gas fees paid           | Yes              | Financial record      |
| Token amounts           | Yes              | User's financial data |
| Counterparty addresses  | **Redacted**     | Third-party PII       |
| Smart contract bytecode | No               | Not user data         |
| Block metadata          | No               | Public infrastructure |

---

## Stage 5: Data Aggregation & Compilation

### The Output Package

```json
{
  "dsar_id": "DSAR-2026-02-05-7a3B",
  "subject": {
    "wallet_address": "0x7a3B...4f2E",
    "verification_method": "ECDSA_SIGNATURE",
    "verified_at": "2026-02-05T14:32:00Z"
  },
  "data_categories": {
    "identity": {
      "full_name": "Alice Thompson",
      "email": "alice@example.com",
      "date_of_birth": "1990-03-15",
      "kyc_completed_at": "2024-11-20T10:00:00Z"
    },
    "activity": {
      "first_interaction": "2024-11-20T10:05:00Z",
      "last_interaction": "2026-02-04T18:30:00Z",
      "total_logins": 47,
      "consent_changes": [
        { "timestamp": "2024-11-20T10:05:00Z", "action": "marketing_opt_in" },
        { "timestamp": "2025-06-15T09:00:00Z", "action": "marketing_opt_out" }
      ]
    },
    "blockchain": {
      "chains_active": ["ethereum", "polygon", "arbitrum"],
      "total_transactions": 62,
      "transaction_references": [
        { "chain": "ethereum", "hash": "0xabc...123", "type": "swap", "date": "2024-12-01" },
        { "chain": "polygon", "hash": "0xdef...456", "type": "deposit", "date": "2024-12-15" }
      ],
      "token_holdings_snapshot": [
        { "token": "USDC", "chain": "ethereum", "balance": "1,500.00" },
        { "token": "MATIC", "chain": "polygon", "balance": "250.00" }
      ]
    }
  },
  "processing_metadata": {
    "compiled_at": "2026-02-05T14:35:00Z",
    "data_sources_queried": [
      "identity_vault",
      "activity_db",
      "ethereum_node",
      "polygon_node",
      "arbitrum_node"
    ],
    "redactions_applied": 3,
    "compliance_checks_passed": true
  }
}
```

---

## Stage 6: Redaction & Compliance Seal

### The Problem

The DSAR package might accidentally include:

- Another user's wallet address (in a transaction)
- Third-party emails (from support tickets)
- Data under legal hold (AML investigation)

### The Solution: Privacy-by-Design Linter

```
┌─────────────────────────────────────────────────────────────┐
│  PRIVACY LINTER & CONFLICT ENGINE                            │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  RULE 1: Third-Party PII Detection                   │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │  ✗ Found: counterparty email in support ticket       │   │
│  │  → Action: REDACT to "third_party_redacted"         │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  RULE 2: Legal Hold Check                            │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │  ✓ No active legal holds on this user               │   │
│  │  → Action: PROCEED                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  RULE 3: Retention Lock Check                        │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │  ⚠ Found: AML-related transaction flagged           │   │
│  │  → Action: EXCLUDE transaction, LOG reason          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  COMPLIANCE SEAL: ✓ APPLIED                                │
│  Redactions: 3 | Exclusions: 1 | Timestamp: 2026-02-05T14:36│
└─────────────────────────────────────────────────────────────┘
```

---

## Stage 7: Certification & Blockchain Anchoring

### The Problem

How do you **prove** the DSAR was fulfilled correctly? A PDF signed by a human is not auditable.

### The Solution: Cryptographic Proof of Fulfillment

```
┌─────────────────────────────────────────────────────────────┐
│  DSAR FULFILLMENT CERTIFICATION                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  STEP 1: Generate Evidence Hash                      │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │  hash(dsar_package) = 0x9f8e7d6c5b4a3...            │   │
│  │  hash(redaction_log) = 0x1a2b3c4d5e6f7...           │   │
│  │  merkle_root = 0xabcdef123456789...                 │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│                           ▼                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  STEP 2: Anchor to Blockchain                        │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │  Chain: Ethereum (or Polygon for cost efficiency)   │   │
│  │  Contract: HalogateEvidenceRegistry                  │   │
│  │  Function: anchorEvidence(merkle_root, metadata)    │   │
│  │  Tx Hash: 0x123...789                                │   │
│  │  Block: 19,234,567                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│                           ▼                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  STEP 3: Generate Immutable Certificate              │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │   │
│  │                                                      │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │  HALOGATE DSAR FULFILLMENT CERTIFICATE         │ │   │
│  │  │  ──────────────────────────────────────────────│ │   │
│  │  │  Request ID: DSAR-2026-02-05-7a3B              │ │   │
│  │  │  Subject: 0x7a3B...4f2E (wallet verified)      │ │   │
│  │  │  Request Type: Data Access (GDPR Art. 15)      │ │   │
│  │  │  Jurisdiction: EU/EEA                          │ │   │
│  │  │  ──────────────────────────────────────────────│ │   │
│  │  │  Submitted: 2026-02-05T14:32:00Z               │ │   │
│  │  │  Fulfilled: 2026-02-05T14:40:00Z               │ │   │
│  │  │  SLA Status: COMPLIANT (within 30 days)        │ │   │
│  │  │  ──────────────────────────────────────────────│ │   │
│  │  │  Evidence Hash: 0x9f8e7d6c5b4a3...             │ │   │
│  │  │  Blockchain Anchor: Ethereum tx 0x123...789   │ │   │
│  │  │  Block Number: 19,234,567                      │ │   │
│  │  │  Timestamp: 2026-02-05T14:40:23Z (immutable)   │ │   │
│  │  │  ──────────────────────────────────────────────│ │   │
│  │  │  Verification: https://halogate.io/verify/...  │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Certificate Verification

Anyone (user, regulator, auditor) can verify:

1. **Hash matches**: Recompute hash of DSAR package, compare to anchored hash
2. **Timestamp authentic**: Blockchain timestamp is immutable, independent of Halogate
3. **No tampering**: Any change to package would produce different hash

---

## Deletion Flow: Crypto-Shredding

For **Right to Erasure (Art. 17)** requests, the flow extends:

```
┌─────────────────────────────────────────────────────────────┐
│  CRYPTO-SHREDDING PROCESS                                    │
│                                                             │
│  BEFORE SHREDDING:                                          │
│  ┌────────────────────────────────────────────────────────┐│
│  │  User Data: "Alice Thompson, alice@example.com"        ││
│  │  Encrypted with DEK: user-key-0x7a3B                   ││
│  │  DEK stored in: HSM (FIPS 140-2 Level 3)              ││
│  └────────────────────────────────────────────────────────┘│
│                           │                                 │
│                           ▼                                 │
│  ┌────────────────────────────────────────────────────────┐│
│  │  SHREDDING COMMAND:                                    ││
│  │  vault.secrets.transit.delete_key(                     ││
│  │    name='user-key-0x7a3B'                              ││
│  │  )                                                     ││
│  └────────────────────────────────────────────────────────┘│
│                           │                                 │
│                           ▼                                 │
│  AFTER SHREDDING:                                           │
│  ┌────────────────────────────────────────────────────────┐│
│  │  User Data: 0x8f3a2e9b1c7d4f6e... (random noise)      ││
│  │  DEK: DESTROYED (mathematically unrecoverable)        ││
│  │  Decryption: IMPOSSIBLE                                ││
│  └────────────────────────────────────────────────────────┘│
│                           │                                 │
│                           ▼                                 │
│  ┌────────────────────────────────────────────────────────┐│
│  │  DESTRUCTION CERTIFICATE GENERATED                     ││
│  │  Anchored to blockchain: tx 0xdef...456               ││
│  │  Proof: Data is mathematically indistinguishable      ││
│  │         from random noise. GDPR Art. 17 fulfilled.    ││
│  └────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

---

## Regulatory Alignment

| Regulation | Article  | How Halogate Addresses                            |
| ---------- | -------- | ------------------------------------------------- |
| **GDPR**   | Art. 12  | Transparent, intelligible response within 30 days |
| **GDPR**   | Art. 15  | Complete data access with all processing purposes |
| **GDPR**   | Art. 17  | Crypto-shredding with destruction certificate     |
| **GDPR**   | Art. 20  | Machine-readable JSON export for portability      |
| **CCPA**   | 1798.100 | 45-day response with 12-month lookback            |
| **LGPD**   | Art. 18  | 15-day response for Brazilian subjects            |
| **MiCA**   | Various  | Wallet-based verification, chain evidence         |

---

## Common Questions & Defensibility

### Q: "Why wallet signature instead of email verification?"

**Answer**: Email verification requires collecting _more_ PII to verify existing PII - this creates data bloat and additional liability. Wallet signatures are:

- Zero additional data collection
- Cryptographically impossible to spoof
- Instant verification (no email delay)
- Already linked to user's on-chain identity

### Q: "What if the user lost access to their wallet?"

**Answer**: We support fallback identity verification through:

1. Recovery email + government ID verification (traditional path)
2. Social recovery if user configured it
3. Multi-sig wallet recovery proofs

This is documented in the intake flow and triggers manual review.

### Q: "How do you handle data that's literally on-chain and immutable?"

**Answer**: We distinguish between:

- **On-chain PII** (should never exist per our architecture) → If found, this is a design failure by the customer
- **On-chain transaction data** (public, not PII under GDPR) → Included in DSAR as activity record
- **Off-chain PII linked to on-chain identity** → This is what we encrypt, shred, and delete

Our architecture prevents PII from ever being written on-chain. If a customer's protocol does write PII on-chain, we flag this as a critical finding.

### Q: "Why blockchain-anchor the certificate? Isn't a signed PDF enough?"

**Answer**: A signed PDF proves _what we claim happened_. A blockchain anchor proves _when it happened_ with a timestamp independent of Halogate. This matters because:

- Regulators can verify independently
- We cannot backdate compliance
- Auditors trust immutable third-party timestamps over self-reported ones

### Q: "What if the blockchain we anchor to goes down?"

**Answer**: We anchor to Ethereum mainnet (highest security) with Polygon as backup. Both would need to fail simultaneously. The certificate is still valid without the anchor - the anchor is _additional_ proof, not the sole proof.

### Q: "How do you prove deletion actually happened?"

**Answer**: Crypto-shredding is mathematically provable:

1. Pre-shred: We can decrypt the data (demonstrated)
2. Shred: We destroy the encryption key in the HSM
3. Post-shred: We attempt decryption and it fails
4. Certificate: We document the HSM key destruction receipt

The data still exists as ciphertext, but without the key, it's indistinguishable from random noise. This is accepted under GDPR as "rendering personal data unintelligible."

---

## Summary: The Proof Stack

```
┌─────────────────────────────────────────────────────────────┐
│  HALOGATE DSAR PROOF STACK                                   │
│                                                             │
│  Layer 4: LEGAL COMPLIANCE                                  │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ GDPR Art. 15/17 fulfilled, SLA met, audit-ready       │ │
│  └───────────────────────────────────────────────────────┘ │
│                           ▲                                 │
│  Layer 3: CRYPTOGRAPHIC CERTIFICATE                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Hash of package, signed by Halogate, blockchain anchor│ │
│  └───────────────────────────────────────────────────────┘ │
│                           ▲                                 │
│  Layer 2: IMMUTABLE TIMESTAMP                               │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Ethereum block 19,234,567 = Feb 5, 2026 14:40:23 UTC │ │
│  └───────────────────────────────────────────────────────┘ │
│                           ▲                                 │
│  Layer 1: DATA PACKAGE                                      │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ JSON export with identity, activity, blockchain data  │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**The result**: When a regulator asks "Did you fulfill this DSAR correctly?", you don't show them a screenshot. You show them cryptographic proof anchored to an immutable ledger that cannot be altered, backdated, or fabricated.

---

_This is what it means to replace screenshots with cryptographic proof._
