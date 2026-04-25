# Rule: Interconnectivity & Predictive Compliance

All capabilities within the HALOGATE platform must adhere to the **Neural Compliance Network** architecture.

## 1. The PredictiveObserver Protocol

Every service or capability that performs a write operation to the database (Mutation) MUST implement the `PredictiveObserver` interface logic.

### Requirements:

- **Event Emission:** Every 'Write' must emit a `CROSS_BORDER_SIGNAL` via the `CrossPortalEventService`.
- **Shadow Audit Trigger:** The emission must include the `sourceControlId` and `orgProfileId`.
- **Cross-Border Impact Check:** The system must automatically scan the `Global_Compliance_Mapping` KI (or `crossFrameworkMappings` table) to identify downstream impacts.

## 2. Constraints & Enforcement

- **Data Isolation:** Interconnectivity must occur at the logic layer, NOT the data layer. RLS and BYOK must remain the primary enforcement for data-at-rest. Use the `SharedContextObject` for cross-jurisdictional signaling.
- **Silo Prevention:** No capability is allowed to save data without checking for 'Downstream Regulatory Impact'.
- **Automation:** Critical and High severity signals must trigger automated remediation tasks or alerts in linked jurisdictions.

## 3. Example Workflow

If a user updates a 'Data Retention' policy in the **US Portal**:

1. The **US_Capability** emits `DELETION_POLICY_UPDATED`.
2. The **PredictiveObserver** identifies links to **GDPR Art 17** and **NDPA Art 34**.
3. The **Oracle Agent** flags these controls in the EU and Africa portals for immediate review.
