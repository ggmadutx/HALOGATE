# Agent Protocol

1. Before starting a task, run `git pull origin main --rebase`.
2. If a `package-lock.json` conflict occurs, the GitHub version is the Sovereign Truth.
3. Use `--no-verify` ONLY if the Husky binary is missing during a critical rebase.
4. Keep the codebase aligned with the latest stable versions of the existing stack; before making changes, verify current framework, library, and runtime versions and update only within the current stack unless a stronger reason exists.
5. Never comingle VybeCheck work with Halogate work, ever. Halogate uses repo `HALOGATE`, Worker `halogate`, D1 `halogate-v1`, and domain `halogate.io`. VybeCheck uses repos `VYBE` / `VYBE-1`, Workers `vybecheck-web` / `vybecheck-api` / `vybe-*`, and domain `vybecheck.tech`. Do not publish Halogate on `*.vybecheck.workers.dev`.
6. Follow the Halogate product rules in `.cursor/rules/` and the skills in `.cursor/skills/` for scope, runtime, verification, and product-development flow.
