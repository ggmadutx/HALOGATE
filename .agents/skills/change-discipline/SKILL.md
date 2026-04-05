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

### Scope Declaration

Before writing any code, state the **change boundary** in 1-2 sentences:

- What files/modules will be touched
- What will NOT be touched

If you discover mid-task that you need to touch something outside the declared boundary, **stop and note it as a separate follow-up** — do not silently expand scope.

### Regression Surface Check

Identify the **3 most likely regression points** for the planned change:

1. What existing feature could break?
2. What import chain could be disrupted?
3. What startup/initialization path could be affected?

Keep these in mind throughout implementation. Verify each one after completing the change.

## During Implementation

### One Concern Per Change

Each logical change should address exactly one concern:

- **Feature addition**: Only the new feature's files (schema, service, route, UI)
- **Bug fix**: Only the broken code path and its direct dependencies
- **Refactor**: Only the structural change, no behavior modifications
- **Cleanup**: Only formatting/naming/dead-code removal, no logic changes

Never mix these categories in a single working session.

### File Touch Budget

Before editing a file, ask: **"Is this file part of my declared scope?"**

- If YES → proceed
- If NO but the change is required for the task → note the dependency, add the file to scope, and document why
- If NO and it's opportunistic improvement → skip it, log it as a follow-up

### Import Chain Safety

When adding or modifying imports:

1. Verify the export exists and matches (named vs default, class vs instance)
2. Check if the imported module has side effects on import
3. If the import is used in a startup chain (server/index.ts, route registration), verify the full chain still completes
4. Never alias a class as an instance name (e.g., `import { MyClass as myInstance }`) — this creates confusion about whether `.initialize()` or other instance methods exist

## After Implementation

### Pre-Merge Checklist

Run through this before considering the task complete:

1. **Startup health**: Does the server start without errors? Check for Vite middleware initialization messages.
2. **Route registration**: Do all registered routes respond? Spot-check with curl.
3. **Frontend render**: Does the preview load? Check for blank screens.
4. **Regression points**: Verify the 3 regression points identified earlier.
5. **Scope audit**: List every file you touched — does each one relate to the declared scope?

### Diff Hygiene

Before finalizing:

- Remove any formatting-only changes to files you didn't substantively edit
- Remove any commented-out code you added "just in case"
- Ensure no `console.log` or debug statements leaked in
- Check that no unrelated seed data, migration, or config changes snuck in

### Follow-Up Log

If you identified out-of-scope improvements during the task, document them:

```
## Follow-ups from [task description]
- [ ] [file/area]: [what needs doing] — [why it was out of scope]
```

This prevents the urge to "fix it while I'm here" which is the #1 cause of scope drift.

## Red Flags

Stop and reassess if any of these are true:

- You've touched more than 8 files for a single feature
- You're editing a file you didn't plan to edit
- You're fixing a pre-existing bug that's unrelated to your task
- You're adding a dependency that wasn't in your scope declaration
- Your diff includes changes to both server startup (index.ts) AND unrelated UI components

## Quick Reference

| Loss | Prevention | Verification |
|------|-----------|-------------|
| Hidden regressions | Regression surface check before starting | Pre-merge checklist after finishing |
| Scope drift | Scope declaration + file touch budget | Diff audit: every file relates to declared scope |
| Noisy diffs | One concern per change + follow-up log | No formatting-only or opportunistic changes |
