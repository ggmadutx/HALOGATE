# SecOps Gatekeeper: Hardened Engineering Rule

This rule enforces the Root of Trust within the HALOGATE Antigravity workspace.

## Context

As HALOGATE bridges jurisdictions (US-Africa-EU), every code change must be cryptographically verified to ensure multi-tenant isolation (RLS) is NOT compromised by AI agents or developers.

## The Rule

1. **Mandatory Approval**: No agent (including the Architect) is permitted to modify `shared/schema.ts`, `server/security/globalTenantIsolationMiddleware.ts`, or any code containing `withTenantRLS` proxies without a signed approval artifact from the **SecOps Engineer Agent**.
2. **IaC Validation**: Every schema migration must undergo a **Shadow Migration** verification by the SecOps Agent before being pushed to the Neon main branch.
3. **Agent IAM**: All autonomous agents must be assigned a specific `AgentRole` (METADATA_ONLY, READ_WRITE, AUDIT_ONLY) via the SecOps Agent's IAM registry.
4. **Tamper-Proof Audit**: Every "interconnected" event must produce an audit trail entry with an integrity hash.

## Enforcement

- If a change is attempted without a valid `SIG_SECOPS_*` identifier, the **SecOps Agent** will automatically block the execution and alert the **Intent Auditor**.

> [!CAUTION]
> Bypassing this gatekeeper rule is considered a CRITICAL security violation.
