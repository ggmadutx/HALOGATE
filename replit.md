# Halogate - Compliance Operating System for Digital Asset Service Providers

## ⚡ Session Start: Read Live System Inventory First

Before claiming any framework, control, or capability is missing, **read `.local/system-inventory.md`**. It is auto-generated at every server boot by `server/lib/inventorySnapshot.ts` and reflects the actual database state (currently 84 active frameworks, 2,143 controls grouped by jurisdiction). The Griot LLM also pulls a live framework registry every 5 minutes via `server/services/agentLLMService.ts::loadFrameworkRegistry()` — both must agree with reality before adding new seeds.

US federal cyber rules (CIRCIA, SEC Reg S-K Item 1.05, SEC Reg S-P 2024) live in `server/compliance-controls/us-cyber-rules.ts` and are seeded by `server/seeds/usCyberRulesSeed.ts` (wired into `seedOrchestrator` batch 4). Africa regional baseline (Malabo/ECOWAS/SADC) lives in `server/compliance-controls/africa-regional.ts`. The 23k-line `server/compliance-data/comprehensive-controls-library.ts` defines GLBA/SOX/FFIEC/NIS2/etc. control detail but is **not** piped into `compliance_controls` — it is only consulted by `mandatoryRulesChecker` and the AI suggestion services. Treat it as reference data, not seeded data.

## Overview

Halogate is the compliance operating system for digital asset service providers expanding across jurisdictions. It maps regulatory requirements across Africa, the EU, and the US simultaneously — covering frameworks including MiCA, DORA, FSCA, NDPA, FATF Travel Rule, and US federal/state regimes. The platform automates cross-border compliance using cryptographic proofs, blockchain-anchored evidence, advanced automation, and AI, addressing the critical market need for digital asset businesses to achieve and maintain regulatory authorization without $50–200K consulting engagements.

## User Preferences

- **MANDATORY Multi-Tenant Isolation Rule**: Multi-tenant isolation and data cross-contamination prevention MUST be integrated in EVERY new implementation, build, or add-on. Security and privacy are of utmost importance.
- **Persistence Requirements**: All frontend and backend data must be persisted to the PostgreSQL database. Never use in-memory storage or local storage for production data. Application state that needs to survive page refreshes or server restarts must be stored in the database. When building new features, always design the database schema first.
- **Data & Seeding Preferences**: All components, sections, and pages must auto-seed with up-at-date, accurate data on first load. Regulatory updates must be accurately and expeditiously updated across the platform. Users should never see empty dashboards or "0 items" on first visit.
- **Authenticity & Integrity Policy**: We do not lie, embellish, or mislead to appear larger or more established than we are. Never fabricate customer logos, testimonials, or case studies. Never claim user counts, customer numbers, or revenue figures we haven't achieved. Don't claim superiority over competitors without factual basis. Clearly distinguish what we do today vs. what we're building. Any demo data, sample reports, or placeholder content must be clearly labeled as such. Display certifications, audits, and badges only when actually achieved.
- **MANDATORY UI Completeness Rule**: All UI elements with onClick handlers MUST have functional implementations. No dead buttons allowed.
- **Content Publishing Rules**: Whitepapers must ONLY be listed on the Insights page (`/insights`). Blog posts must ONLY be listed on the Blog page (`/blog`). Cross-linking is acceptable.
- **Operational Rules**: Always seed the relevant data immediately when creating or modifying any feature section. Update the Partner Portal Guide (`docs/partner-portal-guide.md`) when operational changes are made to the Partner Portal. Update the Admin Operations Manual (`docs/operations-manual-v1.0.md`) when operational changes are made to the Halogate Admin Portal.
- **Automation-First Development Rule**: When building any process, feature, or operation, ALWAYS implement it as an automated workflow.
- **MANDATORY Pre-Existing Error Remediation Rule**: All pre-existing errors of any type MUST be addressed and remediated when identified. No errors are to be ignored or deferred.
- **MANDATORY Security Vulnerability Remediation Rule**: All Critical and High severity security vulnerabilities MUST be remediated immediately upon detection. No exceptions.
- **MANDATORY Codebase Cleanliness & Navigability Rule**: The codebase must remain clean, optimized, and navigable at all times. Technical debt and structural degradation are not acceptable.
- **MANDATORY Vite Dep Optimization Rule**: When adding any new JS dependency (shadcn component, chart library, animation lib, etc.), add it to `optimizeDeps.include` in `vite.config.ts` in the same change. When adding any CSS-only or config-only library (Tailwind plugin, PostCSS plugin), add it to `optimizeDeps.exclude`. Pages that crash with `Invalid hook call` / `Cannot read properties of null (reading 'useState')` after a server restart are almost always caused by Vite mid-session dep reoptimization, not by the page's own code — never "fix" the page, fix the Vite config. See the `vite-dep-optimization` skill for full diagnosis and fix procedure.
- **MANDATORY Immutable Audit Logging Rule**: Every data mutation, authentication event, administrative action, and configuration change MUST produce a tamper-proof audit log entry.
- **MANDATORY Change Management & Rollback Rule**: Every change to production systems must follow a documented approval workflow.
- **MANDATORY Environment Separation Rule**: Development, testing, and production environments must be logically separated.
- **MANDATORY Data Classification & Handling Rule**: All data must be classified by sensitivity level with corresponding handling rules.
- **MANDATORY API Security & Input Validation Rule**: Every API endpoint must enforce authentication, authorization, input validation, and consistent response formatting.
- **MANDATORY Incident Response & Breach Notification Rule**: A documented incident response plan must exist and be actionable.
- **MANDATORY Third-Party & Dependency Risk Rule**: All third-party integrations, APIs, and dependencies must be inventoried and risk-assessed.
- **MANDATORY Cryptographic Controls Rule**: All cryptographic operations must use industry-standard algorithms with documented key management lifecycle.
- **MANDATORY Privacy by Design Rule**: Privacy must be embedded into every feature from inception, not added retroactively.
- **MANDATORY Business Continuity & Data Recovery Rule**: Backup procedures, recovery objectives, and disaster recovery plans must be documented and tested.
- **MANDATORY Continuous Audit Readiness Rule**: As we approach audit assessment, the Mandatory Rules Compliance Checker (`server/services/mandatoryRulesChecker.ts`) MUST be run and validated on every significant build. Target: 100% compliance (16/16 rules). Current: 100% (16/16) — all rules passing with 0 warnings. Results persisted in `mandatory_rules_runs` table. Pre-flight audit checker (`server/services/preFlightAuditChecker.ts`) with 19 checks must also pass.
- **Security Posture**: All npm dependencies audited with 0 known vulnerabilities. CSP with unsafe-inline (nonce-based CSP incompatible with express.static/sendFile), tiered rate limiting, httpOnly/secure/sameSite cookies, Drizzle ORM parameterized queries, CSRF tokens, input sanitization.
- **Table Empty States**: All dynamic data tables include empty state messages when no data exists, preventing confusing empty table bodies across all portals.

## System Architecture

Halogate uses a full-stack architecture designed for security, compliance automation, resilience, performance, and user experience, emphasizing multi-tenant isolation, data integrity, and automation-first development.

- **Frontend**: React 18, TypeScript, Wouter, TanStack React Query, shadcn/ui, and Tailwind CSS, adhering to Carbon Design principles.
- **Backend**: Node.js and Express in TypeScript.
- **Database**: PostgreSQL managed via Drizzle ORM.
- **Compliance Automation**: Modules for OCC Audit Program, ISO 27001, MiCA, DORA, CASP/ESMA, featuring automated evidence hardening, auditor readiness workflows, and an AI compliance guide named Halo.
- **Data Management**: Tenant data portability, robust audit logging, and daily data integrity verification using blockchain anchors and hash verification.
- **Security Hardening**: Multi-tenant isolation with `orgProfileId` scoping, route authentication, rate limiting, global audit logging, Zod input validation, and AI guardrails (`validateAIInput`, `detectBias`).
- **AI Trust Dashboard**: Calculates a Trust Score based on controls coverage, assessment, and low-risk ratio.
- **Key Features**: Incident Response, BCDR management, Policy Approval workflows, and Training Automation, with 33+ policy documents and 330+ templates.
- **Regulatory Intelligence Layer (RIL)**: A "Virtual Compliance Officer" metadata system providing regulatory guidance, action steps, and citations across 65+ capabilities and 8 frameworks (GDPR, NDPA, POPIA, MiCA, DORA, EU AI Act, ISO 27001, Kenya DPA). Includes dynamic page titles, regulatory empty states, a Halo-Tip `GlossaryTerm` component, `ProTip` dismissible info-boxes, SEO helpers, framework-specific "Regulatory Why" mappings, and page-level metadata with `regulatoryID` and `auditLevel`.
- **User Interface**:
  - **Dashboard Views**: Consolidated Operations Hub presets with `ActionCard` pattern.
  - **Portal Shell Architecture (Fresh Design v2)**:
    - **Customer Portal** (`/dashboard`, `MissionControlLayout`): Collapsible left sidebar (`CustomerSidebar`, `collapsible="icon"` + `SidebarRail`) with org branding, filter input, quick-access nav (Dashboard, Evidence Vault, Compliance Calendar), favorites section, collapsible category groups (GET CERTIFIED, AUDIT & EVIDENCE, DATA PRIVACY, GOVERNANCE, CROSS-BORDER), and user profile. SidebarRail for edge-drag collapse, tooltips in icon-only mode. Top header bar with breadcrumbs, ⌘K search, Admin link, portal switcher (globe), theme toggle, notifications. Floating GriotFAB (amber gradient, bottom-right corner) opens Griot AI side sheet from any page with hover tooltip and unread badge.
    - **Partner Portal** (`/partners/portal`, `PartnerLayout`): Collapsible left sidebar (`PartnerSidebar`, `collapsible="icon"`) with 11 nav items across 6 groups (Overview, Clients, Pipeline, Earnings, Enablement, Resources), AI Assistant trigger, and user profile with tier display. Hub pages: Revenue (5 tabs), Client Health (5 tabs), Training (3 tabs), Support (2 tabs), Resources (2 tabs), Deals (2 tabs). 15+ redirect routes for legacy sub-page URLs.
    - **Admin Portal** (`/halogate-admin`, `AdminCommandCenter`): No sidebar — horizontal mega-nav pattern. Top bar with logo, centered search, portal switcher, theme toggle, notifications, avatar. 6 horizontal category tabs: Command Center (4), Audit Readiness (5), Governance & Risk (5), Evidence & Integrity (4), Customers & Partners (8), Platform (6). Sub-nav pill buttons for active category. Profile in user dropdown.
    - **Portal Switcher** (`PortalSwitcher`): Globe icon dropdown in header, shows available portals (Customer Dashboard, Reseller Portal, Admin Portal) based on user roles, hides active portal.
    - **Griot AI Integration**: SovereignIntelligenceCenter on dashboard (unified surface merging neural briefings + predictive signals + "Talk to Griot" CTA). GriotFAB in MissionControlLayout (persistent floating button on all customer pages). GriotSideSheet opens from FAB, partner sidebar, and intelligence center. SovereignPulseTicker at top of dashboard cycles real-time corridor/regulatory/predictive signals. MeshHealthWidget corridor rows show Griot reasoning tooltips on hover. IntegrityGapBanner includes Griot branding with "View Reasoning Trace" CTA. MicaDeadlineBanner includes evidence velocity impact text. MissionControlCard includes Griot corridor expansion recommendation.
  - **Dashboard "Today" View**: Personalized dashboard with health scores, streak counters, key metric cards, prioritized action items, and AI insights.
  - **Feature Discoverability**: Universal command palette (Cmd/Ctrl+K) for portal-aware fuzzy search, recent page tracking, quick actions, and keyboard shortcuts (`?`).
  - **Feature Hub** (`/features`): Two-level category navigation page with domain cards and "Recommended for You" section.
  - **Jurisdiction Mapper** (`/global-market-access`): Interactive tool for selecting jurisdictions to show applicable frameworks and expansion pathways. PathwayCards include "Start Bridge Analysis" buttons that navigate to the Cross-Border Bridge with pre-loaded source/target corridors.
  - **Cross-Border Market Access Engine** (`/cross-border-bridge`): Imports `shared/regulatoryData.ts` (SSOT) for `FRAMEWORK_METADATA` (20 frameworks) and `CONTROL_MAPPINGS` (36 cross-framework mappings) with auto-generated logic traces. Features a BYOK panel wired to `/api/byok/keys` and a Corridor Strategy Dictionary. Accepts `?source=Africa&target=EU` URL params for pre-loading corridors from mesh navigation. The Gap Analysis Dashboard provides a three-zone visualization: Compliance Pulse, Framework Heatmap, and Automated Action Feed with Agent Halo actions. The Auditor Proof Engine shows Chain of Custody with Integrity Badges, Jurisdiction Toggle, AI Validation Logic Traces, Bitcoin Anchor Proofs, and allows Audit Snapshot creation.
  - **Africa-EU-US Compliance Mesh**: 11 regulatory corridors (`BRIDGE_CORRIDORS` in `crossBorderEngine.ts`): ng-eu, us-eu, ke-us, ng-us, za-eu, za-us, ke-eu, mu-eu, mu-us, rw-eu, eu-us. Each corridor has shared controls, critical gaps, regulatory citations, overlap percentages, estimated timelines, and complexity ratings. MeshHealthWidget on customer dashboard shows corridor health (green/amber/red). Partner Atlas Health Center includes corridor oversight across all managed clients. Admin dashboard includes corridor health card with green/amber/red distribution and top corridors.
  - **SOC 2 Type I Readiness**: Admin dashboard tracks SOC 2 Type I audit readiness with: dynamic audit countdown (target: September 15, 2026), evidence window tracking, weighted TSC score across 5 trust service criteria (Security, Availability, Confidentiality, Processing Integrity, Privacy), pre-audit blocker summary with severity and remediation links, governance infrastructure showing policy approval status (approved/pending review/overdue) with review dates. Admin nav Overview group includes "Corridor Health" link to cross-border bridge.
  - **Mechanical Essentials**:
    - **Logic-Trace Documentation**: `CONTROL_MAPPINGS` include a `LogicTrace` with recursive citations for accountability.
    - **Framework Versioning & Regulatory Alerts**: `FRAMEWORK_METADATA` includes `FrameworkVersion` and `supervisoryAuthority`, with `REGULATORY_ALERTS` providing typed alerts and `autoFlagBehavior`.
    - **Data Sovereignty Zones**: `SOVEREIGNTY_ZONES` dictionary maps 8 zones to AWS regions and compliance regimes.
  - **ValidationGate**: A three-tier evidence pipeline (Deterministic Schema Match, AI Agent Peer Review, Professional Approval) before Bitcoin anchoring.
- **Specialized Modules**: Healthcare Compliance Officer View, SEC/CFTC Joint Framework (Token Launch Compliance page).
- **US Compliance Hub** (`/us-compliance`, `UsComplianceHub.tsx`): Four-tab hub — License Tracker (50-state MTL + NYDFS BitLicense status dashboard with renewal alerts), BSA/AML Program (five-pillar FinCEN program health check with evidence coverage, OFAC manual screening tool, SAR filing tracker), IRS Reporting (1099-DA / CARF readiness checklist), Asset Classification (Howey Test self-assessment with SEC/CFTC indicator scoring — outputs a Self-Assessment Report, not a Determination Letter). All tools assist the customer's own compliance program; Halogate does not file, certify, or determine on their behalf.
- **Certification Readiness Hub** (`/certifications`, `CertificationHub.tsx`): Three-tab hub — SOC 2 (Type I→II pathway tracker with 6-month burn-in period progress, TSC domain evidence coverage), ISO 27001 (Annex A control mapping with Statement of Applicability export), HIPAA (Administrative/Physical/Technical safeguard checklist with PHI inventory status). Halogate tracks readiness; customers' auditors and certification bodies issue the actual reports and certifications.
- **Code Organization**: Routes and server root files are organized into domain subdirectories (e.g., `server/ai/`, `server/automation/`).
- **Design System**: Three-layer design token system with CSS tokens, shared components, layout consistency, and WCAG accessibility. Brand primary color = Halogate Indigo `#5b70f5` (HSL `239 84% 67%` dark / `239 84% 52%` light) mapped to `--primary` CSS var across both themes. All three portals consume `text-primary`, `bg-primary/10`, `border-primary/20` — never hardcoded hex. Sidebar CSS vars (`--sidebar`, `--sidebar-primary`, etc.) are defined in both `:root` and `.dark` blocks. Partner portal sidebar uses `collapsible="icon"` with `group-data-[collapsible=icon]:hidden` on text elements + SidebarTrigger in PartnerLayout header.
- **Auditor Workspace**: Evidence packages, audit control mappings, and audit export requests persisted in PostgreSQL.
- **Validation & Scoring Engine**: Enhanced compliance scoring with a 6-factor formula, maturity level classification, trend delta analysis, and industry benchmarks.
- **AI Autonomous Agents**: Five compliance agents (Breach Sentinel, Risk Assessment Engine, Control Drift Monitor, Policy Monitor, Vendor Risk Analyzer) utilize LLM-powered analysis.
- **Neural Compliance Network**: Agent event tracing (`agent_events` table), neural briefings (`neural_briefings` table), and anonymized cross-tenant benchmarking (`anonymized_patterns` table). Services: `NeuralBriefingService`, `AnonymizationSentinelService`, `AnonymizedAggregationService`, `ResolutionHistoryService`. Morning briefing cron job registered.
- **Regulatory Vault & RAG**: `regulatory_vault` table with pgvector embeddings for semantic search over primary legal text (MiCA, DORA, GDPR). Services: `RegulatoryVectorService`, `RegulatoryRAGService`, `RegulatoryVaultSeeder`. Remediation plans now include `regulatoryCitations` from vault grounding.
- **Remediation Lifecycle API**: Full CRUD routes at `/api/remediation-plans` and `/api/remediation-tasks` with approve workflow and cross-portal event publishing. Schema: `remediation_plans`, `remediation_tasks` tables. Frontend: enhanced `RemediationDashboard.tsx`.
- **Compliance Autopilot** (`/compliance-autopilot`): Unified cockpit showing framework readiness, automation impact stats, and health overview.
- **Operations Command Center** (`/operations-center`): Unified AI and automation dashboard with status cards, AI Action Queue, workflow progress, and quick actions panel.
- **Cache Warming**: Lazy mode by default; startup warms global caches + top 5 most-active orgs. Other orgs warmed on first access.

## External Dependencies

- **Database**: PostgreSQL
- **Authentication**: Replit Auth
- **E-Signature**: signNow (mock/sandbox mode)
- **Email**: AWS SES
- **AI Services**: OpenAI, Anthropic (via Replit integrations), AWS Bedrock, AWS Textract, AWS Comprehend
- **AI Skills Library**: 33 custom skills, including multi-tenant isolation, 6 AI-powered compliance skills, and 6 cryptography skills.
- **Cloud Services (AWS)**: AWS S3, AWS SES, AWS CloudFront, AWS Secrets Manager, AWS KMS, AWS WAF, AWS Macie, AWS GuardDuty, AWS Security Hub, AWS Config, AWS Inspector
- **Monthly Governance Automation**: Scheduled job (`server/cron/monthlyGovernanceJobs.ts`) runs 1st of each month at 07:00 UTC. Processes non-demo orgs only. Per-org: runs 16 mandatory rules, calculates audit readiness, summarizes evidence, generates formal report, persists as evidence item with SHA-256 content hash, sends notifications. Backfill function (`backfillMonthlyGovernanceReports`) supports org-targeted and batch-limited runs. SOC 2 Type I audit trail.
- **Halogate Internal Org**: Dedicated org `db48dd9f-cc7d-4e65-85cd-88d7935589c5` (env: `HALOGATE_ORG_ID`), tier: enterprise, slug: halogate. Retroactive governance reports generated for Jan/Feb/Mar 2026.
- **Blockchain**: Bitcoin-only anchoring architecture for daily batched OP_RETURN transactions.
- **Payments**: Stripe (target provider — schema ready, integration pending)
- **Monitoring**: Sentry (error tracking), PagerDuty (alerting)

## Recent Changes (2026-04-24) — Customer-Portal Assessments Suite

### Approval / Lock / Hash-Anchor Workflow (PIA, DPIA, LIA, TIA, AIIA)

- **`shared/schema/assessmentWorkflow.ts`** (new) — append-only `assessment_status_transitions` ledger (hash-chained per assessment) for SOC 2 CC7.2 / ISO 27001 A.8.15.
- **`shared/schema/{privacy,compliance,enterprise-modules}.ts`** — added `approvedAt`, `approverRoleSnapshot`, `lockedAt`, `lockedBy`, `previousVersionId`, `materialChangeTriggeredBy`, `integrityHash`, `hashAnchorTxId`, `hashAnchorAt`, `version` to all 5 assessment tables; `linkedTiaId` on DPIA; new `liaStatusEnum`/`tiaStatusEnum`/`assessmentTypeEnum`; extended `piaStatusEnum`/`aiAssessmentStatusEnum` with `pending_approval`/`archived`.
- **`server/services/assessmentWorkflowService.ts`** (new) — `enforceApprovalGate` (SoD + role + completeness + lock), `buildApprovalPatch`, `recordTransition` (mirrors AuditLogService), `requireUnlocked`. Required-field maps per assessment type. Approver roles: `dpo`/`compliance_officer`/`privacy_officer`/`admin` (+ `ai_governance_officer` for AIIA).
- **Routes — full enforcement**: `enterprise.ts` (LIA, TIA POST/PATCH/+submit/approve/reject/DELETE), `level2/piaRoutes.ts` (PATCH), `level2/dpiaRoutes.ts` (PATCH with auto-link TIA when crossBorderTransfer), `level2/aiImpactAssessmentRoutes.ts` (POST/PATCH/DELETE). Locked records return 409 RECORD_LOCKED on mutate.
- **Audit trail**: `logAuditEvent` no-op stub in `enterprise.ts` replaced with real `AuditLogService.log` call (hash-chained, IP/UA captured).
- **`GET /api/assessments/inbox`** — approver inbox, returns `pending_approval` items across all 5 types with type/title/version/route/required-approver, scoped to caller org. Powers customer-portal "My Approvals" widget.
- **Frontend wiring**: `LegitimateInterestAssessment.tsx` and `TransferImpactAssessment.tsx` create/update/delete mutations now call real `/api/enterprise/lia` and `/api/enterprise/transfer-impact-assessments` endpoints (replaced `setTimeout` stubs); cache invalidation + error toasts added.


### Schema Sync (resolved)
- Production Neon DB and local Replit dev DB (`heliumdb`) are now both in full parity with `shared/schema/*.ts` for the assessment workflow.
- Sync mechanism: `scripts/migrate-direct.ts` (Phase 1 + Phase 2) — direct `pg` SQL applied transactionally; the canonical migration tool for this 660+ table DB since `drizzle-kit push` consistently times out on schema introspection in the Replit shell. Patched locally to add a `CREATE TYPE assessment_type` prerequisite (idempotent) so the script works against fresh databases.
- Items applied locally: `assessment_status_transitions` table, `tenant_lock_registry` table, `assessment_type` enum (pia/dpia/lia/tia/aiia), `pia_status.pending_approval`, 7 workflow cols × 5 assessment tables (35 total: approved_at, approver_role_snapshot, locked_at, previous_version_id, integrity_hash, hash_anchor_tx_id, hash_anchor_at), `data_protection_impact_assessments.linked_tia_id` (FK + partial index), `ai_impact_assessments.approval_date`, `org_profile_id` patches on 5 governance tables.
- **Phase 0 added**: `jurisdiction_id` + `sovereign_region` columns (with indexes) on `audit_logs`, `ropa_records`, `dsar_requests`, `privacy_impact_assessments`, `data_protection_impact_assessments`, `destruction_certificates`, `law_enforcement_requests`. Mirrors prior `apply_schema_fixes.ts` (commit 7a5f8539) so `SovereigntyPulse` heartbeat / `ForensicLedger` audit_logs INSERTs no longer fail with 42703. `evidence_vault` and `platform_audit_trails` skipped automatically (tables not present locally). Verified: SOVEREIGN_PULSE_HEARTBEAT job now completes successfully (no retries).


## Recent Changes (2026-04-18)

### Tenant Isolation Hardening (Mandatory Rule 1)

- **`server/routes/internalAuditManagementRoutes.ts`**: All GET/PATCH/POST endpoints now derive `orgProfileId` from session (`getOrgId(req)` helper) and enforce `WHERE org_profile_id = ?` on every query (programs, plans, findings, corrective actions, checklists, dashboard). POST routes no longer trust `orgProfileId` from request body.
- **`server/routes/privacy-notice-routes.ts`**: Added `getOrgId(req)` helper. Org-scoped GET filters added to: `/`, `/:id`, `/known-users`, `/known-users/:id`, `/properties`, `/properties/:id`, `/gpc-signals`. POST `/known-users` upsert key is now `(identifier, org_id)` — fixes cross-tenant consent overwrite. POST `/gpc-signal` and `/known-users` now stamp `org_id` on insert.
- **`server/routes/mandatoryRulesRoutes.ts`**: GET `/api/mandatory-rules/history` and `/latest` now require admin role (`admin`, `halogate_admin`, or `superadmin`).

### Brand Consistency

- Replaced generic Sparkles/Activity icons with `<GriotIcon />` brand mark in: GriotContextPanel, GriotCommandStrip (incl. inline GriotMark SVG and Talk-to-Griot button), NeuralBriefingWidget, admin/RegulatoryReview.

### Auto-Draft Privacy Notice

- `POST /api/privacy-notices/auto-draft` — race-safe `INSERT...WHERE NOT EXISTS`, Griot synthesis with template fallback. Wired to `PrivacyNoticeManagement` empty-state and Mission Control onboarding wizard. Note: client-side CSRF integration still pending.

### Cache Warming Fix

- `server/lib/cache-warming.ts`: Bare calls to `storage.getDataInventory()`, `storage.getEncryptionKeys()`, and `storage.getRoadmapTasks()` were failing Rule 6 with "orgProfileId is required". Now pass `orgProfileId` from the warming loop. Boot is clean (35 caches warmed, 0 errors); previously 5 errors per startup.

### Broken-Route Redirects (13 total)

- Wired in `client/src/routes/authenticatedRoutes.ts`: /compliance-copilot, /ai-recommendations, /security-questionnaire, /maturity-assessment, /playbooks, /certification-tracking, /audit-center, /notification-center, /mica-dora-incidents, /lifecycle/onboarding, /pre-flight-check, /invoices, /billing-settings, /policy-draft/:id.
