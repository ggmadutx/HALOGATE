# Anchoring Production Readiness Guide

This document outlines the steps required to transition the HALOGATE anchoring infrastructure from High-Fidelity Simulation to Live Production mode.

## 1. Environment Configuration

The system automatically toggles between `SIMULATION` and `LIVE` modes based on the presence of signing credentials.

### Bitcoin Anchoring

To enable live Bitcoin anchoring, set **one** of the following environment variables:

- `BTC_KMS_KEY_ID`: Preferred. The AWS KMS Key ARN used for HSM-based signing.
- `BTC_WALLET_WIF`: Fallback. A plain-text Wallet Import Format key (use only for low-security or development environments).

**Other Bitcoin Variables:**

- `BTC_NETWORK`: Set to `mainnet` or `testnet`.
- `BTC_STALL_HOURS`: Hours before a pending anchor is flagged as stalled (default: 4).
- `BTC_LOW_BALANCE_SATS`: Threshold for low-balance alerts (default: 10,000 sats).

### EVM Anchoring

To enable live EVM anchoring, set:

- `ETH_ANCHOR_PRIVATE_KEY`: The private key for the EVM funding wallet.
- `ETH_ANCHOR_RPC_URL`: The RPC endpoint for the target EVM network.

---

## 2. Infrastructure & Funding

### Wallet Funding

Live anchoring requires a pre-funded wallet.

1. **Bitcoin**: Send BTC to the address derived from your KMS key or WIF. (The `Anchoring Wallet Balance Check` job runs on the 25th of each month to warn of low balances).
2. **EVM**: Ensure the funding wallet has sufficient native tokens (e.g., ETH) for transaction fees.

### Permissions

Ensure the server has `kms:Sign` and `kms:GetPublicKey` permissions for the specified `BTC_KMS_KEY_ID`.

---

## 3. Monitoring & Alerts

The system is pre-configured with the following monitoring triggers:

- **Slack notifications**: Fired for successful anchors, fee ceiling breaches, and confirmations.
- **PagerDuty alerts**: Triggered for critical failures (insufficient funds, broadcast errors, or stalled anchors).

---

## 4. Verification Procedures

### Pre-Flight Check

Run the wallet balance check manually to ensure connectivity:

```bash
/usr/local/bin/node --env-file=.env node_modules/.bin/tsx -e "import { runWalletBalanceCheck } from './server/cron/bitcoinAnchoringJobs'; runWalletBalanceCheck();"
```

### Manual Anchor Trigger

To force a monthly anchor cycle (Tier 2) ahead of schedule:

```bash
/usr/local/bin/node --env-file=.env node_modules/.bin/tsx -e "import { bitcoinAnchoringService } from './server/services/bitcoinAnchoringService'; bitcoinAnchoringService.runAnchoringCycle();"
```

### Forensic Proof Extraction

Use the `evidence_verification_packages` table to extract complete forensic proofs for any anchored event. These packages contain the full Merkle path and the Bitcoin transaction reference.
