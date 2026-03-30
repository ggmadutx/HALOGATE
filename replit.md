# Halogate - Enterprise Privacy Compliance Platform

## Overview
Halogate is an enterprise privacy compliance platform for Web3 and blockchain companies, designed to automate global and blockchain-specific regulatory compliance using cryptographic proofs, advanced automation, and AI. Its primary purpose is to establish the leading standard for privacy and trust within the Web3 ecosystem by providing automated regulatory updates and ensuring data integrity through scalable solutions. The platform addresses the critical market need for secure, compliant, and automated data handling in the evolving regulatory landscape.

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
-   **Regulatory Intelligence Layer (RIL)**: Full "Virtual Compliance Officer" metadata system across all 65+ capabilities. (1) `usePageTitle` hook auto-sets `document.title` using `[Feature] | [Portal] | HaloGate` convention + injects `<meta name="description">` from pageIndex. (2) `RegulatoryEmptyState` component replaces generic "No data" messages with regulatory-focused guidance, action steps, and regulation citations. (3) **Halo-Tip** `GlossaryTerm` component: dotted-underline tooltip with Definition + Citation + Status badge ("Anchored" green / "Pending" amber) for 40+ regulatory terms across 8 frameworks (GDPR, NDPA, POPIA, MiCA, DORA, EU AI Act, ISO 27001, Kenya DPA) from `glossary.ts`. Applied to page headers on DSAR, RoPA, Evidence Hub, MiCA/DORA Hub, Vendor Management, Breach Management, Incidents, Data Inventory, Privacy Assessment Suite. (4) `ProTip` dismissible info-boxes on high-stakes pages (blockchain anchoring, RoPA legal basis). (5) `applySEO()` shared helper for consistent OG/Twitter meta tags on public pages. (6) `regulatoryTerms.ts`: Framework-specific "Regulatory Why" mappings with citation and risk text for every major capability. (7) Page-level metadata: `regulatoryID` (e.g. "HG-PRIV-DSAR") and `auditLevel` (Critical/High/Medium/Low) fields on all customer portal page entries in `pageIndex.ts`. (8) Enriched page descriptions in pageIndex with regulatory article citations (e.g., "GDPR Art. 30", "POPIA § 19", "DORA Art. 28–44"). Files: `client/src/hooks/usePageTitle.ts`, `client/src/components/ui/RegulatoryEmptyState.tsx`, `client/src/components/ui/GlossaryTerm.tsx`, `client/src/components/ui/ProTip.tsx`, `client/src/lib/glossary.ts`, `client/src/lib/regulatoryTerms.ts`, `client/src/lib/seoMeta.ts`, `client/src/lib/pageIndex.ts`.

## System Architecture
Halogate employs a full-stack architecture prioritizing security, compliance automation, resilience, performance, and user experience, with a strong focus on multi-tenant isolation, data integrity, and automation-first development.

-   **Frontend**: React 18, TypeScript, Wouter, TanStack React Query, shadcn/ui, Tailwind CSS (Carbon Design principles). Features are organized into Audit, Evidence, Consent, Automation, Blockchain, and Incident Hubs.
-   **Backend**: Node.js and Express, written in TypeScript.
-   **Database**: PostgreSQL managed via Drizzle ORM.
-   **Compliance Automation**: Includes modules for OCC Audit Program, ISO 27001, MiCA, DORA, CASP/ESMA, featuring automated evidence hardening, auditor readiness workflows, control effectiveness rollups, and integration with various regulatory frameworks. An AI compliance guide, Halo, offers live chat with regulatory citation extraction.
-   **Data Management**: Supports tenant data portability, robust audit logging, and daily data integrity verification using blockchain anchors and hash verification.
-   **Security Hardening**: Implements multi-tenant isolation with `orgProfileId` scoping, route authentication, rate limiting, global audit logging, and Zod input validation. AI guardrails include `validateAIInput` for prompt-injection/jailbreak detection and PII, and `detectBias` for AI output.
-   **AI Trust Dashboard**: Provides a Trust Score based on controls coverage, assessment, and low-risk ratio.
-   **Key Features**: Incident Response, BCDR management, Policy Approval workflows, and Training Automation. Includes 33+ production-ready policy documents and 330+ policy templates across 15+ frameworks.
-   **User Interface**:
    -   **Dashboard Views**: Six consolidated Operations Hub presets utilize an `ActionCard` pattern.
    -   **Customer Portal Navigation**: Features a persistent collapsible left sidebar with quick access items, pinnable favorites, four strategic pillar navigation groups, and a "Browse All Features" MegaDrawer.
    -   **Dashboard "Today" View**: A redesigned focused dashboard with personalized greetings, health scores, streak counters, key metric cards, prioritized action items, and AI insights.
    -   **Feature Discoverability**: A universal command palette (Cmd/Ctrl+K) offers portal-aware fuzzy search, recent page tracking, and quick actions. Keyboard shortcuts (`?` key) provide portal-specific navigation sequences.
    -   **Feature Hub** (`/features`): A two-level category navigation page with domain cards and "Recommended for You" section.
    -   **Landing Page Structure**: Follows a specific section order (Hero → Stats Bar → Personas → How It Works → Features → Free Tools → Proof of Deletion → OCC Banner → Trust Signals → Final CTA) with a focus on cross-border compliance intelligence.
    -   **Jurisdiction Mapper** (`/global-market-access`): An interactive tool for selecting 7 jurisdictions (US, EU, Mauritius, South Africa, Kenya, Nigeria, Rwanda) to show applicable frameworks, shared controls, and recommended expansion pathways.
    -   **Cross-Border Market Access Engine** (`/cross-border-bridge`): Centralized `crossBorderEngine.ts` utility with 18 control mappings across 8 frameworks (GDPR, MiCA, DORA, EU AI Act, POPIA, NDPA, Kenya DPA, ISO 27001). Source/target corridor selector surfaces equivalent, overlapping, conflicting controls and gaps with evidence reusability indicators. Sidebar "Market Access Engine" group consolidates all cross-border tools.
    -   **ValidationGate** (AI Verification Hub tab): Three-tier evidence pipeline — (A) Deterministic Schema Match, (B) AI Agent Peer Review with confidence scoring and regulatory citations, (C) Professional Approval — before Bitcoin anchoring. Full audit provenance trace with logic references.
-   **Specialized Modules**:
    -   **Healthcare Module**: Includes Healthcare Compliance Officer View, ePHI System Inventory, OCR Audit Simulation, Covered Entity Onboarding, and Breach Incident Management.
    -   **SEC/CFTC Joint Framework**: A Token Launch Compliance page with SEC digital asset taxonomy, Howey Test analysis, CFTC designation tracking, and SEC registration path guidance.
-   **Code Organization**: Routes in `server/routes/` and server root `.ts` files are organized into domain subdirectories (e.g., `server/ai/`, `server/automation/`).
-   **Design System**: Utilizes a three-layer design token system with CSS tokens, shared components, layout consistency, and WCAG accessibility.
-   **Auditor Workspace**: Evidence packages, audit control mappings, and audit export requests are persisted in PostgreSQL tables.
-   **Validation & Scoring Engine**: Enhanced compliance scoring with a 6-factor formula, maturity level classification, trend delta analysis, and industry benchmarks.
-   **AI Autonomous Agents**: Five compliance agents (Breach Sentinel, Risk Assessment Engine, Control Drift Monitor, Policy Monitor, Vendor Risk Analyzer) use LLM-powered analysis via `server/services/agentLLMService.ts` with Anthropic SDK, caching, rate limiting, and graceful fallback.
-   **Compliance Autopilot** (`/compliance-autopilot`): A unified cockpit merging Guidance Center, Readiness Paths, and Automation Hub, showing framework readiness, automation impact stats, and health overview.
-   **Operations Command Center** (`/operations-center`): A unified AI and automation dashboard with status cards, AI Action Queue, workflow progress, and quick actions panel.
-   **Cache Warming**: Lazy mode by default; startup warms global caches + top 5 most-active orgs. Other orgs warmed on first access via `ensureOrgCacheWarmed()`.

## External Dependencies
-   **Database**: PostgreSQL
-   **Authentication**: Replit Auth
-   **E-Signature**: signNow (mock/sandbox mode)
-   **Email**: AWS SES
-   **AI Services**: OpenAI, Anthropic (via Replit integrations), AWS Bedrock, AWS Textract, AWS Comprehend
-   **AI Skills Library**: 33 custom skills, including multi-tenant isolation, 6 AI-powered compliance skills, and 6 cryptography skills.
-   **Cloud Services (AWS)**: AWS S3, AWS SES, AWS CloudFront, AWS Secrets Manager, AWS KMS, AWS WAF, AWS Macie, AWS GuardDuty, AWS Security Hub, AWS Config, AWS Inspector
-   **Blockchain**: Bitcoin-only anchoring architecture for daily batched OP_RETURN transactions.
-   **Monitoring**: Sentry (error tracking), PagerDuty (alerting)