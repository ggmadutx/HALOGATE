# HALOGATE CUSTOMER HELPDESK - OPERATION HARD-CAP

## 1. Introduction

Halogate enforces resource usage limits to optimize performance and protect our decentralized cloud infrastructure. This is referred to as **Operation Hard-Cap**.

## 2. Thresholds and Limits

As of April 2026, the following limits are enforced by our Neon DB triggers:

### Wallet Management

- **Essentials Plan**: Maximum of **1,000** monitored wallets.
- **Enterprise Plan**: Custom limits, typically starting at **10,000** wallets.
- **Enforcement**: Attempts to `INSERT` a new wallet address beyond your limit will result in a `WALLET_LIMIT_EXCEEDED` error.

### Compliance Frameworks

- **Essentials Plan**: Access to **1-3** core frameworks (e.g., SOC 2, GDPR, NDPA).
- **Enterprise Plan**: Unlimited framework enrollment.
- **Enforcement**: Attempts to activate a new framework beyond your entitlement will result in a `FRAMEWORK_LIMIT_EXCEEDED` error.

## 3. Upgrading Your Limits

If you encounter a resource limit error:

1. Review your current resource usage in **Settings > Billing**.
2. Contact your Partner Representative to upgrade to a higher tier.
3. Your limits will be automatically updated via our Stripe Webhook integration.

---

_Powered by Halogate Oracle Agent_
