# SOP: Commission Payouts (Flat 20)

## Overview
Halogate uses a "Flat 20" revenue sharing model. 20% of all gross revenue from a partner-sourced client is automatically shared with the partner.

## Payment Flow
1.  **Payment Collection**: Client pays via Stripe or Direct Invoice.
2.  **Commission Calculation**: System creates a `partner_commissions` record (Status: `pending`).
3.  **Automated Transfer**: 
    - `StripeService.transferCommission` is triggered by the billing system.
    - Commission is pushed to the partner's Connected Express Account.
4.  **Audit Trail**: The `paidAt` timestamp and Stripe Transfer ID are logged in the commission record.

## Error Handling (Retries)
-   **Transfer Failure**: If a transfer fails, the commission status remains `pending`.
-   **Manual Payout**: Admins can use the Partner Dashboard to re-trigger a payout.
-   **No Connected Account**: Partners must complete Stripe onboarding before any transfers occur.

## Compliance
-   **Data Protection**: Partner financial info is stored in Stripe, not Halogate's local DB.
-   **Auditability**: Every payment and transfer produces a tamper-proof audit log entry as required by Halogate security standards.
