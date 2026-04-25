# Jurisdiction Mesh Architecture

## Overview

The Jurisdiction Mesh is a sovereign-tier routing and data residency enforcement layer designed for the 2026 global regulatory landscape. It ensures that sensitive compliance data, cryptographically-verified evidence, and audit trails are stored and processed within specific sovereign boundaries (e.g., Africa, EU, US).

## Core Components

### 1. Residency Fields

Every high-risk table (Audit Logs, Evidence Vault, ROPA Records) includes mandatory residency metadata:

- `jurisdiction_id`: UUID/String identifying the specific legal jurisdiction.
- `sovereign_region`: Enum/String identifying the broader sovereign block (e.g., `AFRICA_SOVEREIGN`, `EU_GDPR_ZONE`, `US_DOMESTIC`).

### 2. Residency Guard Middleware

The `residencyGuard` middleware intercepts API requests and validates that the actor's jurisdiction matches the data they are attempting to access. It enforces cross-border transfer restrictions at the network boundary.

### 3. Jurisdiction Mesh Service

A consolidated service layer (`server/routes/jurisdictionMesh.ts`) that handles:

- Regional compliance control mapping.
- Sovereign-tier routing logic.
- Jurisdictional readiness scoring.

## Data Flow

```mermaid
graph TD
    Client[Client Request] --> Guard[Residency Guard Middleware]
    Guard --> Mesh[Jurisdiction Mesh Service]
    Mesh --> DB[(PostgreSQL + RLS)]
    DB -- "Filtered by sovereign_region" --> Mesh
    Mesh -- "Jurisdiction-Specific Context" --> Client
```

## Audit Readiness

To satisfy SOC 2 CC6.1, the Jurisdiction Mesh provides:

- **Proof of Residency**: Automated reports showing the distribution of records across regions.
- **Isolation Evidence**: Integrity drills that verify no cross-tenant or cross-border data leakage has occurred.
- **Sovereign Controls**: Regional subfolders in `server/compliance-controls/` providing localized rule enforcement.

## Remediation & Hardening

The `schemaHardening.ts` script ensures that all jurisdictional indexes are optimized as **Partial Indexes**, ensuring high performance even with massive regional datasets while maintaining strict isolation.
