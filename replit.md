# Halogate - Enterprise Privacy Compliance Platform

## Overview
Halogate is an enterprise privacy compliance platform for Web3 and blockchain companies. It automates global and blockchain-specific regulatory compliance using cryptographic proofs, advanced automation, and AI. The platform aims to establish the leading standard for privacy and trust within the Web3 ecosystem by providing automated regulatory updates and ensuring data integrity through scalable solutions, addressing the critical market need for secure, compliant, and automated data handling.

## User Preferences
-   **MANDATORY Multi-Tenant Isolation Rule**: Multi-tenant isolation and data cross-contamination prevention MUST be integrated in EVERY new implementation, build, or add-on. Security and privacy are of utmost importance.
-   **Persistence Requirements**: All frontend and backend data must be persisted to the PostgreSQL database. Never use in-memory storage or local storage for production data. Application state that needs to survive page refreshes or server restarts must be stored in the database. When building new features, always design the database schema first.
-   **Data & Seeding Preferences**: All components, sections, and pages must auto-seed with up-at-date, accurate data on first load. Regulatory updates must be accurately and expeditiously updated across the platform. Users should never see empty dashboards or "0 items" on first visit.
-   **Authenticity & Integrity Policy**: We do not lie, embellish, or mislead to appear larger or more established than we are. Never fabricate customer logos, testimonials, or case studies. Never claim user counts, customer numbers, or revenue figures we haven't achieved. Don't claim superiority over competitors without factual basis. Clearly distinguish what we do today vs. what we're building. Any demo data, sample reports, or placeholder content must be clearly labeled as such. Display certifications, audits, and badges only when actually achieved.
-   **MANDATORY UI Completeness Rule**: All UI elements with onClick handlers MUST have functional implementations. No dead buttons allowed.
-   **Content Publishing Rules**: Whitepapers must ONLY be listed on the Insights page (`/insights`). Blog posts must ONLY be listed on the Blog page (`/blog`). Cross-linking is acceptable.
-   **Operational Rules**: Always seed the relevant data immediately when creating or modifying any feature section. Update the Partner Portal Guide (`docs/partner-portal-guide.md`) when operational changes are made to the Partner Portal. Update the Admin Operations Manual (`docs/operations-manual-v1.0.md`) when operational changes are made to the Halogate Admin Portal.
-   **Automation-First Development Rule**: When building any process, feature, or operation, ALWAYS implement it as an automated workflow.
-   **MANDATORY Pre-Existing Error Remediation Rule**: All pre-existing errors of any type MUST be addressed and remediated when identified. No errors are to be ignored or deferred.
-   **MANDATORY Security Vulnerability Remediation Rule**: All Critical and High severity security vulnerabilities MUST be remediated immediately upon detection. No exceptions.
-   **MANDATORY Codebase Cleanliness & Navigability Rule**: The codebase must remain clean, optimized, and navigable at all times. Technical debt and structural degradation are not acceptable.
-   **MANDATORY Immutable Audit Logging Rule**: Every data mutation, authentication event, administrative action, and configuration change MUST produce a tamper-proof audit log entry.
-   **MANDATORY Change Management & Rollback Rule**: Every change to production systems must follow a documented approval workflow.
-   **MANDATORY Environment Separation Rule**: Development, testing, and production environments must be logically separated.
-   **MANDATORY Data Classification & Handling Rule**: All data must be classified by sensitivity level with corresponding handling rules.
-   **MANDATORY API Security & Input Validation Rule**: Every API endpoint must enforce authentication, authorization, input validation, and consistent response formatting.
-   **MANDATORY Incident Response & Breach Notification Rule**: A documented incident response plan must exist and be actionable.
-   **MANDATORY Third-Party & Dependency Risk Rule**: All third-party integrations, APIs, and dependencies must be inventoried and risk-assessed.
-   **MANDATORY Cryptographic Controls Rule**: All cryptographic operations must use industry-standard algorithms with documented key management lifecycle.
-   **MANDATORY Privacy by Design Rule**: Privacy must be embedded into every feature from inception, not added retroactively.
-   **MANDATORY Business Continuity & Data Recovery Rule**: Backup procedures, recovery objectives, and disaster recovery plans must be documented and tested.
-   **MANDATORY Continuous Audit Readiness Rule**: As we approach audit assessment, the Mandatory Rules Compliance Checker (`server/services/mandatoryRulesChecker.ts`) MUST be run and validated on every significant build. Target: 100% compliance (16/16 rules). Current: 100% (16/16) — all rules passing with 0 warnings. Results persisted in `mandatory_rules_runs` table. Pre-flight audit checker (`server/services/preFlightAuditChecker.ts`) with 19 checks must also pass.
-   **Security Posture**: All npm dependencies audited with 0 known vulnerabilities. CSP with unsafe-inline (nonce-based CSP incompatible with express.static/sendFile), tiered rate limiting, httpOnly/secure/sameSite cookies, Drizzle ORM parameterized queries, CSRF tokens, input sanitization.
-   **Table Empty States**: All dynamic data tables include empty state messages when no data exists, preventing confusing empty table bodies across all portals.

## System Architecture
Halogate uses a full-stack architecture designed for security, compliance automation, resilience, performance, and user experience, emphasizing multi-tenant isolation, data integrity, and automation-first development.

-   **Frontend**: Built with React 18, TypeScript, Wouter, TanStack React Query, shadcn/ui, and Tailwind CSS, adhering to Carbon Design principles. Features are categorized into Audit, Evidence, Consent, Automation, Blockchain, and Incident Hubs.
-   **Backend**: Node.js and Express, developed in TypeScript.
-   **Database**: PostgreSQL managed via Drizzle ORM.
-   **Compliance Automation**: Integrates modules for OCC Audit Program, ISO 27001, MiCA, DORA, CASP/ESMA, offering automated evidence hardening, auditor readiness workflows, control effectiveness rollups, and an AI compliance guide named Halo with live chat and regulatory citation extraction.
-   **Data Management**: Features tenant data portability, robust audit logging, and daily data integrity verification using blockchain anchors and hash verification.
-   **Security Hardening**: Encompasses multi-tenant isolation with `orgProfileId` scoping, route authentication, rate limiting, global audit logging, and Zod input validation. AI guardrails include `validateAIInput` for prompt-injection/jailbreak detection and PII, and `detectBias` for AI output.
-   **AI Trust Dashboard**: Calculates a Trust Score based on controls coverage, assessment, and low-risk ratio.
-   **Key Features**: Includes Incident Response, BCDR management, Policy Approval workflows, and Training Automation, with 33+ production-ready policy documents and 330+ policy templates.
-   **Regulatory Intelligence Layer (RIL)**: A "Virtual Compliance Officer" metadata system providing regulatory guidance, action steps, and citations across 65+ capabilities and 8 frameworks (GDPR, NDPA, POPIA, MiCA, DORA, EU AI Act, ISO 27001, Kenya DPA). Includes dynamic page titles, regulatory empty states, a Halo-Tip `GlossaryTerm` component, `ProTip` dismissible info-boxes, SEO helpers, framework-specific "Regulatory Why" mappings, and page-level metadata with `regulatoryID` and `auditLevel`.
-   **User Interface**:
    -   **Dashboard Views**: Consolidated Operations Hub presets with `ActionCard` pattern.
    -   **Customer Portal Navigation**: Persistent collapsible left sidebar, pinnable favorites, four strategic pillar navigation groups, and a "Browse All Features" MegaDrawer.
    -   **Dashboard "Today" View**: Personalized dashboard with health scores, streak counters, key metric cards, prioritized action items, and AI insights.
    -   **Feature Discoverability**: Universal command palette (Cmd/Ctrl+K) for portal-aware fuzzy search, recent page tracking, quick actions, and keyboard shortcuts (`?`).
    -   **Feature Hub** (`/features`): Two-level category navigation page with domain cards and "Recommended for You" section.
    -   **Jurisdiction Mapper** (`/global-market-access`): Interactive tool for selecting jurisdictions to show applicable frameworks and expansion pathways.
    -   **Cross-Border Market Access Engine** (`/cross-border-bridge`): `crossBorderEngine.ts` imports from `shared/regulatoryData.ts` (SSOT) — `FRAMEWORK_METADATA` built dynamically from `REGULATORY_FRAMEWORKS` (20 frameworks) + sovereignty extensions for 11 jurisdictions. `CONTROL_MAPPINGS` built from `CONTROL_MAPPINGS` in regulatoryData.ts (36 real cross-framework mappings) with auto-generated logic traces. BYOK panel wired to real `/api/byok/keys` API endpoint. Demo generators removed — replaced with production API integration. **Corridor Strategy Dictionary** (`BRIDGE_CORRIDORS`) with Source of Truth data for 3 corridors: Nigeria→EU (70%), US→EU (60%), Kenya→US (50%). **Gap Analysis Dashboard** (tab: `gap-analysis`): Three-zone visualization — Zone A: Compliance Pulse ring; Zone B: Framework Heatmap (green/yellow/red); Zone C: Automated Action Feed sorted by Financial Exposure (Risk = Likelihood x Impact x Jurisdiction Multiplier) with Agent Halo actions. Shared Controls Evidence Transfer Map with transferability badges. **Auditor Proof Engine** (tab: `audit-package`): Read-only Chain of Custody view with per-evidence Integrity Badges (green verified / red failed / amber pending), Jurisdiction Toggle (source/target filter), AI Validation Logic Traces with confidence scores and regulatory mapping reasoning, Bitcoin Anchor Proofs with mempool.space explorer links, SHA-256 hashes and Merkle roots. BYOK Heartbeat card fetches real key data from `/api/byok/keys` with graceful fallback. Tenant Isolation Proof card validates real RLS middleware state. Audit Snapshot creation generates time-limited shareable link and exportable JSON package. CrossBorderBridge VALID_TABS: `["control-mappings", "gap-analysis", "bridge-lifecycle", "audit-package"]`. `JURISDICTION_COUNTRIES` covers 12 countries (NG, ZA, KE, GH, MU, DE, FR, IE, NL, LU, US, GB) with framework assignments including VASP_Licensing, Travel_Rule, NG_SEC_VASP, ZA_FSCA, GH_DPA, MU_VAITOS. `BYOKConfig.keyAlgorithm` union includes `RSA-OAEP` and `ECDSA` alongside standard values. AuditorProofEngine derives sourceFrameworks/targetFrameworks from JURISDICTION_COUNTRIES with multi-country corridor aggregation (filter + dedupe).
    -   **Mechanical Essentials (Due-Diligence Standards)**:
        -   **Logic-Trace Documentation**: `CONTROL_MAPPINGS` (dynamically built from `shared/regulatoryData.ts` SSOT — 21+ cross-jurisdiction mappings) each carry a `LogicTrace` with recursive citations: `[SourceRef] -> [Commonality: X] -> [TargetRef] -> [Validation: Y]`. Logic traces auto-generated via `buildLogicTrace()` from real control mapping data. Visible in both CrossBorderBridge control mapping expansion and AuditorProofEngine evidence detail. `formatLogicTrace()` renders the chain. Solves the "Black Box" problem for AI accountability.
        -   **Framework Versioning & Regulatory Alerts**: `FRAMEWORK_METADATA` enhanced with `FrameworkVersion` (version string, effectiveDate, status: current/amended/superseded/invalidated, changelog, impactLevel), `supervisoryAuthority`, `sovereigntyZones`, and `dataResidencyRequired`. `REGULATORY_ALERTS` array with typed alerts (court_ruling, enforcement_action, version_update, adequacy_change) and `autoFlagBehavior` (green_to_yellow, yellow_to_red, no_change). `getCorridorAlerts()` / `getFrameworkAlerts()` filter helpers. Alert cards displayed in AuditorProofEngine.
        -   **Data Sovereignty Zones**: `SOVEREIGNTY_ZONES` dictionary mapping 8 zones (eu-west, eu-central, africa-west/east/south, us-east/west, international) to AWS regions and compliance regimes. Each framework in `FRAMEWORK_METADATA` declares its `sovereigntyZones[]` and `dataResidencyRequired` boolean. Sovereignty panel in AuditorProofEngine shows source/target zones with residency lock indicators.
    -   **ValidationGate**: A three-tier evidence pipeline (Deterministic Schema Match, AI Agent Peer Review, Professional Approval) before Bitcoin anchoring for audit provenance.
-   **Specialized Modules**:
    -   **Healthcare Module**: Healthcare Compliance Officer View, ePHI System Inventory, OCR Audit Simulation, Covered Entity Onboarding, and Breach Incident Management.
    -   **SEC/CFTC Joint Framework**: Token Launch Compliance page with SEC digital asset taxonomy, Howey Test analysis, CFTC designation tracking, and SEC registration path guidance.
-   **Code Organization**: Routes and server root files are organized into domain subdirectories (e.g., `server/ai/`, `server/automation/`).
-   **Design System**: Employs a three-layer design token system with CSS tokens, shared components, layout consistency, and WCAG accessibility.
-   **Auditor Workspace**: Evidence packages, audit control mappings, and audit export requests persisted in PostgreSQL.
-   **Validation & Scoring Engine**: Enhanced compliance scoring with a 6-factor formula, maturity level classification, trend delta analysis, and industry benchmarks.
-   **AI Autonomous Agents**: Five compliance agents (Breach Sentinel, Risk Assessment Engine, Control Drift Monitor, Policy Monitor, Vendor Risk Analyzer) utilize LLM-powered analysis.
-   **Compliance Autopilot** (`/compliance-autopilot`): Unified cockpit showing framework readiness, automation impact stats, and health overview.
-   **Operations Command Center** (`/operations-center`): Unified AI and automation dashboard with status cards, AI Action Queue, workflow progress, and quick actions panel.
-   **Cache Warming**: Lazy mode by default; startup warms global caches + top 5 most-active orgs. Other orgs warmed on first access.

## External Dependencies
-   **Database**: PostgreSQL
-   **Authentication**: Replit Auth
-   **E-Signature**: signNow (mock/sandbox mode)
-   **Email**: AWS SES
-   **AI Services**: OpenAI, Anthropic (via Replit integrations), AWS Bedrock, AWS Textract, AWS Comprehend
-   **AI Skills Library**: 33 custom skills, including multi-tenant isolation, 6 AI-powered compliance skills, and 6 cryptography skills.
-   **Cloud Services (AWS)**: AWS S3, AWS SES, AWS CloudFront, AWS Secrets Manager, AWS KMS, AWS WAF, AWS Macie, AWS GuardDuty, AWS Security Hub, AWS Config, AWS Inspector
-   **Blockchain**: Bitcoin-only anchoring architecture for daily batched OP_RETURN transactions.
-   **Payments**: Stripe (target provider — schema ready, integration pending)
-   **Monitoring**: Sentry (error tracking), PagerDuty (alerting)