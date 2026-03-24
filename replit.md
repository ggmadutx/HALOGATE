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
-   **MANDATORY Continuous Audit Readiness Rule**: As we approach audit assessment, the Mandatory Rules Compliance Checker (`server/services/mandatoryRulesChecker.ts`) MUST be run and validated on every significant build. Target: 100% compliance (16/16 rules). Current: 100% (16/16). Results persisted in `mandatory_rules_runs` table. Pre-flight audit checker (`server/services/preFlightAuditChecker.ts`) with 19 checks must also pass.

## System Architecture
Halogate employs a full-stack architecture designed for security, compliance automation, resilience, performance, and optimal user experience.

-   **Frontend**: Built with React 18, TypeScript, Wouter for routing, TanStack React Query for data fetching, shadcn/ui for components, and Tailwind CSS for styling, adhering to Carbon Design principles. Frontend Hubs consolidate over 24 pages into 6 major hubs with tabbed navigation: Audit, Evidence, Consent, Automation, Blockchain, and Incident Hubs.
-   **Backend**: Developed using Node.js and Express, written in TypeScript.
-   **Database**: PostgreSQL is used for all data persistence, managed through Drizzle ORM.
-   **Key Architectural Principles**: Emphasis on multi-tenant isolation, data integrity, automation-first development, and building toward SOC 2, ISO 27001, GDPR, and MiCA compliance readiness.
-   **Compliance Automation**: Includes modules for OCC Audit Program, ISO 27001, MiCA, DORA, and CASP/ESMA compliance. Features automated evidence hardening, auditor readiness workflows, control effectiveness rollups, and integration with various regulatory frameworks. The Compliance Copilot offers live AI chat with regulatory citation extraction and deep-linking.
-   **Africa Market Coverage**: Near-100% African regulatory coverage with 106 controls across 8 frameworks in `server/compliance-controls/africa-frameworks.ts`: Nigeria NDPA 2023 (20 controls), Kenya DPA 2019 (16), Ghana DPA 2012 (10), Nigeria SEC VASP (12), Kenya VASP (8), South Africa FSCA (10), AU Continental AI Strategy (8), Nigeria AI Commission (8). Full cross-framework mappings (GDPR↔NDPA, GDPR↔KE-DPA, GDPR↔GH-DPA, POPIA↔NDPA/KE-DPA, VASP↔NG-SEC-VASP/KE-VASP/ZA-FSCA, EU_AI_Act↔AU-AI-Strategy/NG-AI-Commission). NDPR→NDPA upgrade applied across entire platform. Framework keys: `NG-NDPA`, `KE-DPA`, `GH-DPA`, `NG-SEC-VASP`, `KE-VASP`, `ZA-FSCA`, `AU-AI-Strategy`, `NG-AI-Commission`. Africa is a first-class `FrameworkRegion` in `shared/regulatoryData.ts` with 6 frameworks in `REGULATORY_FRAMEWORKS`. VASP licensing service includes NG_SEC, KE_CBK, ZA_FSCA jurisdiction configs. Travel rule thresholds include ZA (ZAR 25K), NG (NGN 0), KE (KES 0). Readiness paths for Nigeria, South Africa, Kenya in `internationalReadinessPathsSeed.ts`. Help center articles for NDPA, POPIA, KE-DPA. All frontend onboarding, governance, consent, and demo pages include African jurisdictions/frameworks.
-   **Data Management**: Implements tenant data portability for structured exports and robust audit logging for all mutations and actions. Daily data integrity verification jobs ensure evidence chain integrity with blockchain anchors and hash verification.
-   **Security Hardening**: Includes multi-tenant isolation with `orgProfileId` scoping, route authentication, rate limiting, global audit logging, and Zod input validation on critical endpoints.
-   **AI Input Guardrails**: `validateAIInput` enforces pre-generation safety checks on all user-controlled AI inputs, detecting prompt-injection/jailbreak patterns and PII types. `detectBias` runs on every AI output.
-   **AI Trust Dashboard**: A shared component rendering across Main App, Partner, and Admin portals, providing a Trust Score based on controls coverage, recent assessment, and low-risk ratio.
-   **Feature Completeness**: Incident Response workflows, BCDR management, Policy Approval workflows, and Training Automation are implemented.
-   **Policy Documents**: Comprehensive policy documents seeded across major frameworks (GDPR, ISO 27001, SOC 2, HIPAA, MiCA, DORA, NIS2, PCI DSS, CCPA, AI Governance) with 33+ production-ready policy documents and 330+ policy templates covering 15+ frameworks.
-   **Dashboard Views**: 6 consolidated Operations Hub presets (Privacy & Data, Compliance & Governance, Audit & Evidence, Security Operations, Blockchain Operations, Healthcare Compliance) with all dashboard cards using `ActionCard` pattern pulling real data from API endpoints.
-   **Feature Discoverability**: `FeatureDiscoveryBar` component (`client/src/components/navigation/FeatureDiscoveryBar.tsx`) auto-detects the current page via `featureRegistry`, displays cluster sibling features (up to 4) and cross-cluster related features (up to 2) as a thin contextual strip. Integrated in `MissionControlLayout` between header and main content. Suppressed for settings/support clusters. Uses `CROSS_CLUSTER_MAP` for cross-domain suggestions. Platform-aware keyboard shortcut display (Cmd/Ctrl+K) throughout header and onboarding.
-   **Feature Hub** (`/features`): Two-level category navigation page (`client/src/pages/navigation/FeatureHub.tsx`). Index shows 4 domain cards (Blockchain & Web3, Privacy & Data Rights, AI & Automation, Audit & Certification) with cluster/feature counts. Features include: **Recommended for You** section driven by org's selected frameworks via `FRAMEWORK_FEATURE_MAP` (covers all framework aliases like SOC2/SOC 2, EU AI Act, FCA variants, African DPAs, etc.); **Getting Started** callout on each domain detail page with first-step guidance; feature search across all domains. Domain labels were renamed from generic to friendlier names (Program Core → Privacy & Data Rights, Automation & Intelligence → AI & Automation, Governance & Evidence → Audit & Certification). MegaDrawer footer has "Browse All Features" link.
-   **Healthcare Module**: Includes a Healthcare Compliance Officer View with ePHI System Inventory, OCR Audit Simulation, Covered Entity Onboarding, and Breach Incident Management.
-   **SEC/CFTC Joint Framework (Release 33-11412)**: Token Launch Compliance page implements SEC 5-category digital asset taxonomy, Howey Test analysis, CFTC designation tracking, and SEC registration path guidance, including SEC↔MiCA Cross-Framework Mapping.
-   **RCSA Templates**: 15+ RCSA template files for various compliance standards.
-   **Route Organization**: Route files are organized in `server/routes/` with key extracted files for specific functionalities and shared middleware.

## External Dependencies
-   **Database**: PostgreSQL
-   **Authentication**: Replit Auth
-   **E-Signature**: signNow (mock/sandbox mode)
-   **Email**: AWS SES
-   **AI Services**: OpenAI, Anthropic (via Replit integrations), AWS Bedrock, AWS Textract, AWS Comprehend
-   **AI Skills Library** (`.agents/skills/`): 33 custom skills including `multi-tenant-isolation` (MISSION-CRITICAL — foundational security rule for every feature), 6 AI-powered compliance skills (`contract-analysis`, `policy-drafting`, `incident-triage`, `evidence-review`, `regulatory-summarizer`, `gap-remediation`), and 6 cryptography skills (`crypto-key-management`, `blockchain-anchoring`, `zero-knowledge-compliance`, `digital-signatures`, `hash-integrity`, `encryption-compliance`)
-   **Cloud Services (AWS)**: AWS S3, AWS SES, AWS CloudFront, AWS Secrets Manager, AWS KMS, AWS WAF, AWS Macie, AWS GuardDuty, AWS Security Hub, AWS Config, AWS Inspector
-   **Blockchain**: Bitcoin-only anchoring architecture for daily batched OP_RETURN transactions.
-   **Monitoring (optional)**: Sentry (error tracking), PagerDuty (alerting)

## Design System
-   **Design Token Layers**: Layer 1 (CSS tokens + shared components), Layer 2 (layout shell consistency), Layer 3 (WCAG accessibility). All three layers complete.
-   **Layout Shells**: All 3 portals (Main App, Admin, Partner) use consistent `h-14` headers with `backdrop-blur` progressive enhancement, `bg-muted/30` content area differentiation in light mode, and `animate-in fade-in` page entrance animations with `flex flex-col min-h-full` to preserve full-height child layouts.
-   **Skip-to-Content**: All 3 portal layouts have keyboard-accessible skip-to-content links (`a.skip-to-content`).
-   **CSS Utility Classes**: `.page-header` (responsive title presets with `:where()` low-specificity), `.stat-card` (hover gradient accent bar), `.glass-surface` (frosted glass backdrop-blur), `.mono-data` (monospace data display).
-   **Shared Component Tokens**: Card (`hover:shadow-md` transition, `text-lg` title), Badge (`font-medium`, opacity-based semantic variants), Table (uppercase `text-xs tracking-wider` headers, `bg-muted/40` header bg), Skeleton (`role="status"`, `aria-busy`), Toaster (`aria-live="polite"`), Input/Textarea (`transition-colors`).
-   **Tailwind Animations**: `slide-up-fade` (0.4s ease-out), `scale-in` (0.2s ease-out) in `tailwind.config.ts`.
-   **Shadow System**: Light mode uses richer layered shadows; dark mode uses teal-glow accent rings. Defined in `index.css` `:root` and `.dark` CSS custom properties.
-   **Reduced Motion**: Global `prefers-reduced-motion: reduce` disables all animations and transitions.