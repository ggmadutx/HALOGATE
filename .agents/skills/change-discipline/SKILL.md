---
name: change-discipline
description: Enforces scoped, reviewable, regression-safe changes. Use on every task that modifies code — especially multi-file edits, feature additions, and refactors. Prevents scope drift, hidden regressions, and noisy diffs that slow future work.
---

# Change Discipline

Mandatory process for every code-changing task. Prevents the three main losses from high-velocity development:

1. **Hidden regressions** from large change sets
2. **Scope drift** making diffs unreviewable
3. **Noisy diffs** slowing future work

## Before Starting

### Scope Declaration & Domain Limit

Before writing any code, state the **change boundary** in 1-2 sentences.

> [!IMPORTANT]
> **2-Domain Limit (Rule enforced in AGENTS.md)**: Your commit MUST NOT touch more than 2 of the following domains simultaneously:
>
> 1. **Frontend** (`client/`)
> 2. **Backend** (`server/`)
> 3. **Schema** (`shared/`)
> 4. **Config/Scripts** (`scripts/`, `server/config/`, `*.config.ts`)
>
> If a task requires changes in 3 or more domains, **split it into separate, verifiably bootable commits.**

### Regression Surface Check

Identify the **3 most likely regression points** for the planned change:

1. What existing feature could break?
2. What import chain could be disrupted?
3. What startup/initialization path could be affected? (See **Rule 1: Boot-First**)

Keep these in mind throughout implementation. Verify each one after completing the change.

## During Implementation

### One Concern Per Change

Each logical change should address exactly one concern:

- **Feature addition**: Only the new feature's files (schema, service, route, UI) - _Watch the 2-domain limit!_
- **Bug fix**: Only the broken code path and its direct dependencies
- **Refactor**: Only the structural change, no behavior modifications
- **Cleanup**: Only formatting/naming/dead-code removal, no logic changes

Never mix these categories in a single commit.

### File Touch Budget

Before editing a file, ask: **"Is this file part of my declared scope and domain limit?"**

- If YES → proceed
- If NO but the change is required for the task → evaluate if a second commit is needed to respect the domain limit.
- If NO and it's opportunistic improvement → skip it, log it as a follow-up

### Import Chain Safety (Rule 4)

When adding or modifying imports:

1. **Verify Export Type**: Check whether the file exports a class (needs `getInstance()` or `new`) or a singleton instance.
2. Check if the imported module has side effects on import.
3. If the import is used in a startup chain (server/index.ts, route registration), verify the full chain still completes.

## After Implementation

### Pre-Merge Checklist

Run the [pre-commit-checklist] skill before staging any commit.

1. **Rule 1 (Boot-First)**: Does the server reach `status: RUNNING` on port 5000?
2. **Domain Audit**: Does this commit touch >2 domains? (If yes, split it).
3. **Draft Audit**: Are there any planning artifacts staged? (If yes, move to `docs/ops/`).

### Diff Hygiene

Before finalizing:

- Remove any formatting-only changes to files you didn't substantively edit
- Remove any commented-out code you added "just in case"
- Ensure no `console.log` or debug statements leaked in
- **Rule 3 (No Hardcoded Secrets)**: Audit all new comparisons for literal string secrets/tokens.

### Follow-Up Log

If you identified out-of-scope improvements during the task, document them:

```
## Follow-ups from [task description]
- [ ] [file/area]: [what needs doing] — [why it was out of scope]
```

This prevents the urge to "fix it while I'm here" which is the #1 cause of scope drift.

## Red Flags

Stop and reassess if any of these are true:

- **Commit bridges 3+ domains** (e.g., Schema + Backend + Frontend simultaneously)
- You've touched more than 8 files for a single feature
- You're editing a file you didn't plan to edit
- You're fixing a pre-existing bug that's unrelated to your task
- Your diff includes changes to both server startup (index.ts) AND unrelated UI components
