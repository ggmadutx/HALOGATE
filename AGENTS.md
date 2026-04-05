# Halogate Agent Instructions

## Project Overview
Halogate is an enterprise privacy compliance platform for Web3 and blockchain companies. It automates global and blockchain-specific regulatory compliance using cryptographic proofs, advanced automation, and AI.

## Core Rules
- Multi-tenant isolation and data cross-contamination prevention MUST be integrated in every implementation.
- Persist all frontend and backend data in PostgreSQL. Never use in-memory storage or local storage for production data.
- Always design the database schema first when building new features.
- Auto-seed relevant data immediately when creating or modifying any feature section.
- Never leave dashboards empty on first load unless the state is genuinely empty.
- Do not fabricate customer logos, testimonials, case studies, user counts, or revenue figures.
- All UI elements with onClick handlers MUST have functional implementations.
- Whitepapers only belong on `/insights`; blog posts only belong on `/blog`.
- All processes, features, and operations should be automated.
- All pre-existing errors must be remediated when identified.
- Critical and High security vulnerabilities must be fixed immediately.
- Keep the codebase clean, optimized, and navigable.
- Every data mutation, authentication event, admin action, and config change must produce a tamper-proof audit log entry.
- Follow documented change management and rollback workflows.
- Keep development, testing, and production logically separated.
- Classify all data by sensitivity level and apply corresponding handling rules.
- Every API must enforce authentication, authorization, validation, and consistent responses.
- Maintain a documented incident response and breach notification plan.
- Inventory and risk-assess all third-party integrations, APIs, and dependencies.
- Use industry-standard cryptography with documented key lifecycle management.
- Embed privacy by design from inception.
- Document and test backup, recovery, and disaster recovery procedures.
- Run the Mandatory Rules Compliance Checker on significant builds and keep it at 100% compliance.
- Keep all npm dependencies audited with zero known vulnerabilities.
- Show empty states in all data tables when there is no data.

## Architecture
- Frontend: React 18, TypeScript, Wouter, TanStack React Query, shadcn/ui, Tailwind CSS.
- Backend: Node.js and Express in TypeScript.
- Database: PostgreSQL via Drizzle ORM.
- Use `orgProfileId` scoping everywhere multi-tenant data is touched.
- Use route authentication, rate limiting, global audit logging, Zod validation, and AI guardrails.
- Keep routes thin and use the storage layer for CRUD.

## Frontend Rules
- Use `@tanstack/react-query` for data fetching.
- Use `apiRequest` for mutations and invalidate query caches after writes.
- Use `useToast` from `@/hooks/use-toast`.
- Use `useForm` and `Form` from shadcn for forms.
- Add `data-testid` to interactive elements and meaningful displayed data.
- Use `import.meta.env.VITE_*` for frontend env vars.
- Do not import React explicitly when not needed.
- Use `Link` or `useLocation` from `wouter` for navigation.

## Styling and UX
- Prefer explicit light/dark variants when not using theme-configured utilities.
- Use lucide-react for actions and react-icons/si for company logos.
- Keep hover/active/elevation behavior consistent with existing patterns.
- Keep layout and spacing aligned with existing conventions.

## Database / Postgres Guidance
- When writing SQL, optimize for query performance and connection management.
- Use indexes and partial indexes where appropriate.
- Respect row-level security and security constraints.
- Design for concurrency and locking safety.
- Prefer explicit and efficient data access patterns.

## System Notes
- The app uses PostgreSQL managed externally; `DATABASE_URL` is runtime-managed.
- Neon provides the database hosting and backups.
- Replit Auth is the authentication provider.
- Keep operational changes documented where required.
- Do not modify package scripts or workflow config unless explicitly asked.

## Working Rules
- Be precise and keep changes scoped.
- Never break the application.
- If a request is too large for a quick edit, stop and escalate appropriately.
- After backend changes, restart the app and verify it is healthy.
- Keep GitHub diffs narrowly scoped to the stated task; avoid unrelated churn, cross-domain refactors, and opportunistic cleanup unless explicitly requested.
- Follow the `change-discipline` skill on every code-changing task: declare scope before starting, check regression surface, run the pre-merge checklist, and log follow-ups instead of expanding scope.
- Never mix feature additions, bug fixes, refactors, and cleanups in a single working session.
- Before editing server/index.ts or any startup-chain file, verify the full initialization path still completes (DB → middleware → routes → Vite).
