# Halogate

**Compliance Operating System for Digital Asset Service Providers**

Halogate is the cross-border compliance OS for digital-asset businesses operating across **Africa, the EU, and the United States**. One platform maps regulatory obligations across MiCA, DORA, FSCA, NDPA, FATF Travel Rule, US federal/state regimes (CIRCIA, SEC Reg S-K Item 1.05, SEC Reg S-P 2024, GLBA, NY DFS Part 500), HIPAA, SOC 2, ISO 27001, and 100+ other frameworks — with cryptographic evidence, blockchain anchoring, and AI-driven automation built in.

Built for crypto exchanges, custodians, stablecoin issuers, payment service providers, fintech-adjacent banks, and the auditors and partners who serve them.

---

## Why Halogate

Digital-asset businesses operating across multiple jurisdictions typically need $50–200K consulting engagements just to reach licensing readiness. Halogate replaces that with a single, multi-tenant platform that:

- **Maps once, complies everywhere** — overlapping controls across MiCA, DORA, SOC 2, HIPAA, NDPA, etc. are deduplicated and tracked as a single piece of evidence.
- **Generates auditor-ready evidence packages** with SHA-256 content hashes, signed governance reports, and Bitcoin-anchored attestations.
- **Runs continuously, not annually** — five autonomous AI agents (Breach Sentinel, Risk Assessment Engine, Control Drift Monitor, Policy Monitor, Vendor Risk Analyzer) monitor posture and surface gaps in real time.

---

## Platform Highlights

### Compliance Coverage

- **112 active regulatory frameworks**, **2,800+ controls** — auto-seeded and kept current
- **Africa-EU-US cross-border mapping** as a first-class concept (not bolted on)
- **Regulatory Vault with pgvector RAG** — semantic search over primary legal text (MiCA, DORA, GDPR) with source citations on every AI-generated remediation

### Three Portals

- **Customer Portal** — compliance autopilot, evidence library, DSAR/incident workflows, framework readiness dashboards
- **Admin Portal** — multi-tenant operations, customer health, platform-wide observability
- **Partner Portal** — reseller management with tier-gating, MDF, QBR cadence, commissions, and partner legal hub

### AI & Automation

- **Griot AI** — multi-provider LLM orchestration with automatic fallback (OpenAI, Anthropic, AWS Bedrock)
- **Five autonomous compliance agents** running on schedule + event triggers
- **Neural Compliance Network** — anonymized cross-tenant pattern aggregation, morning briefings, and resolution-history learning
- **Monthly Governance Automation** — first of every month, all non-demo orgs receive a signed governance report (16 mandatory rules + audit readiness + evidence summary), persisted as evidence with SHA-256 content hashes

### Cryptographic & Blockchain Layer

- **Bitcoin-only anchoring** — daily batched OP_RETURN transactions for tamper-proof evidence chains
- **Crypto-shredding** — AES-256-GCM with envelope encryption and KMS-backed key destruction
- **Hash-chain integrity verification** — daily integrity jobs detect tampered evidence
- **Digital Signature Hub** — signNow integration for policy approvals and audit attestations

### Blockchain-Native Compliance

- MiCA authorization readiness workflows
- Travel Rule (IVMS101) message generation, multi-protocol
- Stablecoin reserve attestation (Merkle proofs + on-chain publishing)
- DORA ICT risk register and resilience drills
- VASP licensing tracker with AML maturity scoring
- Smart contract audit prep + DAO governance compliance

---

## Audit Readiness

Halogate is preparing for **SOC 2 Type I** (target Q3 2026, Halogate's own platform). Current internal readiness self-assessment: **95% ready**.

Audit posture lives in `docs/audit-package/` and includes:

- 44 GOV documents + 15 signed policies
- Signed governance reports (Jan/Feb/Mar 2026 backfilled)
- 12-test PII/secret log-sanitizer regression suite (CC7.2)
- Formal Drizzle migrations for every persistent table (no inline `CREATE TABLE` bootstrap)
- Tenant isolation enforced via PostgreSQL RLS (migration `007_enforce_tenant_rls.sql`)

---

## Tech Stack

| Layer      | Technology                                                                       |
| ---------- | -------------------------------------------------------------------------------- |
| Frontend   | React 18, TypeScript, Vite, Tailwind, shadcn/ui, TanStack Query v5, wouter       |
| Backend    | Node.js 20, Express, TypeScript (ESM)                                            |
| Database   | PostgreSQL with Drizzle ORM (Neon-compatible)                                    |
| Auth       | Replit Auth (OpenID Connect) + SAML federation                                   |
| AI         | OpenAI GPT-4o, Anthropic Claude, AWS Bedrock, AWS Textract, AWS Comprehend       |
| Email      | AWS SES (with Resend integration)                                                |
| Storage    | AWS S3 + Replit Object Storage                                                   |
| Security   | AWS KMS, Secrets Manager, WAF, Macie, GuardDuty, Security Hub, Config, Inspector |
| Blockchain | Bitcoin Core (OP_RETURN anchoring)                                               |
| Antivirus  | ClamAV (real-time file scanning)                                                 |
| Monitoring | Sentry, PagerDuty                                                                |
| Payments   | Stripe (schema ready, integration in progress)                                   |

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ (or a Neon / Replit-managed Postgres URL)
- ClamAV (optional in dev — `scripts/start-with-clamav.sh` handles setup)

### Installation

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Set DATABASE_URL, SESSION_SECRET, ENCRYPTION_KEY, EVENT_BUS_SECRET, GEMINI_API_KEY, etc.

# Sync Drizzle schema to the database
npm run db:push

# Start the dev server (Express + Vite on the same port, with ClamAV)
npm run dev
```

The application runs on `http://localhost:5000`.

### Required Environment Variables

| Variable                                                  | Purpose                                                 |
| --------------------------------------------------------- | ------------------------------------------------------- |
| `DATABASE_URL`                                            | PostgreSQL connection string                            |
| `SESSION_SECRET`                                          | Express session secret (≥32 chars)                      |
| `ENCRYPTION_KEY`                                          | Stable key for sealed-secret crypto (≥32 chars)         |
| `EVENT_BUS_SECRET`                                        | Webhook signature secret (≥32 chars)                    |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` | At least one LLM provider                               |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`             | For SES, S3, KMS, Bedrock                               |
| `HALOGATE_ORG_ID`                                         | Internal org ID (for Halogate's own compliance posture) |

---

## Project Structure

```
├── client/                          # React frontend
│   └── src/{components,pages,hooks,lib}/
├── server/                          # Express backend (ESM TypeScript)
│   ├── routes.ts                    # API surface
│   ├── routes/                      # Per-domain route modules
│   ├── services/                    # Domain services (Burn-in, Griot, Neural, RTA, …)
│   ├── compliance-controls/         # Authoritative control libraries (US, Africa, EU)
│   ├── seeds/                       # Seed orchestrator + per-domain seeders
│   ├── cron/                        # Monthly governance, epistemic resilience, etc.
│   ├── logging/                     # Audit + PII sanitizer
│   └── lib/piiMasking.ts            # Centralized PII/secret masking (CC7.2)
├── shared/schema/                   # Drizzle schema (split by domain)
├── db/migrations/                   # Hand-written SQL migrations
├── docs/
│   ├── audit-package/               # SOC 2 readiness assessment + evidence
│   ├── legal/contracts/             # MSA, DPA, SLA templates
│   └── operations-manual-v1.0.md
├── policies/                        # 15 signed compliance policies
└── scripts/                         # start-with-clamav, security-scan, ssl-check, …
```

---

## API Overview

### Authentication

- `GET /api/auth/user` — current user
- `GET /api/login` / `GET /api/logout` — OIDC flow
- SAML SSO endpoints under `/api/saml/*`

### Compliance Core

- `GET /api/controls` — control library (filtered by org + framework)
- `GET /api/policies` — policy registry
- `GET /api/dsars` — data subject access requests
- `GET /api/incidents` — security/privacy incidents
- `GET /api/evidence` — evidence library

### Remediation Lifecycle

- `GET|POST|PATCH /api/remediation-plans` — full CRUD with approval workflow
- `GET|POST|PATCH /api/remediation-tasks` — task-level tracking
- AI-generated plans include `regulatoryCitations` from the regulatory vault

### Subprocessor Registry

- `POST /api/subprocessor-registry/subscribe` — subscribe to change notices
- `POST /api/subprocessor-registry/object` — file an objection
- Backed by Drizzle schema (no inline DDL); migration `009_add_subprocessor_registry_tables.sql`

---

## Security & Compliance Posture

- **Multi-tenant isolation** is a mandatory rule across every route, query, cache, and background job. Enforced by PostgreSQL RLS + application-layer `orgProfileId` scoping.
- **Role-based access control** with 10 compliance-aware roles.
- **Four-level data classification** (Public / Internal / Confidential / Restricted).
- **Crypto-shredding** for secure data erasure.
- **Circuit breaker patterns** across 86+ external integrations with auto-recovery.
- **Role-specific contact routing**: `security@`, `privacy@`, `dpo@`, `legal@`, `billing@`, `sales@`, `partners@`, `compliance@`. Generic `support@` reserved for the SLA support channel.
- **Vulnerability disclosure**: see `SECURITY.md` for our coordinated disclosure policy. Report security issues to `security@halogate.io`.

---

## Authenticity Policy

We do not fabricate metrics, customer logos, testimonials, or claims. Demo data and sample reports are clearly labeled. Certifications and audits are displayed only when actually achieved.

---

## License

Proprietary — All rights reserved. © Halogate.

---

## Contact

| Topic                   | Contact                |
| ----------------------- | ---------------------- |
| Sales & demos           | sales@halogate.io      |
| Partner program         | partners@halogate.io   |
| Security disclosures    | security@halogate.io   |
| Privacy / DSAR          | privacy@halogate.io    |
| Data Protection Officer | dpo@halogate.io        |
| Legal & contracts       | legal@halogate.io      |
| Compliance & audit      | compliance@halogate.io |
| Billing                 | billing@halogate.io    |
| General support         | support@halogate.io    |
