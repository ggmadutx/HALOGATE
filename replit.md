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
-   **Security Posture**: All npm dependencies audited with 0 known vulnerabilities. CSP with nonces, tiered rate limiting, httpOnly/secure/sameSite cookies, Drizzle ORM parameterized queries, CSRF tokens, input sanitization.
-   **Table Empty States**: All dynamic data tables include empty state messages when no data exists, preventing confusing empty table bodies across all portals.

## System Architecture
Halogate employs a full-stack architecture designed for security, compliance automation, resilience, performance, and optimal user experience.
-   **Frontend**: Built with React 18, TypeScript, Wouter for routing, TanStack React Query for data fetching, shadcn/ui for components, and Tailwind CSS for styling, adhering to Carbon Design principles. Features consolidated into 6 major hubs with tabbed navigation: Audit, Evidence, Consent, Automation, Blockchain, and Incident Hubs.
-   **Backend**: Developed using Node.js and Express, written in TypeScript.
-   **Database**: PostgreSQL is used for all data persistence, managed through Drizzle ORM.
-   **Key Architectural Principles**: Emphasis on multi-tenant isolation, data integrity, automation-first development, and building toward SOC 2, ISO 27001, GDPR, and MiCA compliance readiness.
-   **Compliance Automation**: Includes modules for OCC Audit Program, ISO 27001, MiCA, DORA, and CASP/ESMA compliance. Features automated evidence hardening, auditor readiness workflows, control effectiveness rollups, and integration with various regulatory frameworks. The Compliance Copilot offers live AI chat with regulatory citation extraction and deep-linking. Covers African regulations with 106 controls across 8 frameworks.
-   **Data Management**: Implements tenant data portability for structured exports and robust audit logging. Daily data integrity verification jobs ensure evidence chain integrity with blockchain anchors and hash verification.
-   **Security Hardening**: Includes multi-tenant isolation with `orgProfileId` scoping, route authentication, rate limiting, global audit logging, and Zod input validation on critical endpoints.
-   **AI Guardrails**: `validateAIInput` enforces pre-generation safety checks on all user-controlled AI inputs, detecting prompt-injection/jailbreak patterns and PII types. `detectBias` runs on every AI output.
-   **AI Trust Dashboard**: A shared component across Main App, Partner, and Admin portals, providing a Trust Score based on controls coverage, recent assessment, and low-risk ratio.
-   **Feature Completeness**: Incident Response workflows, BCDR management, Policy Approval workflows, and Training Automation are implemented.
-   **Policy Documents**: Comprehensive policy documents seeded across major frameworks (GDPR, ISO 27001, SOC 2, HIPAA, MiCA, DORA, NIS2, PCI DSS, CCPA, AI Governance) with 33+ production-ready policy documents and 330+ policy templates covering 15+ frameworks.
-   **Dashboard Views**: 6 consolidated Operations Hub presets with all dashboard cards using `ActionCard` pattern pulling real data from API endpoints.
-   **Customer Portal Navigation**: Persistent collapsible left sidebar (`CustomerSidebar.tsx`) with pinnable favorites, 6 organized nav groups, icon-only collapsed mode, "Browse All Features" MegaDrawer, and user profile dropdown.
-   **Dashboard "Today" View**: Redesigned focused dashboard with personalized greeting, SVG health score ring, streak counter, 5 key metric cards, prioritized action items, collapsible journey progress, AI insights summary, and floating Quick Actions FAB.
-   **Feature Discoverability**: Universal command palette (Cmd/Ctrl+K) via `CommandInterface.tsx` with comprehensive page index (`pageIndex.ts`) covering 120+ pages across all 3 portals. Portal-aware fuzzy search, recent page tracking, section-grouped results, and cross-portal search toggle. `RecentPagesBar` component shows recently visited pages at top of admin and partner layouts. `FeatureDiscoveryBar` auto-detects current page and displays related features. Command palette includes 22 portal-aware quick actions (create, run, submit, etc.) with "Action" badge distinction and contextual "What Can I Do Here?" actions that surface page-specific operations when the palette opens. `KeyboardShortcuts` overlay (`?` key) mounted in all 3 portals with portal-specific `g+key` navigation sequences. Partner header shows breadcrumb-style page context (Portal > Current Page).
-   **Feature Hub** (`/features`): Two-level category navigation page with domain cards and "Recommended for You" section.
-   **Landing Page Structure**: `LandingDatabox.tsx` uses `PublicLayout` (shared nav/footer). Section order: Hero → Stats Bar → Personas → How It Works (3-step) → Features (tab picker) → Free Tools (PII Scanner, Proof Verifier) → Proof of Deletion → OCC Banner → Trust Signals → Final CTA.
-   **Healthcare Module**: Includes Healthcare Compliance Officer View with ePHI System Inventory, OCR Audit Simulation, Covered Entity Onboarding, and Breach Incident Management.
-   **SEC/CFTC Joint Framework (Release 33-11412)**: Token Launch Compliance page implements SEC 5-category digital asset taxonomy, Howey Test analysis, CFTC designation tracking, and SEC registration path guidance, including SEC↔MiCA Cross-Framework Mapping.
-   **RCSA Templates**: 15+ RCSA template files for various compliance standards.
-   **Route and Server Organization**: Routes in `server/routes/` and server root .ts files organized into domain subdirectories like `server/ai/`, `server/automation/`, `server/crypto/`, `server/tenant/`, `server/compliance-data/`.
-   **Design System**: Employs a three-layer design token system (CSS tokens + shared components, layout shell consistency, WCAG accessibility). Consistent `h-14` headers, `backdrop-blur`, `bg-muted/30` content area differentiation, and `animate-in fade-in` page entrance animations. Global `prefers-reduced-motion: reduce` disables all animations and transitions.
-   **Auditor Workspace DB Persistence**: Evidence packages, audit control mappings, and audit export requests are fully persisted in PostgreSQL tables: `evidence_packages`, `audit_control_mappings`, `audit_export_requests`.
-   **Validation & Scoring Engine**: Enhanced compliance scoring with a 6-factor formula, maturity level classification, trend delta analysis, and real industry benchmarks. Data quality validator (`server/services/dataQualityValidator.ts`) assesses controls/evidence/policies/vendors/incidents.
-   **AI Autonomous Agents LLM Upgrade**: All 5 autonomous compliance agents (Breach Sentinel, Risk Assessment Engine, Control Drift Monitor, Policy Monitor, Vendor Risk Analyzer) now use LLM-powered analysis via `server/services/agentLLMService.ts` with Anthropic SDK (claude-sonnet-4-5), caching, rate limiting, and graceful fallback.
-   **Operations Command Center** (`/operations-center`): Unified AI & automation dashboard with four quadrants: status cards (health score, automation rate, active agents, alerts), AI Action Queue (prioritized feed of agent alerts + health alerts + insights with inline actions), workflow progress (embedded WorkflowProgressDashboard), and quick actions panel (one-click compliance scan, evidence refresh, executive summary generation). AI Activity Banner on Automation Hub, Autonomous Agents, and Command Center pages. Sidebar reorganized with Operations Center as lead "AI & Automation" item.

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