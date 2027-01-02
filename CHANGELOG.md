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
- The plans table names guarded calls, keeps Free as the intercept proof, names the developer and finance/risk split, and leaves paid checkout off.
- Public commercial copy follows the peer pattern: one job sentence, one named meter, what each plan adds, and a short browser-simulation label.
- Homepage, docs, and console copy now say a DENY is receipted before the tool runs, a live refund needs the customer MCP upstream or SDK wrap, and RFC 3161 timestamps the batch on the 15-minute job.
- MCP curl examples send `Idempotency-Key`. The stdio sidecar derives that header from the JSON-RPC request. The console ledger marks unanchored receipts pending. Saving `/api/v1/receipts` includes the anchors array so offline verify can report pending RFC 3161 batches.
- Sidecar `1.0.2` publishes the Idempotency-Key header. The hosted tarball and docs stay on that version.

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
