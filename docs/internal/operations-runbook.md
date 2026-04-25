# HALOGATE INTERNAL OPS MANUAL (The 5-Person Runbook)

## 1. Project Overview

Halogate is an enterprise privacy compliance platform for Web3 and blockchain companies. We have shifted to a channel-partner-first GTM strategy with a flat 20% revenue-share model.

## 2. Operation Hard-Cap Architecture

We enforce resource limits at the database level using Neon RLS and BEFORE INSERT triggers.

### Resource Limits

- **Wallets**: Limited to 10,000 for standard tiers (Operation Hard-Cap).
- **Frameworks**: Limited by subscription tier (Essentials: 1-3, Enterprise: Unlimited).
- **Nodes**: Limited by jurisdictional mesh connectivity.

### Gating Logic

Triggers in Neon DB block `INSERT` operations if limits are exceeded.

- `tr_check_wallet_limit`: Checks `monitored_addresses` count.
- `tr_check_framework_limit`: Checks `org_readiness_paths` count.

## 3. Revenue Automation (Flat 20)

We use Stripe Connect to automate the 20% commission payouts to certified partners.

### Partner Setup

- All partners must be `is_certified_partner = true`.
- They must have a valid `stripe_connected_account_id`.
- The `commission_rate` is fixed at `0.20` (20%).

### Payout Flow

1. Customer pays invoice via Stripe.
2. Stripe Webhook triggers revenue routing.
3. 20% total revenue is immediately routed to the partner's Connected Account.

## 4. Support Triage (Zero-Touch)

The **Oracle Agent** handles Level 1 support by deflecting common queries to the Knowledge Base.

### Escalation Workflow

1. Oracle Agent fails to resolve.
2. Ticket is created in `support_tickets`.
3. Auto-assigned to internal staff based on `priority`.

---

_Last Updated: April 2026_
