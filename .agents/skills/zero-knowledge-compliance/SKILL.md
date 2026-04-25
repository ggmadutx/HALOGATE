---
name: zero-knowledge-compliance
description: Zero-knowledge proof techniques for privacy-preserving compliance verification — proving regulatory compliance without exposing sensitive data. Use when the user asks about ZK proofs, privacy-preserving audits, selective disclosure, range proofs, compliance attestations without data exposure, or when building features that prove compliance properties without revealing underlying data.
---

# Zero-Knowledge Compliance Skill

## Purpose

Apply zero-knowledge proof techniques to enable privacy-preserving compliance verification — proving that data handling meets regulatory requirements without exposing the underlying sensitive data to auditors, regulators, or third parties.

## When to Use

- Building features that prove compliance without revealing raw data
- Implementing selective disclosure for auditor interactions
- Creating privacy-preserving attestations for vendor due diligence
- Designing compliance proofs for cross-border data sharing
- Implementing range proofs (e.g., "age >= 18" without revealing exact age)
- Building privacy-preserving analytics on regulated data

## Core ZK Concepts for Compliance

### What ZK Proofs Enable

| Traditional Audit             | ZK-Enhanced Audit                             |
| ----------------------------- | --------------------------------------------- |
| Auditor sees all customer PII | Auditor sees proof that PII handling complies |
| Full database access required | Cryptographic attestation suffices            |
| Data breach risk during audit | Zero additional exposure                      |
| Manual sampling               | Exhaustive mathematical proof                 |
| Point-in-time snapshot        | Continuous verification possible              |

### Compliance Use Cases

#### 1. Data Inventory Verification

**Claim**: "We process exactly N categories of personal data under M legal bases"
**ZK Proof**: Commitment to data inventory → proof of cardinality and classification without revealing the actual data categories or specific processing activities

```
Proof structure:
- Prover commits to data inventory (Pedersen commitment)
- Proves: count(categories) = N
- Proves: each category maps to an approved legal basis
- Proves: no category lacks a legal basis
- Verifier learns: inventory is complete and lawfully based
- Verifier does NOT learn: specific categories or processing details
```

#### 2. Retention Compliance

**Claim**: "No personal data is retained beyond its stated retention period"
**ZK Proof**: For each record, prove deletion_date <= retention_deadline without revealing record contents or exact dates

```
Range proof:
- For each record: prove (retention_deadline - deletion_date) >= 0
- Batch into single proof for efficiency
- Verifier learns: all records deleted on time
- Verifier does NOT learn: individual dates or record contents
```

#### 3. Access Control Verification

**Claim**: "Only authorized personnel accessed sensitive data in the audit period"
**ZK Proof**: Access log entries map to authorized user-role-resource tuples

```
Set membership proof:
- Prover commits to access log
- Proves: every (user, resource) pair ∈ authorized_pairs
- Proves: no unauthorized access exists
- Verifier learns: access controls were enforced
- Verifier does NOT learn: who accessed what specifically
```

#### 4. Cross-Border Transfer Compliance

**Claim**: "All international transfers have valid legal mechanisms"
**ZK Proof**: Each transfer record maps to an approved mechanism (SCCs, adequacy, BCRs)

```
Mapping proof:
- For each transfer: prove destination ∈ {adequate_countries} OR mechanism ∈ {SCCs, BCRs, derogations}
- Verifier learns: all transfers are lawful
- Verifier does NOT learn: specific destinations or volumes
```

#### 5. Breach Notification Timeliness

**Claim**: "All breach notifications were sent within regulatory deadlines"
**ZK Proof**: For each breach, prove (notification_time - discovery_time) <= deadline

```
Range proof:
- For each incident: prove elapsed_time <= 72 hours (GDPR) or 24 hours (NIS2)
- Verifier learns: notifications were timely
- Verifier does NOT learn: breach details or exact timestamps
```

#### 6. Vendor Risk Score Attestation

**Claim**: "All active vendors have risk scores above minimum threshold"
**ZK Proof**: Each vendor score >= minimum, without revealing individual scores

```
Threshold proof:
- For each vendor: prove risk_score >= threshold
- Aggregate: prove count(compliant_vendors) = count(all_vendors)
- Verifier learns: vendor program meets standards
- Verifier does NOT learn: individual vendor identities or scores
```

## Implementation Patterns

### Commitment Schemes

```
Pedersen Commitment: C = g^v * h^r
- v = value being committed to
- r = random blinding factor
- Perfectly hiding, computationally binding
- Used for: data inventory counts, score values, dates
```

### Range Proofs (Bulletproofs)

```
Prove: v ∈ [0, 2^n) without revealing v
Use cases:
- Retention period compliance (days within range)
- Risk scores above threshold
- Data subject counts within reported ranges
- Response times within SLA bounds
```

### Set Membership (Merkle Proofs + ZK)

```
Prove: element ∈ set without revealing which element
Use cases:
- User in authorized role set
- Country in adequate jurisdiction set
- Processing activity in lawful basis set
```

### Proof Aggregation

```
Batch N individual proofs into 1 aggregate proof
- Reduces verification cost from O(N) to O(1)
- Critical for proving compliance over large datasets
- Auditor verifies single proof covering entire audit period
```

## Architecture Pattern

```
                    ┌─────────────┐
                    │  Compliance  │
                    │   Database   │
                    └──────┬──────┘
                           │ Raw data (never leaves org)
                    ┌──────▼──────┐
                    │  ZK Prover  │
                    │  (Server)   │
                    └──────┬──────┘
                           │ Proof + public parameters only
                    ┌──────▼──────┐
                    │ Verification │
                    │  (Auditor)   │
                    └─────────────┘

Data flow: Raw data → Proof generation (in-org) → Proof only → Verification
No sensitive data crosses organizational boundary
```

## Attestation Certificate Format

```json
{
  "attestationId": "zk-att-uuid",
  "orgProfileId": "org-uuid",
  "claimType": "retention_compliance",
  "claim": "All personal data deleted within retention periods",
  "proofSystem": "bulletproofs",
  "publicParameters": { "commitment": "...", "rangeProof": "..." },
  "verificationKey": "...",
  "auditPeriod": { "from": "2025-01-01", "to": "2025-12-31" },
  "recordsCovered": 15420,
  "generatedAt": "2026-01-15T00:00:00Z",
  "anchoredTxId": "btc-txid (optional — anchored to Bitcoin)"
}
```

## Integration with Halogate

### Anchoring Integration

ZK attestations can be anchored to Bitcoin alongside regular evidence:

```
Evidence hash → Merkle tree leaf
ZK attestation hash → Merkle tree leaf (same tree)
Both anchored in same OP_RETURN transaction
```

### Audit Evidence

ZK attestations serve as evidence for controls:

- ISO 27001 A.8.24: Cryptographic controls verification
- GDPR Art. 5(2): Accountability demonstration
- SOC 2 CC6.1: Logical access effectiveness
- DORA Art. 15: ICT security testing proof

### Vendor Due Diligence

Share ZK attestations with customers instead of raw audit data:

- Prove SOC 2 control effectiveness without sharing the report
- Prove data handling compliance without revealing processing details
- Prove incident response timeliness without exposing incident details

## Libraries & Tools

- **snarkjs**: zk-SNARK implementation (Groth16, PLONK)
- **circom**: Circuit compiler for zk-SNARKs
- **bulletproofs**: Range proofs (Rust via WASM)
- **noble-curves**: Elliptic curve operations (secp256k1, ed25519)
- **@noble/hashes**: SHA-256, SHA-3 for commitment schemes

## Halogate-Specific Notes

- ZK proofs complement (not replace) traditional auditing
- Start with simple Merkle-proof-based attestations, graduate to full ZK
- All attestation metadata stored with `orgProfileId` scoping
- Attestation generation is a background job (computationally intensive)
- Public verification page allows auditors to verify without Halogate access
