# HALOGATE V1 Module Architecture
# Domain-Driven Design (DDD) Module Map
# Generated: 2026-05-09

## Bounded Contexts

```
src/modules/
│
├── jurisdiction-mesh/          # Africa-EU-US Cross-Border Regulatory Mesh
│   ├── nodes.ts                # JurisdictionNode definitions (MU, EU, US, KE, ZA)
│   ├── edges.ts                # LicensingEdge relationships
│   ├── pathways.ts             # Recommended cross-border pathways
│   └── index.ts                # Public API surface
│
├── compliance-engine/          # MiCA / DORA / CASP / VASP Framework Automation
│   ├── mica/                   # MiCA Article 59-76 CASP authorization
│   ├── dora/                   # DORA ICT resilience & incident reporting
│   ├── casp-vasp/              # CASP/VASP licensing lifecycle
│   └── controls/               # Compliance control library & gap analysis
│
├── ai-agent/                   # Agentic AI Compliance Engine (neural.ts)
│   ├── ingestion/              # Regulatory document ingestion pipeline
│   ├── analysis/               # AI-driven gap analysis & recommendations
│   ├── orchestration/          # Autonomous agent workflow management
│   └── governance/             # AI system audit & bias testing
│
├── privacy-data/               # GDPR / Data Governance (Article 30 ROPA)
│   ├── dsar/                   # Data Subject Access Requests (30-day SLA)
│   ├── ropa/                   # Records of Processing Activities
│   ├── data-flow/              # Cross-border data flow mapping
│   └── consent/                # Consent management & cookie compliance
│
├── audit-evidence/             # Audit Readiness & Evidence Management
│   ├── packages/               # Audit evidence packaging & export
│   ├── trails/                 # Immutable audit log management
│   ├── certifications/         # ISO 27001, SOC 2, GDPR certifications
│   └── readiness/              # 2026 audit readiness scoring
│
├── blockchain-vasp/            # Web3 / Blockchain Compliance (V1 Scope)
│   ├── travel-rule/            # FATF Travel Rule VASP-to-VASP transfers
│   ├── wallet/                 # Wallet risk profiling & AML
│   ├── carf/                   # OECD CARF tax reporting
│   └── chain-evidence/         # Blockchain-anchored evidence attestation
│
└── reporting/                  # Sovereign Reporting & Export
    ├── regulatory/             # Regulatory report generation
    ├── audit/                  # Audit report builder
    └── dashboard/              # Compliance scoring & KPI dashboards

src/shared/
├── middleware/                 # withTenantRLS, withPlatformContext, BYOK
└── types/                      # Shared TypeScript interfaces
```

## V1 ↔ Module Mapping

| Capability                  | Module               | Status   |
|-----------------------------|----------------------|----------|
| Africa-EU-US Jurisdiction   | jurisdiction-mesh    | ✅ Active |
| MiCA CASP Authorization     | compliance-engine    | ✅ Active |
| DORA ICT Resilience         | compliance-engine    | ✅ Active |
| VASP/CASP Licensing         | compliance-engine    | ✅ Active |
| Agentic AI (neural.ts)      | ai-agent             | ✅ Active |
| GDPR DSAR (30-day SLA)      | privacy-data         | ✅ Active |
| ROPA / Data Flow Mapping    | privacy-data         | ✅ Active |
| Travel Rule (FATF)          | blockchain-vasp      | ✅ Active |
| CARF Tax Reporting          | blockchain-vasp      | ✅ Active |
| Audit Evidence Packages     | audit-evidence       | ✅ Active |
| Sovereign Reporting Engine  | reporting            | ✅ Active |
| Partner Portals             | — (v2_vault)         | 🔒 V2    |
| Security Training/LMS       | — (v2_vault)         | 🔒 V2    |
| AWS Marketplace             | — (v2_vault)         | 🔒 V2    |
| ZK Proof System             | — (v2_vault)         | 🔒 V2    |
| MDF / QBR / Reseller Ops   | — (v2_vault)         | 🔒 V2    |

## Design Principles

1. **Tenant Isolation First** — every query is scoped by `orgProfileId` via `withTenantRLS`
2. **Africa-EU-US Bridge** — jurisdiction mesh is the top-level routing concern
3. **AI-Native** — `neural.ts` is a first-class module, not a plugin
4. **Audit-Portable** — all evidence is exportable, hash-signed, and jurisdiction-tagged
5. **Zero-Downtime** — all migrations use CONCURRENTLY; no table rewrites in production
