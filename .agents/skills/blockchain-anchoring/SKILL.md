---
name: blockchain-anchoring
description: Bitcoin and blockchain anchoring for tamper-proof compliance evidence — Merkle tree construction, OP_RETURN transactions, confirmation tracking, and anchoring certificate generation. Use when the user asks about Bitcoin anchoring, Merkle proofs, evidence immutability, blockchain verification, anchoring certificates, or when building/extending the anchoring pipeline. Also use for anchoring oversight and monitoring features.
---

# Blockchain Anchoring Skill

## Purpose

Anchor compliance evidence to the Bitcoin blockchain using Merkle trees and OP_RETURN transactions, providing cryptographic proof that evidence existed at a specific point in time and has not been tampered with. This is Halogate's core differentiator — immutable, independently verifiable compliance proofs.

## When to Use

- Building or extending the Bitcoin anchoring pipeline
- Implementing Merkle tree construction for evidence batching
- Configuring anchoring schedules and monitoring
- Generating or verifying anchoring certificates
- Building the anchoring oversight dashboard (Admin)
- Troubleshooting stalled or failed anchors

## Halogate Anchoring Architecture

### Core Files

- **Anchoring jobs**: `server/cron/bitcoinAnchoringJobs.ts`
- **Anchoring service**: `server/services/bitcoinAnchoringService.ts`
- **Transaction builder**: `server/services/bitcoinTransactionBuilder.ts`
- **Admin oversight**: `client/src/pages/halogate-admin/BitcoinAnchoringOversight.tsx`
- **Live demo**: `client/src/pages/demos/LiveBlockchainAnchoringDemo.tsx`
- **Schema tables**: `merkleTrees`, `anchoringCertificates` in `shared/schema.ts`
- **Migrations**: `0010_add_is_simulated_to_anchors.sql`, `0011_add_signing_mode.sql`, `0012_add_indexes.sql`

### Anchoring Pipeline

```
Step 1: Evidence Collection (continuous)
  └── Each org's evidence items are hashed (SHA-256)

Step 2: Tenant Merkle Tree (per org)
  └── All evidence hashes → leaf nodes
  └── Build binary Merkle tree → tenant root hash

Step 3: Meta Merkle Tree (monthly)
  └── All tenant root hashes → leaf nodes
  └── Build meta tree → global root hash

Step 4: Bitcoin Transaction (monthly, 1st of month)
  └── Create OP_RETURN output with global root hash
  └── Broadcast to Bitcoin network
  └── Store txid + block height

Step 5: Confirmation Tracking (every 15 min)
  └── Poll Blockstream API for confirmation count
  └── Mark confirmed at 6+ confirmations
  └── Alert if stalled > BTC_STALL_HOURS (default: 4)

Step 6: Certificate Generation
  └── Generate anchoring certificate with:
      - Evidence hash
      - Merkle proof (path from leaf to root)
      - Bitcoin txid
      - Block height + timestamp
      - Verification instructions
```

### Merkle Tree Construction

```
Leaf hashing:   H(evidence_bytes) = SHA-256(evidence_bytes)
Internal nodes: H(left || right) = SHA-256(left_hash + right_hash)
                Sort children lexicographically before concatenation (deterministic)
Odd leaf:       Promote to next level (do NOT duplicate)

Tree structure for N=5 evidence items:
          Root
         /    \
       H12     H345
      /   \    /   \
    H1    H2  H34   H5
              /  \
            H3   H4
```

### Merkle Proof Verification

```
Given: leaf_hash, proof_path[], root_hash, direction[]

current = leaf_hash
for i in 0..proof_path.length:
  if direction[i] == "left":
    current = SHA-256(proof_path[i] + current)
  else:
    current = SHA-256(current + proof_path[i])

assert current == root_hash  // Proof valid
```

### Signing Modes

| Mode              | Env Var          | Security Level | Use Case                             |
| ----------------- | ---------------- | -------------- | ------------------------------------ |
| **HSM (AWS KMS)** | `BTC_KMS_KEY_ID` | Highest        | Production — key never leaves HSM    |
| **WIF (local)**   | `BTC_WALLET_WIF` | Medium         | Testnet/development                  |
| **Simulation**    | Neither set      | N/A            | Demo/development — no real broadcast |

### Transaction Format

```
Bitcoin OP_RETURN Transaction:
- Input: UTXO from anchoring wallet
- Output 1: OP_RETURN <global_merkle_root_hash> (80 bytes max)
- Output 2: Change back to anchoring wallet
- Fee: Calculated dynamically from mempool estimates
- Network: BTC_NETWORK (mainnet | testnet)
```

### Monitoring & Alerts

| Event                     | Channel           | Severity |
| ------------------------- | ----------------- | -------- |
| Anchor broadcast success  | Slack             | Info     |
| Anchor confirmed (6+)     | Slack             | Info     |
| Anchor stalled (>4 hours) | Slack + PagerDuty | Warning  |
| Broadcast failure         | Slack + PagerDuty | Critical |
| Low wallet balance        | Slack             | Warning  |
| Insufficient funds        | PagerDuty         | Critical |

### Anchoring Certificate

```json
{
  "certificateId": "anch-cert-uuid",
  "orgProfileId": "org-uuid",
  "evidenceHash": "sha256-hex",
  "merkleProof": ["hash1", "hash2", "hash3"],
  "merkleRoot": "global-root-sha256",
  "bitcoinTxId": "btc-txid-hex",
  "blockHeight": 850000,
  "blockTimestamp": "2026-03-01T00:15:00Z",
  "confirmations": 6,
  "network": "mainnet",
  "verificationUrl": "https://blockstream.info/tx/{txid}",
  "generatedAt": "2026-03-01T01:00:00Z"
}
```

### Independent Verification

Anyone can verify an anchoring certificate:

1. Hash the original evidence → `evidence_hash`
2. Walk the Merkle proof → should produce `merkle_root`
3. Look up `bitcoin_txid` on any block explorer
4. Read OP_RETURN data from the transaction
5. Compare OP_RETURN data to `merkle_root`
6. If match → evidence existed before block timestamp and is unaltered

## Environment Variables

| Variable                | Description                                  | Required    |
| ----------------------- | -------------------------------------------- | ----------- |
| `BTC_KMS_KEY_ID`        | AWS KMS key ARN for HSM signing              | Prod only   |
| `BTC_WALLET_WIF`        | Bitcoin wallet WIF (fallback)                | Dev/test    |
| `BTC_NETWORK`           | `mainnet` or `testnet`                       | Yes         |
| `BTC_LOW_BALANCE_SATS`  | Low balance alert threshold (default: 10000) | No          |
| `BTC_STALL_HOURS`       | Hours before stall alert (default: 4)        | No          |
| `SLACK_WEBHOOK_URL`     | Slack alerts channel                         | Recommended |
| `PAGERDUTY_ROUTING_KEY` | PagerDuty for critical alerts                | Recommended |

## Compliance Value

| Claim                     | How Anchoring Proves It                                 |
| ------------------------- | ------------------------------------------------------- |
| Evidence integrity        | SHA-256 hash locked in Bitcoin blockchain               |
| Existence timestamp       | Block timestamp proves "existed before"                 |
| Non-repudiation           | Bitcoin's immutability prevents after-the-fact changes  |
| Independent verifiability | Any auditor can verify without Halogate's cooperation   |
| Chain of custody          | Merkle proof links specific evidence to specific anchor |
