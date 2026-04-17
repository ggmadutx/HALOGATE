---
name: cost-control
description: Agent execution rules for cost-efficient development. Use on every task to minimize unnecessary file operations, token usage, and scope creep.
---

# Cost Control

Mandatory rules for efficient agent execution. Apply these on every task.

## Rules

1. **Do NOT scan or summarize the entire repository.** Only open and modify the specific file(s) listed in the task plan.
2. **Do NOT rewrite large files from scratch.** Make minimal surgical edits only where required.
3. **Do NOT refactor unrelated code.** Stay within the scope of the current task.
4. **Do NOT change formatting, imports, or structure unless strictly necessary.**
5. **Do NOT add new dependencies.**
6. **Do NOT generate placeholder code or duplicate existing logic.**
7. **Keep reasoning concise and implementation focused.**
8. **If a task can be implemented by editing constants or inserting small functions, do that instead of restructuring the file.**
