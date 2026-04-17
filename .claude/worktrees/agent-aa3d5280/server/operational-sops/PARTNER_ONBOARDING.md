# SOP: Partner Onboarding

## Overview
This SOP defines the process for onboarding new channel partners into the Halogate ecosystem, ensuring unified infrastructure and resource enforcement.

## Automated Workflow
1.  **Application Submission**: Potential partners apply via the Partner Portal.
2.  **Tier Assignment**: Partners are assigned to a default tier (Essentials or Business Global).
3.  **Operation Hard-Cap Initialization**: 
    - Database triggers are automatically active for the partner's managed clients.
    - Resource limits are enforced at the PostgreSQL layer.
4.  **Stripe Connect Setup**:
    - Partners must complete Stripe Express onboarding to receive commissions.
    - Status is tracked via `stripeConnectedAccountId` in `reseller_partners`.

## Manual Intervention (Escalation)
-   **Resource Limit Overrides**: If a partner requires a custom limit, an admin must update the `org_profiles` entry for the client.
-   **KYC Failures**: Stripe onboarding issues must be handled via the Stripe Dashboard or Support Agent.

## Security Controls
-   **Org Isolation**: Every partner action must include the `orgProfileId` in the request header.
-   **Audit Logs**: Every onboarding step is recorded in the platform audit log.
