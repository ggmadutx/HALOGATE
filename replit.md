# Halogate - Enterprise Privacy Compliance Platform

## Overview
Halogate is an enterprise privacy compliance platform for Web3 and blockchain companies. It automates global and blockchain-specific regulatory compliance using cryptographic proofs, advanced automation, and AI. The platform aims to be the leading standard for privacy and trust in the Web3 ecosystem, providing automated regulatory updates and ensuring data integrity with innovative, scalable solutions. The business vision is to become the leading standard for privacy and trust in the Web3 ecosystem, addressing a significant market need for automated, secure, and compliant data handling in a rapidly evolving regulatory landscape.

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
Halogate employs a full-stack architecture designed for security, compliance automation, resilience, performance, and optimal user experience, emphasizing multi-tenant isolation, data integrity, and automation-first development.

-   **Frontend**: React 18, TypeScript, Wouter, TanStack React Query, shadcn/ui, Tailwind CSS (Carbon Design principles). Features are consolidated into 6 major hubs: Audit, Evidence, Consent, Automation, Blockchain, and Incident Hubs.
-   **Backend**: Node.js and Express, written in TypeScript.
-   **Database**: PostgreSQL managed via Drizzle ORM.
-   **Compliance Automation**: Modules for OCC Audit Program, ISO 27001, MiCA, DORA, CASP/ESMA. Features automated evidence hardening, auditor readiness workflows, control effectiveness rollups, and integration with various regulatory frameworks. Halo (AI compliance guide) offers live AI chat with regulatory citation extraction and deep-linking, covering African regulations with 106 controls across 8 frameworks.
-   **Data Management**: Tenant data portability, robust audit logging, and daily data integrity verification with blockchain anchors and hash verification.
-   **Security Hardening**: Multi-tenant isolation with `orgProfileId` scoping, route authentication, rate limiting, global audit logging, and Zod input validation.
-   **AI Guardrails**: `validateAIInput` for prompt-injection/jailbreak detection and PII, `detectBias` for AI output.
-   **AI Trust Dashboard**: Provides a Trust Score based on controls coverage, assessment, and low-risk ratio across all portals.
-   **Feature Completeness**: Incident Response, BCDR management, Policy Approval workflows, and Training Automation.
-   **Policy Documents**: 33+ production-ready policy documents and 330+ policy templates across 15+ frameworks (GDPR, ISO 27001, SOC 2, HIPAA, MiCA, DORA, NIS2, PCI DSS, CCPA, AI Governance).
-   **Dashboard Views**: 6 consolidated Operations Hub presets with `ActionCard` pattern pulling real data.
-   **Customer Portal Navigation**: Persistent collapsible left sidebar (`CustomerSidebar.tsx`) with pinnable favorites, 6 nav groups, icon-only collapsed mode, "Browse All Features" MegaDrawer, and user profile dropdown.
-   **Dashboard "Today" View**: Redesigned focused dashboard with personalized greeting, SVG health score ring, streak counter, 5 key metric cards, prioritized action items, collapsible journey progress, AI insights summary, and floating Quick Actions FAB.
-   **Feature Discoverability**: Universal command palette (Cmd/Ctrl+K) via `CommandInterface.tsx` with `pageIndex.ts` (120+ pages across 3 portals), portal-aware fuzzy search, recent page tracking, section-grouped results, and cross-portal search toggle. `RecentPagesBar` and `FeatureDiscoveryBar` components. Command palette includes 22 portal-aware quick actions. `KeyboardShortcuts` overlay (`?` key) with portal-specific `g+key` navigation sequences.
-   **Feature Hub** (`/features`): Two-level category navigation page with domain cards and "Recommended for You" section.
-   **Landing Page Structure**: `LandingDatabox.tsx` uses `PublicLayout`. Section order: Hero → Stats Bar → Personas → How It Works → Features → Free Tools → Proof of Deletion → OCC Banner → Trust Signals → Final CTA. Repositioned for cross-border compliance intelligence (YC S26 wedge): hero leads with "Your company crosses borders. Your compliance should too." Dashboard mockup shows jurisdiction-level compliance (Nigeria/EU/South Africa/Kenya). Personas target cross-border fintechs and digital asset companies. Free tools lead with Jurisdiction Mapper linking to `/global-market-access`.
-   **Jurisdiction Mapper** (`/global-market-access`): "Where Do You Operate?" interactive front door with 7-jurisdiction selector (US, EU, Mauritius, South Africa, Kenya, Nigeria, Rwanda). Shows applicable frameworks, shared controls, cross-border connections, and recommended expansion pathways per selection. 7-node mesh topology SVG with Africa cluster. Africa Bridge tab with 5 country cards (MU, ZA, KE, NG, RW). Client mesh helpers: `getFrameworksForJurisdictions`, `getOverlappingFrameworks`, `getApplicablePathways`, `getEdgesBetweenJurisdictions`. Regulatory data current through 2025-2026 (GAID Sep 2025, Kenya VASP Act, POPIA Apr 2025 amendment, MiCA 130+ authorisations, DORA Mar 2026, EU AI Act Aug 2026).
-   **Healthcare Module**: Healthcare Compliance Officer View with ePHI System Inventory, OCR Audit Simulation, Covered Entity Onboarding, and Breach Incident Management.
-   **SEC/CFTC Joint Framework (Release 33-11412)**: Token Launch Compliance page implements SEC 5-category digital asset taxonomy, Howey Test analysis, CFTC designation tracking, SEC registration path guidance, and SEC↔MiCA Cross-Framework Mapping.
-   **RCSA Templates**: 15+ RCSA template files.
-   **Route and Server Organization**: Routes in `server/routes/` and server root .ts files organized into domain subdirectories (e.g., `server/ai/`, `server/automation/`).
-   **Design System**: Three-layer design token system (CSS tokens + shared components, layout consistency, WCAG accessibility). Consistent `h-14` headers, `backdrop-blur`, `bg-muted/30` content area differentiation, and `animate-in fade-in` page entrance animations. Global `prefers-reduced-motion: reduce` disables animations.
-   **Auditor Workspace DB Persistence**: Evidence packages, audit control mappings, and audit export requests are fully persisted in PostgreSQL tables: `evidence_packages`, `audit_control_mappings`, `audit_export_requests`.
-   **Validation & Scoring Engine**: Enhanced compliance scoring with a 6-factor formula, maturity level classification, trend delta analysis, and real industry benchmarks. Data quality validator (`server/services/dataQualityValidator.ts`).
-   **AI Autonomous Agents LLM Upgrade**: All 5 autonomous compliance agents (Breach Sentinel, Risk Assessment Engine, Control Drift Monitor, Policy Monitor, Vendor Risk Analyzer) use LLM-powered analysis via `server/services/agentLLMService.ts` with Anthropic SDK (claude-sonnet-4-5), caching, rate limiting, and graceful fallback.
-   **Operations Command Center** (`/operations-center`): Unified AI & automation dashboard with four quadrants: status cards, AI Action Queue, workflow progress, and quick actions panel. AI Activity Banner on relevant pages.
-   **Shared Utilities**: `client/src/lib/workflowUtils.ts`, `client/src/lib/apiUtils.ts`, `client/src/components/ui/content-skeleton.tsx`.
-   **Cache Warming**: Lazy mode by default; startup warms global caches + top 5 most-active orgs. Other orgs warmed on first access via `ensureOrgCacheWarmed()`.

## External Dependencies
-   **Database**: PostgreSQL
-   **Authentication**: Replit Auth
-   **E-Signature**: signNow (mock/sandbox mode)
-   **Email**: AWS SES
-   **AI Services**: OpenAI, Anthropic (via Replit integrations), AWS Bedrock, AWS Textract, AWS Comprehend
-   **AI Skills Library**: 33 custom skills including `multi-tenant-isolation`, 6 AI-powered compliance skills, and 6 cryptography skills.
-   **Cloud Services (AWS)**: AWS S3, AWS SES, AWS CloudFront, AWS Secrets Manager, AWS KMS, AWS WAF, AWS Macie, AWS GuardDuty, AWS Security Hub, AWS Config, AWS Inspector
-   **Blockchain**: Bitcoin-only anchoring architecture for daily batched OP_RETURN transactions.
-   **Monitoring**: Sentry (error tracking), PagerDuty (alerting)

## Database Maintenance
-   **Total tables**: 686 (PostgreSQL via Drizzle ORM)
-   **Synthetic Monitoring**: DB-backed via `synthetic_monitoring_results` table (cleanup: daily 3 AM, 30-day retention)
-   **Jurisdiction Mesh**: 6 tables (`jurisdiction_nodes`, `licensing_edges`, `market_access_pathways`, `pathway_steps`, `jurisdiction_framework_applicability`, `cross_framework_mappings`) with 8 custom enums
-   **Automated Cleanup Jobs** (registered in `server/index.ts` Phase 3):
    -   `synthetic-monitoring-cleanup`: 3:00 AM daily, removes monitoring results > 30 days
    -   `notification-cleanup`: 3:30 AM daily, removes notifications > 30 days (prevents 900K+ row bloat)
    -   `session-cleanup`: 4:00 AM daily, removes expired sessions
-   **Total scheduled jobs**: 39+ via UnifiedJobScheduler