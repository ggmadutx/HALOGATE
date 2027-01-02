# Changelog

All notable Halogate V1 changes are documented here.

## [Unreleased]

### Public site and console
- Public pages lead with the refund ALLOW/DENY check, shared header and footer, and buyer-facing trust copy.
- Console sessions last 7 days. A workspace can be recovered with the sidecar API key.
- The console gates Scale audit export and shows when paid checkout is unavailable.
- `/verify` looks up a stored receipt hash.
- The design-partner docs include both the $25 ALLOW and $400 DENY SDK and MCP calls.
- Public first-session CTAs land on the same $25 ALLOW and $400 DENY check. After a workspace starts, the console shows those two commands before key chrome, and Pro/Scale buttons say checkout is not enabled.

### Distribution
- The MCP sidecar can run from `@halogate/mcp-sidecar` on npm, with the hosted tarball as a fallback.
- Sidecar `1.0.1` publishes the npm install README. Saving console policy keeps the live mandate until an explicit cutover.
- Public verify commands use `npx halogate-verify`.
- `@halogate/guard` remains on npm, with a matching hosted tarball packed at build time.
- Hosted SDK and sidecar tarball names follow package versions, and CI checks that lockstep.

### Engineering
- Worker boot no longer walks every workspace before the first response. Mandate and webhook secrets stay lazy, so a canceled cold start cannot keep `halogate.io` from answering.
- CI runs on Node 24.
- Production `npm audit` fails the security job on high findings. The tree reports 0 vulnerabilities after the Zod 4.6.7 upgrade and patched transitive overrides.
- Pre-V1 GRC, TPRM, Cognito, and marketplace docs are quarantined as archive material.

## [1.0.0] - 2026-04-23
- Initial Halogate V1 circuit breaker and receipt engine.
