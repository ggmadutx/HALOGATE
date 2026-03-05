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

-   **Frontend**: Built with React 18, TypeScript, Wouter for routing, TanStack React Query for data fetching, shadcn/ui for components, and Tailwind CSS for styling. The UI/UX adheres to Carbon Design principles. Frontend Hubs consolidate over 24 pages into 6 major hubs with tabbed navigation: Audit, Evidence, Consent, Automation, Blockchain, and Incident Hubs.
-   **Backend**: Developed using Node.js and Express, written in TypeScript.
-   **Database**: PostgreSQL is used for all data persistence, managed through Drizzle ORM.
-   **Key Architectural Principles**: Emphasis on multi-tenant isolation, data integrity, automation-first development, and building toward SOC 2, ISO 27001, GDPR, and MiCA compliance readiness.
-   **Compliance Automation**: Includes modules for OCC Audit Program, ISO 27001, MiCA, DORA, and CASP/ESMA compliance. Features automated evidence hardening, auditor readiness workflows, control effectiveness rollups, and integration with various regulatory frameworks. The Compliance Copilot offers live AI chat with regulatory citation extraction and deep-linking.
-   **Data Management**: Implements tenant data portability for structured exports and robust audit logging for all mutations and actions. Daily data integrity verification jobs ensure evidence chain integrity with blockchain anchors and hash verification.
-   **Client Onboarding**: Features a guided 6-step workflow for new client onboarding.
-   **Security Hardening**: Includes multi-tenant isolation with `orgProfileId` scoping, route authentication, rate limiting for public-facing routes, global audit logging for mutations, and Zod input validation on critical endpoints.
-   **Performance & Infrastructure**: Optimized memory usage, comprehensive health endpoint, scheduled compliance jobs.
-   **Operational Enhancements**:
    -   **Blockchain Hub**: Enhanced with one-click evidence anchoring, actionable compliance gaps panel, and on-chain incident creator.
    -   **Automation Hub**: Enhanced with impact metrics dashboard, functional action buttons, 12 trigger types, and 7 action types including blockchain anchoring, with "Test Run" capability.
    -   **Admin Portal**: Enhanced with Quick Actions panel and Partner Pipeline Health widget, and an Operations Command Center.
    -   **Partner Portal**: Enhanced with Pipeline Actions panel, Approval Status Tracker, Business Metrics Widget, and a Partner Command Center.
-   **AI Trust Dashboard**: Shared `AITrustDashboard` component (`client/src/components/ai/AITrustDashboard.tsx`) renders across three portals — Main App (`/ai-trust-dashboard`), Partner (`/partners/ai-overview`), Admin (`/halogate-admin/ai-trust-governance`). Backend endpoints in `server/routes/aiAgentGovernance.ts`: tenant (`/api/ai-agent-governance/trust-dashboard`), partner (`/trust-dashboard/partner`), admin (`/trust-dashboard/global`). Reuses existing `aiAgents`, `aiAgentControlMappings`, `aiAgentAuditEvents` schema tables. Trust Score formula: weighted (controls coverage 50%, recent assessment 30%, low-risk ratio 20% for tenant; 60%/40% controls/low-risk for partner/admin). Framework coverage includes ISO 42001, EU AI Act, NIST AI RMF 1.0, and FedRAMP/NIST 800-53 controls mapped to all 5 seed agents. Audit event rows are expandable to show inputData/outputData/dataAccessed detail panels. Active governance actions (tenant mode only): quarantine/review/reactivate agents via `PATCH /api/ai-agent-governance/agents/:id`; mark reviewed/flag/escalate audit events via `PATCH /api/ai-agent-governance/audit-events/:id`. Escalating an event auto-creates an incident in the `incidents` table with severity derived from riskScore (≥80 critical, ≥60 high, ≥40 medium, else low). Dashboard surfaces `validationSummary` from `aiOutputValidations` table (30-day window: pass/warning/failed counts, avg score, hallucination risk count) and `providerBreakdown` derived from `aiAgents.vendor` at zero extra DB cost. Pending review count and high-risk event count (riskScore ≥ 70) surfaced in Agent Registry Summary card.
-   **Cross-Platform Interconnectedness**: New database tables, backend services (unifiedActivityFeedService, cascadeWorkflowEngine, integrationHealthService, workflowOrchestrationEngine, smartAssignmentService), and API routes support activity feeds, cascade workflows, integration health monitoring, workflow orchestrations, and smart assignment. New frontend components (UnifiedActivityFeed, IntegrationHealthDashboard, CascadeWorkflowPanel, SmartAssignmentDashboard) are integrated into the Automation Hub and Admin Operations Command Center.
-   **Feature Completeness**: Incident Response workflows, BCDR management, Policy Approval workflows, and Training Automation are implemented.
-   **Audit Readiness**: Comprehensive audit evidence seeding for Halogate's own organization, including SOPs for internal audit execution, change management, access reviews, vendor assessment, incident response, BCDR testing, and data backup/recovery. Addresses Statement of Applicability for ISO 27001, Data Inventory, Encryption Key Management, DSAR Requests, Backup Verification Logs, Vendor Assessments, and Privacy Impact Assessments.

## External Dependencies
-   **Database**: PostgreSQL
-   **Authentication**: Replit Auth
-   **E-Signature**: signNow (mock/sandbox mode)
-   **Email**: AWS SES
-   **AI Services**: OpenAI, Anthropic (via Replit integrations), AWS Bedrock, AWS Textract, AWS Comprehend
-   **Cloud Services (AWS)**: AWS S3, AWS SES, AWS CloudFront, AWS Secrets Manager, AWS KMS, AWS WAF, AWS Macie, AWS GuardDuty, AWS Security Hub, AWS Config, AWS Inspector
-   **Blockchain**: Ethereum Sepolia testnet (default) or mainnet (configurable). Supports ethereum-mainnet, polygon-mainnet, base-mainnet for live anchoring.
-   **Monitoring (optional)**: Sentry (error tracking), PagerDuty (alerting)