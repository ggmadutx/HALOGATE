---
name: pre-commit-checklist
description: Mandatory 5-point verification loop to be run before every git commit. Enforces Rule 1 (Boot-First), Rule 3 (No Secrets), and the domain limit.
---

# Pre-Commit Checklist

Perform this verification sequence before every `git commit`. This ensures the platform stays stable and compliant with the "toothier" rules defined in `AGENTS.md`.

## 1. Boot-First Verification (Rule 1)
- **Action**: Run `npm run dev` (or the appropriate startup command).
- **Check**: Verify the server reaches `status: RUNNING` on port 5000.
- **Fail Condition**: If the server fails to bind or throws an uncaught exception during init, **DO NOT COMMIT**. Resolve the import/config error first.

## 2. Hardcoded Secret Audit (Rule 3)
- **Action**: Inspect all new code changes for string comparisons.
- **Check**: Are you comparing a variable (rip, auth, key, secret, token) against a literal string?
- **Fail Condition**: Any comparison like `val === "secret_string"` is banned. Use `process.env.X && val === process.env.X`.

## 3. Domain Limit Audit
- **Action**: Review the staging area for domain boundaries.
- **Check**: Does this change set touch more than 2 domains?
    1. **Frontend** (`client/`)
    2. **Backend** (`server/`)
    3. **Schema** (`shared/`)
    4. **Config/Scripts** (`scripts/`, `server/config/`, `*.config.ts`)
- **Action**: If you see 3+ domains, use `git reset` on one domain and split into two separate commits.

## 4. Import & Export Verification (Rule 4)
- **Check**: For every new service import, did you verify the export type?
- **Verify**: Open the service file and check if it's `export class X` (use `.getInstance()` or `new`) or `export const x = new X()` (use instance).
- **Fail Condition**: If you're calling a static method on an instance, or an instance method as static, **FIX BEFORE COMMITTING**.

## 5. Artifact Hygiene (Rule 5)
- **Check**: Are there any planning artifacts (`.md` docs describing future work, non-production verification results) in the staging area?
- **Action**: Move all planning docs to `docs/ops/` and verification results to `scripts/manual_verifications/`. Verify they are `.gitignore`'d.
